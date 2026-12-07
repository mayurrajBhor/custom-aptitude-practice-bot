import base64
import json
import os
from typing import Any, Callable, Optional

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse, Response, StreamingResponse
from pydantic import BaseModel, Field

load_dotenv()

GROQ_BASE_URL = "https://api.groq.com/openai/v1"
VALID_ROLES = {"system", "user", "assistant"}


def _resolve_api_key() -> str:
    key = (os.getenv("GROQ_API_KEY") or "").strip()
    if key and key != "your_groq_api_key":
        return key
    load_dotenv(override=False)
    key = (os.getenv("GROQ_API_KEY") or "").strip()
    return "" if key == "your_groq_api_key" else key


def _is_non_streaming_model(model_id: str) -> bool:
    return "prompt-guard" in str(model_id or "").lower()


def _sanitize_messages(messages: list[dict[str, Any]], system_prompt: Optional[str] = None) -> list[dict[str, Any]]:
    cleaned: list[dict[str, Any]] = []
    if isinstance(system_prompt, str) and system_prompt.strip():
        cleaned.append({"role": "system", "content": system_prompt.strip()})

    for msg in messages or []:
        if not isinstance(msg, dict):
            continue
        role = msg.get("role")
        content = msg.get("content")
        if role not in VALID_ROLES:
            continue
        if isinstance(content, str) and content.strip():
            cleaned.append({"role": role, "content": content})
    return cleaned


def _extract_groq_error(resp: httpx.Response) -> str:
    try:
        data = resp.json()
        return data.get("error", {}).get("message") or resp.text or f"Groq API returned HTTP {resp.status_code}"
    except Exception:
        return resp.text or f"Groq API returned HTTP {resp.status_code}"


class VoiceChatRequest(BaseModel):
    model: str
    messages: list[dict[str, Any]] = Field(default_factory=list)
    systemPrompt: Optional[str] = None
    temperature: Optional[float] = None
    max_tokens: Optional[int] = None
    stream: bool = True
    response_format: Optional[dict[str, Any]] = None
    reasoning_effort: Optional[str] = None


class VoiceSpeechRequest(BaseModel):
    model: str = "canopylabs/orpheus-v1-english"
    input: str
    voice: str = "autumn"
    response_format: str = "wav"


class VoiceTranscriptionRequest(BaseModel):
    model: str = "whisper-large-v3-turbo"
    audioBase64: str
    mimeType: str = "audio/webm"
    filename: str = "voice-turn.webm"
    language: Optional[str] = None
    prompt: Optional[str] = None


def create_voice_router(
    client_factory: Optional[Callable[[], httpx.AsyncClient]] = None,
) -> APIRouter:
    router = APIRouter(prefix="/api/voice", tags=["voice-lab"])

    def _get_client() -> httpx.AsyncClient:
        if client_factory is not None:
            return client_factory()
        return httpx.AsyncClient(timeout=60.0)

    @router.get("/health")
    async def voice_health():
        return {"ok": True, "configured": bool(_resolve_api_key())}

    @router.get("/models")
    async def voice_models():
        api_key = _resolve_api_key()
        if not api_key:
            return JSONResponse(
                status_code=400,
                content={"detail": "GROQ_API_KEY is not configured in .env.", "code": "MISSING_API_KEY"},
            )

        try:
            async with _get_client() as client:
                resp = await client.get(
                    f"{GROQ_BASE_URL}/models",
                    headers={"Authorization": f"Bearer {api_key}"},
                )
        except httpx.HTTPError as exc:
            raise HTTPException(status_code=502, detail=f"Failed to reach Groq API: {exc}") from exc

        if resp.status_code >= 400:
            raise HTTPException(status_code=resp.status_code, detail=_extract_groq_error(resp))

        payload = resp.json()
        raw_models = payload.get("data") if isinstance(payload, dict) else []
        models = sorted(
            raw_models or [],
            key=lambda m: (0 if m.get("active", True) is not False else 1, str(m.get("id", ""))),
        )
        return {"models": models, "count": len(models)}

    @router.post("/chat")
    async def voice_chat(req: VoiceChatRequest):
        api_key = _resolve_api_key()
        if not api_key:
            return JSONResponse(
                status_code=400,
                content={"detail": "GROQ_API_KEY is not configured in .env.", "code": "MISSING_API_KEY"},
            )

        model = req.model.strip()
        if not model:
            raise HTTPException(status_code=400, detail="A valid model ID is required.")

        messages = _sanitize_messages(req.messages, req.systemPrompt)
        if not messages:
            raise HTTPException(status_code=400, detail="At least one message is required.")

        has_json_format = isinstance(req.response_format, dict) and req.response_format.get("type") == "json_object"
        should_stream = bool(req.stream) and not _is_non_streaming_model(model) and not has_json_format

        body: dict[str, Any] = {
            "model": model,
            "messages": messages,
            "stream": should_stream,
        }
        if has_json_format:
            body["response_format"] = {"type": "json_object"}
        if req.reasoning_effort in {"low", "medium", "high"} and "gpt-oss" in model.lower():
            body["reasoning_effort"] = req.reasoning_effort
        if req.temperature is not None:
            body["temperature"] = max(0.0, min(2.0, float(req.temperature)))
        if req.max_tokens is not None and req.max_tokens > 0:
            body["max_tokens"] = int(req.max_tokens)

        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }

        if not should_stream:
            try:
                async with _get_client() as client:
                    resp = await client.post(f"{GROQ_BASE_URL}/chat/completions", headers=headers, json=body)
            except httpx.HTTPError as exc:
                raise HTTPException(status_code=502, detail=f"Failed to reach Groq API: {exc}") from exc

            if resp.status_code >= 400:
                raise HTTPException(status_code=resp.status_code, detail=_extract_groq_error(resp))
            return JSONResponse(content=resp.json())

        async def sse_generator():
            async with _get_client() as client:
                async with client.stream(
                    "POST",
                    f"{GROQ_BASE_URL}/chat/completions",
                    headers=headers,
                    json=body,
                ) as resp:
                    if resp.status_code >= 400:
                        raw_err = await resp.aread()
                        msg = raw_err.decode("utf-8", errors="ignore")
                        if "does not support streaming" in msg.lower():
                            fallback_resp = await client.post(
                                f"{GROQ_BASE_URL}/chat/completions",
                                headers=headers,
                                json={**body, "stream": False},
                            )
                            if fallback_resp.status_code < 400:
                                data = fallback_resp.json()
                                content = (data.get("choices") or [{}])[0].get("message", {}).get("content", "")
                                yield f"data: {json.dumps({'choices': [{'delta': {'content': content}}]})}\n\n".encode("utf-8")
                                yield b"data: [DONE]\n\n"
                                return
                        yield f"data: {json.dumps({'error': {'message': msg}})}\n\n".encode("utf-8")
                        return

                    async for chunk in resp.aiter_bytes():
                        if chunk:
                            yield chunk

        return StreamingResponse(
            sse_generator(),
            media_type="text/event-stream; charset=utf-8",
            headers={"Cache-Control": "no-cache, no-transform"},
        )

    @router.post("/audio/speech")
    async def voice_speech(req: VoiceSpeechRequest):
        api_key = _resolve_api_key()
        if not api_key:
            return JSONResponse(
                status_code=400,
                content={"detail": "GROQ_API_KEY is not configured in .env.", "code": "MISSING_API_KEY"},
            )

        text = req.input.strip()
        if not text:
            raise HTTPException(status_code=400, detail="Text input is required.")

        try:
            async with _get_client() as client:
                resp = await client.post(
                    f"{GROQ_BASE_URL}/audio/speech",
                    headers={
                        "Authorization": f"Bearer {api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": req.model.strip() or "canopylabs/orpheus-v1-english",
                        "input": text,
                        "voice": req.voice.strip() or "autumn",
                        "response_format": req.response_format or "wav",
                    },
                )
        except httpx.HTTPError as exc:
            raise HTTPException(status_code=502, detail=f"Failed to reach Groq API: {exc}") from exc

        if resp.status_code >= 400:
            raise HTTPException(status_code=resp.status_code, detail=_extract_groq_error(resp))

        media_type = resp.headers.get("content-type") or "audio/wav"
        return Response(content=resp.content, media_type=media_type)

    @router.post("/audio/transcriptions")
    async def voice_transcriptions(req: VoiceTranscriptionRequest):
        api_key = _resolve_api_key()
        if not api_key:
            return JSONResponse(
                status_code=400,
                content={"detail": "GROQ_API_KEY is not configured in .env.", "code": "MISSING_API_KEY"},
            )

        raw_b64 = req.audioBase64.split(",")[-1].strip()
        try:
            audio_bytes = base64.b64decode(raw_b64, validate=True)
        except Exception as exc:
            raise HTTPException(status_code=400, detail="Invalid base64 audio payload.") from exc

        if not audio_bytes:
            raise HTTPException(status_code=400, detail="Audio recording is empty.")

        form_data: dict[str, str] = {
            "model": req.model.strip() or "whisper-large-v3-turbo",
            "response_format": "verbose_json",
        }
        if req.language and req.language.strip():
            form_data["language"] = req.language.strip()
        if req.prompt and req.prompt.strip():
            form_data["prompt"] = req.prompt.strip()

        try:
            async with _get_client() as client:
                resp = await client.post(
                    f"{GROQ_BASE_URL}/audio/transcriptions",
                    headers={"Authorization": f"Bearer {api_key}"},
                    data=form_data,
                    files={"file": (req.filename or "recording.webm", audio_bytes, req.mimeType or "audio/webm")},
                )
        except httpx.HTTPError as exc:
            raise HTTPException(status_code=502, detail=f"Failed to reach Groq API: {exc}") from exc

        if resp.status_code >= 400:
            raise HTTPException(status_code=resp.status_code, detail=_extract_groq_error(resp))

        return JSONResponse(content=resp.json())

    return router
