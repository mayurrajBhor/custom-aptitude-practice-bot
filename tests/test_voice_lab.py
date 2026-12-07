import base64
import json
import os
import unittest

import httpx
from fastapi import FastAPI
from fastapi.testclient import TestClient

os.environ.setdefault("GROQ_API_KEY", "test-key")

import web_app
from voice_routes import create_voice_router


class VoiceLabBackendTests(unittest.TestCase):
    def _build_mock_client(self, handler):
        app = FastAPI()
        transport = httpx.MockTransport(handler)
        app.include_router(create_voice_router(client_factory=lambda: httpx.AsyncClient(transport=transport)))
        return TestClient(app)

    def test_frontend_serves_voice_lab_assets_and_tab(self):
        client = TestClient(web_app.app)
        html_res = client.get("/")
        self.assertEqual(html_res.status_code, 200)
        self.assertIn('data-screen-target="voice"', html_res.text)
        self.assertIn('id="voiceScreen"', html_res.text)
        self.assertIn("/static/voice_lab.css", html_res.text)
        self.assertIn("/static/quiz_parser.js", html_res.text)
        self.assertIn("/static/voice_lab.js", html_res.text)

        self.assertEqual(client.get("/static/voice_lab.css").status_code, 200)
        self.assertEqual(client.get("/static/quiz_parser.js").status_code, 200)
        js_res = client.get("/static/voice_lab.js")
        self.assertEqual(js_res.status_code, 200)
        self.assertIn("window.VoiceLab", js_res.text)

    def test_voice_health_and_models(self):
        def handler(request: httpx.Request) -> httpx.Response:
            self.assertEqual(str(request.url), "https://api.groq.com/openai/v1/models")
            return httpx.Response(
                200,
                json={
                    "data": [
                        {"id": "whisper-large-v3-turbo", "active": True},
                        {"id": "openai/gpt-oss-20b", "active": True},
                    ]
                },
            )

        client = self._build_mock_client(handler)
        h = client.get("/api/voice/health")
        self.assertEqual(h.status_code, 200)
        self.assertTrue(h.json()["ok"])

        m = client.get("/api/voice/models")
        self.assertEqual(m.status_code, 200)
        data = m.json()
        self.assertEqual(data["count"], 2)
        self.assertEqual([x["id"] for x in data["models"]], ["openai/gpt-oss-20b", "whisper-large-v3-turbo"])

    def test_voice_chat_json_and_streaming(self):
        captured = {}

        def handler(request: httpx.Request) -> httpx.Response:
            payload = json.loads(request.content.decode("utf-8"))
            captured["last"] = payload
            if not payload.get("stream"):
                return httpx.Response(
                    200,
                    json={"choices": [{"message": {"role": "assistant", "content": '{"is_correct":true}'}}]},
                )
            sse = b'data: {"choices":[{"delta":{"content":"Great job!"}}]}\n\ndata: [DONE]\n\n'
            return httpx.Response(200, content=sse, headers={"content-type": "text/event-stream"})

        client = self._build_mock_client(handler)

        json_res = client.post(
            "/api/voice/chat",
            json={
                "model": "openai/gpt-oss-20b",
                "stream": True,
                "response_format": {"type": "json_object"},
                "reasoning_effort": "low",
                "messages": [{"role": "user", "content": "30"}],
            },
        )
        self.assertEqual(json_res.status_code, 200)
        self.assertFalse(captured["last"]["stream"])
        self.assertEqual(captured["last"]["reasoning_effort"], "low")
        self.assertEqual(json_res.json()["choices"][0]["message"]["content"], '{"is_correct":true}')

        stream_res = client.post(
            "/api/voice/chat",
            json={
                "model": "openai/gpt-oss-20b",
                "stream": True,
                "systemPrompt": "Speak briefly.",
                "messages": [{"role": "user", "content": "Hi"}],
            },
        )
        self.assertEqual(stream_res.status_code, 200)
        self.assertIn("Great job!", stream_res.text)

    def test_voice_speech_and_transcription(self):
        def handler(request: httpx.Request) -> httpx.Response:
            if str(request.url).endswith("/audio/speech"):
                return httpx.Response(200, content=b"RIFFmockwav", headers={"content-type": "audio/wav"})
            if str(request.url).endswith("/audio/transcriptions"):
                return httpx.Response(200, json={"text": "thirty", "segments": [{"no_speech_prob": 0.01}]})
            return httpx.Response(404)

        client = self._build_mock_client(handler)

        tts_res = client.post(
            "/api/voice/audio/speech",
            json={"model": "canopylabs/orpheus-v1-english", "input": "Hello!", "voice": "autumn"},
        )
        self.assertEqual(tts_res.status_code, 200)
        self.assertEqual(tts_res.content, b"RIFFmockwav")

        stt_res = client.post(
            "/api/voice/audio/transcriptions",
            json={
                "model": "whisper-large-v3-turbo",
                "audioBase64": base64.b64encode(b"fake-audio-bytes").decode("ascii"),
                "mimeType": "audio/wav",
                "filename": "test.wav",
                "language": "en",
            },
        )
        self.assertEqual(stt_res.status_code, 200)
        self.assertEqual(stt_res.json()["text"], "thirty")


if __name__ == "__main__":
    unittest.main()
