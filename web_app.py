import os
import json
import math
import random
import re
import secrets
import threading
import time
import logging
from pathlib import Path
from typing import Any, Optional
from uuid import uuid4

import httpx
from fastapi import BackgroundTasks, FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from database.db_manager import db
from llm.generator import generator
from local_catalog import get_local_catalog_payload, get_local_pattern, is_local_pattern_id
try:
    from database.english_data import (
        get_english_catalog,
        get_english_questions,
        get_verbal_simulation_set,
        get_verbal_diagnostic_set,
        get_foundation_diagnostic_set,
    )
except ImportError:
    get_english_catalog = None
    get_english_questions = None
    get_verbal_simulation_set = None
    get_verbal_diagnostic_set = None
    get_foundation_diagnostic_set = None

try:
    from llm.english_generator import english_generator
except Exception:
    english_generator = None

from llm.common.mistakes import classify_mistake
from voice_routes import GROQ_BASE_URL, _resolve_api_key, create_voice_router


BASE_DIR = Path(__file__).resolve().parent
WEB_DIR = BASE_DIR / "web"
WEB_SINGLE_USER_ID = None
WEB_ACCESS_KEY = (os.getenv("WEB_ACCESS_KEY") or "").strip()


def _parse_positive_int(value: Optional[str]):
    try:
        parsed = int(value or "")
    except (TypeError, ValueError):
        return None
    return parsed if parsed > 0 else None


WEB_SINGLE_USER_ID = _parse_positive_int(
    os.getenv("WEB_SINGLE_USER_ID")
    or os.getenv("WEB_USER_ID")
    or os.getenv("APP_USER_ID")
) or 1

INTERNAL_USER_ID = WEB_SINGLE_USER_ID

app = FastAPI(title="Aptitude Practice Mini App", version="0.1.0")
app.mount("/static", StaticFiles(directory=WEB_DIR), name="static")
app.include_router(create_voice_router())


@app.middleware("http")
async def web_access_guard(request: Request, call_next):
    if WEB_ACCESS_KEY and request.url.path.startswith("/api/") and request.url.path != "/api/health":
        supplied = (
            request.headers.get("x-web-access-key")
            or request.query_params.get("access_key")
            or request.query_params.get("key")
            or ""
        )
        if not secrets.compare_digest(supplied, WEB_ACCESS_KEY):
            return JSONResponse(status_code=401, content={"detail": "Open the private app link to use this web app."})
    return await call_next(request)


class StartSessionRequest(BaseModel):
    pattern_ids: list[int] = Field(default_factory=list)
    mode: str = "quick"
    target_count: Optional[int] = None
    adaptive: bool = True
    retry_mistakes: bool = False
    mistake_ids: list[int] = Field(default_factory=list)
    mistake_pattern_id: Optional[int] = None
    variant_selection: dict[str, list[str]] = Field(default_factory=dict)
    # Keep the API's legacy default for callers that do not send the new field.
    # The web UI always sends its explicit selection (15s by default).
    time_limit_seconds: int = 30


class AnswerRequest(BaseModel):
    answer_index: Optional[int] = None
    typed_answer: Optional[str] = None
    is_timeout: Optional[bool] = False


class ReminderRequest(BaseModel):
    enabled: bool = False
    reminder_time: str = "20:00"
    timezone: str = "Asia/Kolkata"


class RePracticeWeakRequest(BaseModel):
    history: Optional[list[dict[str, Any]]] = None
    target_count: Optional[int] = None


class LearningDoubtChatRequest(BaseModel):
    question: str
    selectedText: Optional[str] = None
    topicId: Optional[str] = None
    topicTitle: Optional[str] = None
    levelTitle: Optional[str] = None
    noteContext: Optional[str] = None
    history: list[dict[str, Any]] = Field(default_factory=list)


class VocabAutofillRequest(BaseModel):
    word: str
    preferredTrack: Optional[str] = "auto"


class VocabUpsertRequest(BaseModel):
    id: Optional[str] = None
    word: str
    track: Optional[str] = None
    partOfSpeech: str = "word"
    level: str = "Basic"
    category: str = "Everyday Foundation"
    simpleMeaning: str = ""
    memoryTip: str = ""
    exampleEveryday: str = ""
    exampleGmat: str = ""
    synonyms: list[str] = Field(default_factory=list)
    antonyms: list[str] = Field(default_factory=list)
    mastered: bool = False
    source: str = "personal"
    sdrStage: Optional[int] = None
    sdrIntervalDays: Optional[int] = None
    sdrNextReviewAt: Optional[str] = None
    sdrLastReviewedAt: Optional[str] = None
    sdrReviewCount: Optional[int] = None
    sdrLastGrade: Optional[str] = None


class VocabPatchRequest(BaseModel):
    word: Optional[str] = None
    track: Optional[str] = None
    partOfSpeech: Optional[str] = None
    level: Optional[str] = None
    category: Optional[str] = None
    simpleMeaning: Optional[str] = None
    memoryTip: Optional[str] = None
    exampleEveryday: Optional[str] = None
    exampleGmat: Optional[str] = None
    synonyms: Optional[list[str]] = None
    antonyms: Optional[list[str]] = None
    mastered: Optional[bool] = None
    sdrStage: Optional[int] = None
    sdrIntervalDays: Optional[int] = None
    sdrNextReviewAt: Optional[str] = None
    sdrLastReviewedAt: Optional[str] = None
    sdrReviewCount: Optional[int] = None
    sdrLastGrade: Optional[str] = None


class VocabPackRequest(BaseModel):
    track: str = "foundation"
    count: int = 5


class BasicsQuestionsGenerateRequest(BaseModel):
    topicId: str = ""
    count: int = 6
    avoidPrompts: list[str] = Field(default_factory=list)



SESSIONS: dict[str, dict[str, Any]] = {}
ENGAGEMENT_SCHEMA_READY = False
RESPONSE_CACHE: dict[tuple[str, Any], tuple[float, Any]] = {}
CACHE_TTL_SECONDS = {
    "catalog": 600,
    "pattern_details": 20,
    "profile_summary": 10,
    "recommendations": 15,
    "progress": 20,
}
MODE_TARGETS = {"quick": 10, "focused": 20, "full": None}
TIME_LIMIT_OPTIONS = {0, 15, 30, 45, 60, 90, 120, 180}


@app.get("/", include_in_schema=False)
def index():
    return FileResponse(
        WEB_DIR / "index.html",
        headers={
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0",
        },
    )


@app.get("/numbers", include_in_schema=False)
def numbers_page():
    return RedirectResponse(url="/#learning")


@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/api/db-status")
def db_status():
    try:
        rows = db.execute_query(
            """
            SELECT
                current_database() as database,
                current_schema() as schema,
                (SELECT COUNT(*) FROM users) as users,
                (SELECT COUNT(*) FROM categories) as categories,
                (SELECT COUNT(*) FROM topics) as topics,
                (SELECT COUNT(*) FROM patterns) as patterns
            """
        )
        row = rows[0] if rows else {}
        return {
            "ok": True,
            "database": row.get("database"),
            "schema": row.get("schema"),
            "users": int(row.get("users") or 0),
            "categories": int(row.get("categories") or 0),
            "topics": int(row.get("topics") or 0),
            "patterns": int(row.get("patterns") or 0),
        }
    except Exception as exc:
        return JSONResponse(status_code=503, content={"ok": False, "error": _public_exception_message(exc), "database_url_set": bool(os.getenv("DATABASE_URL"))})


@app.get("/api/web-config")
def web_config():
    return {"single_user_id": WEB_SINGLE_USER_ID, "access_required": bool(WEB_ACCESS_KEY)}


def _ensure_engagement_schema():
    global ENGAGEMENT_SCHEMA_READY
    if ENGAGEMENT_SCHEMA_READY:
        return
    db.ensure_engagement_schema()
    ENGAGEMENT_SCHEMA_READY = True


@app.get("/api/catalog")
def catalog():
    cached = _cache_get("catalog", "database")
    if cached:
        return {**cached, "cached": True}
    try:
        payload = _build_database_catalog_payload()
        _cache_set("catalog", "database", payload)
        return payload
    except Exception as exc:
        logging.warning("Using local catalog fallback because database catalog is unavailable: %s", exc)
        return {"categories": get_local_catalog_payload(), "source": "local", "warning": f"Using the local practice catalog because the database is unavailable. {_public_exception_message(exc)}"}


@app.get("/api/catalog/fast")
def catalog_fast():
    cached = _cache_get("catalog", "database")
    if cached:
        return {**cached, "cached": True, "fast": True}
    return {"categories": get_local_catalog_payload(), "source": "local", "fast": True, "warning": "Showing instant local catalog while database catalog sync continues in the background."}


@app.get("/api/profile/{user_id}")
def profile(user_id: int):
    try:
        return {**_profile_summary(user_id), **_profile_progress(user_id)}
    except Exception as exc:
        logging.warning("Returning offline profile because database profile is unavailable: %s", exc)
        return _empty_profile(offline=True)


@app.get("/api/profile/{user_id}/summary")
def profile_summary(user_id: int):
    try:
        return _profile_summary(user_id)
    except Exception as exc:
        logging.warning("Returning offline profile summary because database is unavailable: %s", exc)
        return _empty_profile(offline=True)


@app.get("/api/profile/{user_id}/recommendations")
def profile_recommendations(user_id: int):
    try:
        return _profile_recommendations(user_id)
    except Exception as exc:
        logging.warning("Returning empty recommendations because database is unavailable: %s", exc)
        return {"weak_patterns": [], "recommended_pattern_ids": [], "mistake_count": 0, "offline": True}


@app.get("/api/profile/{user_id}/progress")
def profile_progress(user_id: int):
    try:
        return _profile_progress(user_id)
    except Exception as exc:
        logging.warning("Returning empty progress because database is unavailable: %s", exc)
        return {"unlock_progress": {"topics": [], "patterns": []}, "offline": True}


@app.post("/api/session/start")
def start_session(request: StartSessionRequest):
    if not request.pattern_ids and not request.retry_mistakes:
        raise HTTPException(status_code=400, detail="Select at least one pattern.")
    if request.time_limit_seconds not in TIME_LIMIT_OPTIONS:
        raise HTTPException(status_code=400, detail="Time limit must be one of 0, 15, 30, 45, 60, 90, 120, or 180 seconds.")

    user_id = INTERNAL_USER_ID
    try:
        _ensure_user_row(user_id)
    except Exception as exc:
        logging.warning("Continuing without user persistence because registration failed: %s", exc)
        user_id = None

    mode_target = MODE_TARGETS.get(request.mode, MODE_TARGETS["quick"])
    if request.target_count:
        target_count = request.target_count
    elif mode_target is None:
        target_count = 0
    else:
        target_count = mode_target

    prefilled_questions = []
    if request.retry_mistakes:
        if not user_id:
            raise HTTPException(status_code=400, detail="Mistake retry needs a synced user profile.")
        prefilled_questions, session_items, pattern_names = _build_mistake_session_items(
            user_id,
            request.mistake_ids,
            request.mistake_pattern_id,
            target_count or 20,
        )
        if not prefilled_questions:
            raise HTTPException(status_code=404, detail="No open mistakes found for retry.")
        target_count = len(prefilled_questions)
    else:
        variant_selection = _normalize_variant_selection(request.variant_selection)
        session_items, pattern_names = _build_session_items(
            request.pattern_ids,
            user_id=user_id,
            adaptive=request.adaptive,
            variant_selection=variant_selection,
        )
        if not session_items:
            raise HTTPException(status_code=404, detail="No unlocked patterns found.")
        if target_count == 0:
            target_count = len(session_items)

    if request.mode == "full":
        target_count = max(target_count, len(session_items))

    queue = _build_adaptive_queue(session_items, user_id=user_id, adaptive=request.adaptive and not request.retry_mistakes)

    session_id = uuid4().hex
    session_pattern_ids = request.pattern_ids or list(dict.fromkeys(item["pattern_id"] for item in session_items if item.get("pattern_id")))
    is_numbers_adaptive = (not request.retry_mistakes) and any(
        int(pid) in _ADAPTIVE_LOCAL_PATTERN_IDS for pid in session_pattern_ids if pid is not None
    )
    session = {
        "id": session_id,
        "user_id": user_id,
        "mode": request.mode,
        "time_limit_seconds": request.time_limit_seconds,
        "session_type": "mistake_retry" if request.retry_mistakes else request.mode,
        "pattern_ids": session_pattern_ids,
        "pattern_names": pattern_names,
        "adaptive": request.adaptive and not request.retry_mistakes,
        "is_numbers_adaptive": is_numbers_adaptive,
        "adaptive_tier": 1,
        "adaptive_streak": 0,
        "items": session_items,
        "queue": queue,
        "pool": prefilled_questions.copy(),
        "current_question": None,
        "current_started_at": None,
        "current_index": 0,
        "total_questions": target_count,
        "planned_total_questions": target_count,
        "score": 0,
        "wrong_patterns": [],
        "history": [],
        "skipped_count": 0,
        "stopped": False,
        "persistent_session_created": False,
        "persistent_completed": False,
        "prefilled": False,
        "used_question_keys": set(),
        "used_question_texts": [],
        "started_at": time.time(),
    }

    if not prefilled_questions:
        _fill_question_pool(session, batch_size=target_count)
    generated_count = len(session["pool"])
    if generated_count <= 0:
        raise HTTPException(status_code=500, detail="Could not generate questions for this practice set.")
    if generated_count < target_count:
        raise HTTPException(
            status_code=503,
            detail=(
                f"Could only generate {generated_count} of {target_count} requested questions. "
                "Please retry this selection."
            ),
        )
    session["prefilled"] = True
    _start_persistent_session(session)

    SESSIONS[session_id] = session
    return _session_public(session)


@app.post("/api/session/{session_id}/next")
def next_question(session_id: str, background_tasks: BackgroundTasks):
    session = _get_session(session_id)
    if session.get("stopped"):
        return {"complete": True, "summary": _session_summary(session)}

    if session["current_index"] >= session["total_questions"]:
        return {"complete": True, "summary": _session_summary(session)}

    if session.get("current_question"):
        return {"complete": False, "question": _question_public(session)}

    if not session["pool"]:
        raise HTTPException(status_code=500, detail="No pre-generated question is available. Please start a new session.")

    question = _pop_next_session_question(session)
    question["question_number"] = session["current_index"] + 1
    question["saved"] = False
    session["current_question"] = question
    session["current_started_at"] = time.monotonic()

    if not question.get("saved"):
        question["saved"] = True
        background_tasks.add_task(_save_question_once, {**question, "saved": False})
    return {"complete": False, "question": _question_public(session)}


_OPTION_PREFIX_RE = re.compile(r"^[A-Ea-e]\)\s*")


def _strip_option_prefix(val: Any) -> str:
    return _OPTION_PREFIX_RE.sub("", str(val or "").strip(), count=1).strip()


def _normalize_eval_text(val: Any) -> str:
    text = str(val or "").replace("\u2212", "-").replace("\u2013", "-").lower()
    return re.sub(r"\s+", "", text)


def _parse_answer_number(val: Any) -> Optional[float]:
    if val is None:
        return None
    s = _strip_option_prefix(val).replace("\u2212", "-").replace("\u2013", "-").strip().rstrip("%").replace(",", "")
    m = re.match(r"^(-?\d+)\s*\((\d+)\s*/\s*(\d+)\)$", s)
    if m:
        w, n, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
        sign = -1 if w < 0 else 1
        return w + sign * (n / d if d else 0)
    m2 = re.match(r"^(-?\d+)\s+(\d+)\s*/\s*(\d+)$", s)
    if m2:
        w, n, d = int(m2.group(1)), int(m2.group(2)), int(m2.group(3))
        sign = -1 if w < 0 else 1
        return w + sign * (n / d if d else 0)
    m3 = re.match(r"^(-?\d+)\s*/\s*(\d+)$", s)
    if m3:
        n, d = int(m3.group(1)), int(m3.group(2))
        return n / d if d else None
    try:
        return float(s)
    except (ValueError, TypeError):
        return None


def _evaluate_typed_answer(typed_answer: str, question: dict[str, Any]) -> tuple[bool, Optional[int]]:
    typed = str(typed_answer).strip()
    options = [str(opt) for opt in question.get("options", [])]
    stripped_options = [_strip_option_prefix(opt) for opt in options]
    correct_idx = question.get("correct_option_index", 0)
    correct_str = options[correct_idx] if 0 <= correct_idx < len(options) else ""
    correct_stripped = stripped_options[correct_idx] if 0 <= correct_idx < len(stripped_options) else ""

    clean_typed = _normalize_eval_text(typed)
    clean_correct_variants = {
        _normalize_eval_text(correct_str),
        _normalize_eval_text(correct_stripped),
    }

    is_categorical = (
        not options
        or bool(re.search(r"\bwhich of the following\b", str(question.get("question_text") or ""), re.I))
        or not all(_parse_answer_number(opt) is not None for opt in stripped_options)
    )

    # 1. Categorical chip index (1..N) — evaluated before numeric distractor matching
    #    so Numpad chips 1..5 match web/app.js isNumericQuestionOptions() parity.
    if is_categorical and typed.isascii() and typed.isdigit():
        digit_idx = int(typed) - 1
        if 0 <= digit_idx < len(options):
            return (digit_idx == correct_idx), digit_idx

    # 2. Exact string match (with or without leading "A) " prefix)
    if clean_typed in clean_correct_variants:
        return True, correct_idx

    # 3. Match without percentage symbol
    if clean_typed.rstrip("%") in {v.rstrip("%") for v in clean_correct_variants}:
        return True, correct_idx

    # 4. Numeric / fraction value equivalence
    typed_num = _parse_answer_number(typed)
    correct_num = _parse_answer_number(correct_stripped)
    if typed_num is not None and correct_num is not None:
        if math.isclose(typed_num, correct_num, rel_tol=1e-3, abs_tol=1e-3):
            return True, correct_idx

    # 5. Check if typed matches one of the distractor options
    for idx, (opt, opt_stripped) in enumerate(zip(options, stripped_options)):
        if idx == correct_idx:
            continue
        clean_variants = {_normalize_eval_text(opt), _normalize_eval_text(opt_stripped)}
        if clean_typed in clean_variants or clean_typed.rstrip("%") in {v.rstrip("%") for v in clean_variants}:
            return False, idx
        opt_num = _parse_answer_number(opt_stripped)
        if typed_num is not None and opt_num is not None:
            if math.isclose(typed_num, opt_num, rel_tol=1e-3, abs_tol=1e-3):
                return False, idx

    # 6. Match explicit option letter "A".."E" (e.g. "A", "b", "C)")
    letter_match = re.match(r"^([a-eA-E])[).]?$", typed)
    if letter_match:
        letter_idx = ord(letter_match.group(1).upper()) - ord("A")
        if 0 <= letter_idx < len(options):
            return (letter_idx == correct_idx), letter_idx

    return False, None


@app.post("/api/session/{session_id}/answer")
def answer_question(session_id: str, request: AnswerRequest, background_tasks: BackgroundTasks):
    session = _get_session(session_id)
    if session.get("stopped"):
        raise HTTPException(status_code=409, detail="This practice session was stopped.")

    question = session.get("current_question")
    if not question:
        raise HTTPException(status_code=409, detail="No active question to answer.")

    if not request.is_timeout and request.answer_index is None and request.typed_answer is None:
        raise HTTPException(status_code=400, detail="Either answer_index or typed_answer must be provided.")

    if request.is_timeout:
        is_correct = False
        selected_index = None
        typed_str = request.typed_answer or ""
        time_taken = float(session.get("time_limit_seconds") or 30)
    elif request.answer_index is not None:
        if request.answer_index < 0 or request.answer_index >= len(question["options"]):
            raise HTTPException(status_code=400, detail="Invalid answer option.")
        is_correct = request.answer_index == question["correct_option_index"]
        selected_index = request.answer_index
        typed_str = None
        time_taken = round(time.monotonic() - (session.get("current_started_at") or time.monotonic()), 2)
    else:
        typed_str = str(request.typed_answer).strip()
        is_correct, selected_index = _evaluate_typed_answer(typed_str, question)
        time_taken = round(time.monotonic() - (session.get("current_started_at") or time.monotonic()), 2)
    pattern_id = question.get("pattern_id")

    if is_correct:
        session["score"] += 1
    elif pattern_id:
        session["wrong_patterns"].append(pattern_id)

    if session.get("is_numbers_adaptive") and not question.get("is_reinforcement"):
        cur_tier = _normalize_numbers_tier(session.get("adaptive_tier", 1))
        if is_correct:
            streak = int(session.get("adaptive_streak") or 0) + 1
            if streak >= 2 and cur_tier < 5:
                next_idx = min(len(_NUMBERS_TIER_LADDER) - 1, _NUMBERS_TIER_LADDER.index(cur_tier) + 1)
                session["adaptive_tier"] = _NUMBERS_TIER_LADDER[next_idx]
                session["adaptive_streak"] = 0
            else:
                session["adaptive_tier"] = cur_tier
                session["adaptive_streak"] = streak
        else:
            prev_idx = max(0, _NUMBERS_TIER_LADDER.index(cur_tier) - 1)
            session["adaptive_tier"] = _NUMBERS_TIER_LADDER[prev_idx]
            session["adaptive_streak"] = 0

    session["history"].append(
        _question_history_entry(
            question,
            selected_index,
            time_taken,
            typed_answer=typed_str,
            is_correct=is_correct,
        )
    )
    background_tasks.add_task(
        _persist_question_result,
        session,
        dict(question),
        selected_index,
        is_correct,
        time_taken,
    )

    # GMAT Dual-Zone Speed Tier Benchmarks
    if time_taken < 5.0:
        speed_tier = "gmat_ready"
    elif time_taken <= 12.0:
        speed_tier = "acceptable"
    else:
        speed_tier = "hesitation"

    # In-Session Spaced Repetition (The "Loop-Back" Mechanism):
    is_hesitant = time_taken > 10.0
    needs_loopback = (not is_correct) or is_hesitant
    repetition_queued = False
    repetition_reason = None

    pool = session.get("pool", [])
    if needs_loopback and not session.get("stopped") and not question.get("is_reinforcement") and len(pool) > 0:
        repetition_reason = "hesitation" if (is_hesitant and is_correct) else "mistake"
        repetition_queued = True
        cloned_q = {
            **dict(question),
            "is_reinforcement": True,
            "reinforcement_reason": repetition_reason,
            "saved": True,
        }
        if len(pool) >= 3:
            pool.insert(2, cloned_q)
            session["total_questions"] += 1
            end_cloned_q = {
                **dict(question),
                "is_reinforcement": True,
                "reinforcement_reason": repetition_reason,
                "saved": True,
            }
            pool.append(end_cloned_q)
            session["total_questions"] += 1
        else:
            pool.append(cloned_q)
            session["total_questions"] += 1

    session["current_index"] += 1
    session["current_question"] = None
    session["current_started_at"] = None
    complete = session["current_index"] >= session["total_questions"]
    if complete:
        background_tasks.add_task(_complete_persistent_session, session, "completed")

    mistake_info = None
    if not is_correct:
        selected_text = (
            question["options"][selected_index]
            if selected_index is not None and 0 <= selected_index < len(question["options"])
            else typed_str
        )
        mistake_info = classify_mistake(
            question,
            selected_option=selected_text,
            is_timeout=bool(request.is_timeout),
            time_taken_seconds=time_taken,
        )

    note_meta = _question_note_metadata(question)
    return {
        "is_correct": is_correct,
        "correct_option_index": question["correct_option_index"],
        "correct_option": question["options"][question["correct_option_index"]],
        "explanation": question.get("explanation") or "",
        "score": session["score"],
        "answered": session["current_index"],
        "time_limit_seconds": session.get("time_limit_seconds", 30),
        "total_questions": session["total_questions"],
        "time_taken": time_taken,
        "complete": complete,
        "summary": _session_summary(session) if complete else None,
        "selected_option_index": selected_index,
        "typed_answer": typed_str,
        "speed_tier": speed_tier,
        "repetition_queued": repetition_queued,
        "repetition_reason": repetition_reason,
        "mistake_classification": mistake_info,
        **note_meta,
    }


@app.post("/api/session/{session_id}/stop")
def stop_session(session_id: str):
    session = _get_session(session_id)

    if session.get("stopped"):
        return {
            "summary": _session_summary(session),
            "questions": session.get("history", []),
        }

    question = session.get("current_question")
    if question:
        time_taken = round(time.monotonic() - (session.get("current_started_at") or time.monotonic()), 2)
        session["history"].append(_question_history_entry(question, None, time_taken, is_skipped=True))
        _persist_question_result(session, question, None, False, time_taken, is_skipped=True)
        session["skipped_count"] = session.get("skipped_count", 0) + 1
        session["current_index"] += 1

    session["stopped"] = True
    session["stopped_at"] = time.time()
    session["current_question"] = None
    session["current_started_at"] = None
    session["queue"] = []
    session["pool"] = []
    _complete_persistent_session(session, "stopped")

    return {
        "summary": _session_summary(session),
        "questions": session.get("history", []),
    }


@app.get("/api/session/{session_id}/review")
def review_session(session_id: str):
    session = _get_session(session_id)
    return {
        "summary": _session_summary(session),
        "questions": session.get("history", []),
    }


@app.post("/api/session/{session_id}/re-practice-weak")
def re_practice_weak(session_id: str, request: Optional[RePracticeWeakRequest] = None):
    session = SESSIONS.get(session_id)
    if not session:
        try:
            session = _get_session(session_id)
        except Exception:
            session = None
    if not session:
        if request and request.history:
            session = {
                "id": session_id,
                "user_id": INTERNAL_USER_ID,
                "mode": "quick",
                "session_type": "quick",
                "pattern_ids": list(dict.fromkeys(e.get("pattern_id") for e in request.history if e.get("pattern_id"))),
                "pattern_names": [],
                "items": [],
                "queue": [],
                "pool": [],
                "total_questions": request.target_count or len(request.history) or 10,
                "planned_total_questions": request.target_count or len(request.history) or 10,
                "history": request.history,
            }
        else:
            raise HTTPException(status_code=404, detail="Session not found.")

    planned_target = (
        (request.target_count if request and request.target_count else None)
        or session.get("planned_total_questions")
        or session.get("total_questions")
    )
    history = session.get("history", [])
    if not history and request and request.history:
        history = request.history

    target_total = planned_target or (len(history) if history else 10)
    if not history:
        raise HTTPException(status_code=404, detail="No answered questions to re-practice.")

    target_total = planned_target or len(history) or 10
    if target_total <= 0:
        target_total = 10

    times = [entry.get("time_taken", 0) for entry in history if not entry.get("is_skipped")]
    avg_time = round(sum(times) / len(times), 2) if times else 0.0
    weak_entries = [
        entry
        for entry in history
        if not entry.get("is_skipped") and (entry.get("time_taken", 0) > avg_time or not entry.get("is_correct"))
    ]
    if not weak_entries:
        weak_entries = [entry for entry in history if not entry.get("is_skipped")]
    if not weak_entries:
        weak_entries = list(history)
    if not weak_entries and session.get("pool"):
        weak_entries = list(session["pool"])
    if not weak_entries:
        pattern_ids = session.get("pattern_ids") or [1]
        session_items, _ = _build_session_items(pattern_ids, user_id=session.get("user_id"))
        if session_items:
            temp_session = {
                "id": uuid4().hex,
                "user_id": session.get("user_id"),
                "total_questions": target_total,
                "current_index": 0,
                "pool": [],
                "items": session_items,
                "queue": [],
                "used_question_keys": set(),
                "used_question_texts": [],
            }
            try:
                _fill_question_pool(temp_session, batch_size=target_total)
                weak_entries = temp_session.get("pool", [])
            except Exception as exc:
                logging.warning("Failed to generate fallback questions for weak drill: %s", exc)

    if not weak_entries:
        raise HTTPException(status_code=404, detail="No answered questions to re-practice.")

    distinct_weak_count = len(weak_entries)

    # Sort weak entries so incorrect and slowest questions appear first
    sorted_weak = sorted(
        weak_entries,
        key=lambda e: (0 if not e.get("is_correct", True) else 1, -float(e.get("time_taken", 0.0)))
    )

    # Cycle / repeat weak questions again and again until target_total is reached
    repeated_entries = []
    while len(repeated_entries) < target_total:
        for entry in sorted_weak:
            if len(repeated_entries) >= target_total:
                break
            repeated_entries.append(entry)

    prefilled_questions = []
    for idx, entry in enumerate(repeated_entries):
        prefilled_questions.append({
            "question_number": idx + 1,
            "question_text": entry.get("question_text", ""),
            "options": list(entry.get("options", [])),
            "correct_option_index": entry.get("correct_option_index", 0),
            "explanation": entry.get("explanation", ""),
            "difficulty": entry.get("difficulty", 3),
            "pattern_id": entry.get("pattern_id"),
            "hybrid_type": entry.get("hybrid_type"),
            "target_topic_id": entry.get("target_topic_id"),
            "note_anchor": entry.get("note_anchor"),
            "stage": entry.get("stage"),
            "level": entry.get("level"),
            "topic_tag": entry.get("topic_tag"),
            "question_type": entry.get("question_type"),
            "saved": True,
        })

    new_session_id = uuid4().hex
    session_pattern_ids = list(dict.fromkeys(q["pattern_id"] for q in prefilled_questions if q.get("pattern_id")))
    new_session = {
        "id": new_session_id,
        "user_id": session.get("user_id"),
        "mode": "quick",
        "time_limit_seconds": session.get("time_limit_seconds", 30),
        "session_type": "weak_questions_retry",
        "pattern_ids": session_pattern_ids,
        "pattern_names": session.get("pattern_names", []),
        "adaptive": False,
        "items": [],
        "queue": [],
        "pool": prefilled_questions.copy(),
        "current_question": None,
        "current_started_at": None,
        "current_index": 0,
        "total_questions": target_total,
        "planned_total_questions": target_total,
        "score": 0,
        "wrong_patterns": [],
        "skipped_count": 0,
        "history": [],
        "stopped": False,
        "prefilled": True,
        "used_question_keys": set(),
        "used_question_texts": [],
        "started_at": time.time(),
    }
    SESSIONS[new_session_id] = new_session
    return {
        "session": _session_public(new_session),
        "avg_time": avg_time,
        "weak_count": distinct_weak_count,
        "total_questions": target_total,
    }


@app.get("/api/mistakes/{user_id}")
def mistakes(user_id: int):
    try:
        _ensure_engagement_schema()
        rows = db.get_mistake_book(user_id, limit=20)
        return {
            "mistakes": [_mistake_public(row) for row in rows],
            "pattern_ids": db.get_mistake_pattern_ids(user_id, limit=10),
        }
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Mistake book unavailable: {exc}") from exc


@app.post("/api/mistakes/{user_id}/{mistake_id}/reviewed")
def mark_mistake_reviewed(user_id: int, mistake_id: int):
    try:
        _ensure_engagement_schema()
        db.mark_mistake_reviewed(user_id, mistake_id)
        _invalidate_profile_cache(user_id)
        return {"ok": True}
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Could not update mistake: {exc}") from exc


@app.get("/api/reminders/{user_id}")
def reminder_settings(user_id: int):
    try:
        _ensure_engagement_schema()
        _ensure_user_row(user_id)
        return _reminder_public(db.get_reminder_settings(user_id))
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Reminder settings unavailable: {exc}") from exc


@app.post("/api/reminders/{user_id}")
def update_reminder_settings(user_id: int, request: ReminderRequest):
    if not _valid_time(request.reminder_time):
        raise HTTPException(status_code=400, detail="Reminder time must be in HH:MM format.")
    try:
        _ensure_engagement_schema()
        _ensure_user_row(user_id)
        return _reminder_public(
            db.upsert_reminder_settings(
                user_id,
                request.enabled,
                request.reminder_time,
                request.timezone or "Asia/Kolkata",
            )
        )
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Could not save reminders: {exc}") from exc


def _cache_get(namespace: str, key: Any):
    cache_key = (namespace, key)
    item = RESPONSE_CACHE.get(cache_key)
    if not item:
        return None
    expires_at, payload = item
    if expires_at < time.time():
        RESPONSE_CACHE.pop(cache_key, None)
        return None
    return payload


def _cache_set(namespace: str, key: Any, payload: Any, ttl: Optional[int] = None):
    RESPONSE_CACHE[(namespace, key)] = (
        time.time() + (ttl or CACHE_TTL_SECONDS.get(namespace, 30)),
        payload,
    )


def _invalidate_profile_cache(user_id: Optional[int]):
    if not user_id:
        return
    for namespace in ("profile_summary", "recommendations", "progress", "pattern_details"):
        RESPONSE_CACHE.pop((namespace, int(user_id)), None)


def _normalize_variant_selection(raw_selection: Optional[dict[str, list[str] | str]]) -> dict[int, list[str]]:
    if not raw_selection:
        return {}

    normalized: dict[int, list[str]] = {}
    for pattern_key, values in raw_selection.items():
        if values is None:
            continue
        if isinstance(values, str):
            value_list = [values]
        else:
            value_list = values

        cleaned = []
        for value in value_list:
            item = str(value).strip()
            if item:
                cleaned.append(item)
        if cleaned:
            normalized[int(pattern_key)] = list(dict.fromkeys(cleaned))
    return normalized


def _build_database_catalog_payload():
    categories = db.get_categories() or []
    payload = []

    for category in categories:
        topics = db.get_topics(category["id"]) or []
        topic_payload = []

        for topic in topics:
            patterns = db.get_patterns(topic["id"]) or []
            pattern_payload = []
            topic_variant_count = 0

            for pattern in patterns:
                variants = generator.get_hybrid_variants(pattern["name"])
                variant_count = len(variants) if variants else 1
                topic_variant_count += variant_count
                pattern_payload.append(
                    {
                        "id": pattern["id"],
                        "name": pattern["name"],
                        "description": pattern.get("description") or "",
                        "difficulty": pattern.get("difficulty_level") or 1,
                        "variant_count": variant_count,
                        "variant_names": variants,
                    }
                )

            topic_payload.append(
                {
                    "id": topic["id"],
                    "name": topic["name"],
                    "description": topic.get("description") or "",
                    "pattern_count": len(pattern_payload),
                    "variant_count": topic_variant_count,
                    "patterns": pattern_payload,
                }
            )

        payload.append(
            {
                "id": category["id"],
                "name": category["name"],
                "topics": topic_payload,
            }
        )

    return {"categories": payload, "source": "database"}


def _profile_summary(user_id: int):
    cached = _cache_get("profile_summary", int(user_id))
    if cached:
        return {**cached, "cached": True}

    _ensure_engagement_schema()
    _ensure_user_row(user_id)
    rows = db.execute_query(
        """
        WITH progress AS (
            SELECT
                COALESCE(SUM(total_attempts), 0) as total_attempts,
                COALESCE(SUM(correct_attempts), 0) as total_correct,
                COALESCE(AVG(mastery_score), 0) as avg_mastery,
                COALESCE(AVG(avg_time_seconds), 0) as avg_time
            FROM user_progress
            WHERE user_id = %s
        ),
        today AS (
            SELECT COUNT(*) as today_solved
            FROM question_attempts
            WHERE user_id = %s
              AND created_at >= CURRENT_DATE
              AND COALESCE(is_skipped, FALSE) = FALSE
        ),
        mistakes AS (
            SELECT COUNT(*) as mistake_count
            FROM mistake_book
            WHERE user_id = %s AND status = 'open'
        )
        SELECT
            progress.total_attempts,
            progress.total_correct,
            progress.avg_mastery,
            progress.avg_time,
            today.today_solved,
            mistakes.mistake_count
        FROM progress, today, mistakes
        """,
        (user_id, user_id, user_id),
    )
    row = rows[0] if rows else {}
    total_attempts = int(row.get("total_attempts") or 0)
    total_correct = int(row.get("total_correct") or 0)
    payload = {
        "total_attempts": total_attempts,
        "total_correct": total_correct,
        "accuracy": round((total_correct / total_attempts) * 100, 1) if total_attempts else 0,
        "mastery": round(float(row.get("avg_mastery") or 0) * 100, 1),
        "avg_time": round(float(row.get("avg_time") or 0), 1),
        "today_solved": int(row.get("today_solved") or 0),
        "mistake_count": int(row.get("mistake_count") or 0),
        "profile_sync": "summary",
    }
    _cache_set("profile_summary", int(user_id), payload)
    return payload


def _profile_recommendations(user_id: int):
    cached = _cache_get("recommendations", int(user_id))
    if cached:
        return {**cached, "cached": True}

    _ensure_engagement_schema()
    _ensure_user_row(user_id)
    all_ranked_patterns = sorted(
        _cached_pattern_progress_details(user_id),
        key=lambda item: (-float(item.get("weakness_score") or 0), int(item.get("total_attempts") or 0), int(item.get("id") or 0)),
    )
    weak_rows = all_ranked_patterns[:5]
    mistakes = db.get_mistake_book(user_id, limit=6)
    revision_ids = [int(row["id"]) for row in all_ranked_patterns[:8] if row.get("id")]
    payload = {
        "weak_patterns": weak_rows or [],
        "recommended_pattern_ids": [row["id"] for row in weak_rows or []],
        "mistake_count": len(mistakes),
        "profile_sync": "recommendations",
    }
    _cache_set("recommendations", int(user_id), payload)
    return payload


def _profile_progress(user_id: int):
    cached = _cache_get("progress", int(user_id))
    if cached:
        return {**cached, "cached": True}

    _ensure_engagement_schema()
    _ensure_user_row(user_id)
    pattern_details = _cached_pattern_progress_details(user_id)
    payload = {
        "unlock_progress": _unlock_progress_from_pattern_details(pattern_details),
        "profile_sync": "progress",
    }
    _cache_set("progress", int(user_id), payload)
    return payload


def _cached_pattern_progress_details(user_id: int):
    cached = _cache_get("pattern_details", int(user_id))
    if cached:
        return cached
    rows = db.get_pattern_progress_details(user_id)
    _cache_set("pattern_details", int(user_id), rows)
    return rows


def _unlock_progress_from_pattern_details(pattern_details: list[dict[str, Any]]):
    topic_map: dict[int, dict[str, Any]] = {}
    for row in pattern_details or []:
        topic_id = int(row.get("topic_id") or 0)
        if not topic_id:
            continue
        topic = topic_map.setdefault(
            topic_id,
            {
                "topic_id": topic_id,
                "topic_name": row.get("topic_name") or "Topic",
                "category_name": row.get("category_name") or "Category",
                "total_patterns": 0,
                "practiced_patterns": 0,
                "mastered_patterns": 0,
                "_mastery_sum": 0.0,
            },
        )
        mastery = float(row.get("mastery_score") or 0)
        topic["total_patterns"] += 1
        topic["_mastery_sum"] += mastery
        if int(row.get("total_attempts") or 0) > 0:
            topic["practiced_patterns"] += 1
        if mastery >= 0.8:
            topic["mastered_patterns"] += 1

    topics = []
    for topic in topic_map.values():
        total = int(topic["total_patterns"] or 0)
        topic["avg_mastery"] = (topic.pop("_mastery_sum", 0.0) / total) if total else 0
        topics.append(topic)
    topics.sort(key=lambda item: (item.get("category_name") or "", item.get("topic_name") or ""))
    return {
        "topics": topics,
        "patterns": pattern_details or [],
    }


def _get_session(session_id: str):
    session = SESSIONS.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
    return session


def _ensure_user_row(user_id: int):
    db.register_user(user_id, None, "Web", "Learner")


def _session_public(session: dict[str, Any]):
    return {
        "session_id": session["id"],
        "mode": session["mode"],
        "total_questions": session["total_questions"],
        "variant_count": len(session["items"]),
        "pattern_names": session["pattern_names"],
        "score": session["score"],
        "answered": session["current_index"],
        "time_limit_seconds": session.get("time_limit_seconds", 30),
    }


def _session_summary(session: dict[str, Any]):
    history = session.get("history", [])
    planned_total = session["total_questions"]
    review_count = len(history)
    stopped = bool(session.get("stopped"))
    total = review_count if stopped else planned_total
    score = session["score"]
    times = [entry.get("time_taken", 0) for entry in history if not entry.get("is_skipped")]
    avg_time = round(sum(times) / len(times), 2) if times else 0.0
    slow_count = sum(1 for entry in history if not entry.get("is_skipped") and entry.get("time_taken", 0) > avg_time)
    weak_count = sum(1 for entry in history if not entry.get("is_skipped") and (entry.get("time_taken", 0) > avg_time or not entry.get("is_correct")))
    return {
        "score": score,
        "total_questions": total,
        "planned_total_questions": planned_total,
        "answered": review_count,
        "accuracy": round((score / total) * 100, 1) if total else 0,
        "wrong_count": len(session["wrong_patterns"]),
        "skipped_count": session.get("skipped_count", 0),
        "stopped": stopped,
        "pattern_names": session["pattern_names"],
        "review_count": review_count,
        "avg_time": avg_time,
        "slow_count": slow_count,
        "weak_count": weak_count,
    }


def _start_persistent_session(session: dict[str, Any]):
    if not session.get("user_id"):
        return
    try:
        _ensure_engagement_schema()
        db.create_practice_session(
            session["user_id"],
            session["id"],
            session.get("session_type") or session["mode"],
            session.get("pattern_ids", []),
            session.get("pattern_names", []),
            session["total_questions"],
        )
        session["persistent_session_created"] = True
    except Exception as exc:
        logging.warning("Skipping practice session persistence because database is unavailable: %s", exc)


def _complete_persistent_session(session: dict[str, Any], status: str):
    if not session.get("user_id") or session.get("persistent_completed"):
        return
    try:
        _ensure_engagement_schema()
        summary = _session_summary(session)
        db.complete_practice_session(
            session["id"],
            summary["score"],
            summary["total_questions"],
            status=status,
            stopped=status == "stopped",
        )
        session["persistent_completed"] = True
    except Exception as exc:
        logging.warning("Skipping practice session completion persistence because database is unavailable: %s", exc)


def _persist_question_result(
    session: dict[str, Any],
    question: dict[str, Any],
    selected_option_index: Optional[int],
    is_correct: bool,
    time_taken: float,
    is_skipped: bool = False,
):
    user_id = session.get("user_id")
    pattern_id = question.get("pattern_id")
    if not user_id or not pattern_id:
        return

    try:
        _ensure_engagement_schema()
        if not is_skipped:
            db.update_user_progress(
                user_id,
                pattern_id,
                is_correct,
                5 if is_correct else 2,
                time_taken=time_taken,
            )

        db.record_question_attempt(
            user_id,
            pattern_id,
            is_correct,
            time_taken,
            session_uuid=session["id"],
            question_number=question.get("question_number"),
            question_text=question.get("question_text"),
            options=question.get("options", []),
            correct_option_index=question.get("correct_option_index"),
            selected_option_index=selected_option_index,
            explanation=question.get("explanation") or "",
            difficulty=question.get("difficulty", 3),
            is_skipped=is_skipped,
            hybrid_type=question.get("hybrid_type"),
        )

        if not is_correct and not is_skipped and not is_local_pattern_id(pattern_id):
            db.record_mistake(
                user_id,
                pattern_id,
                question["question_text"],
                question.get("options", []),
                question["correct_option_index"],
                selected_option_index,
                question.get("explanation") or "",
                question.get("difficulty", 3),
            )
        elif is_correct and question.get("mistake_id"):
            db.mark_mistake_reviewed(user_id, question["mistake_id"])
        _invalidate_profile_cache(user_id)
    except Exception as exc:
        logging.warning("Skipping question result persistence because database is unavailable: %s", exc)


def _history_iso(value):
    return value.isoformat() if hasattr(value, "isoformat") else value


@app.get("/api/history/{user_id}")
def user_history(user_id: int):
    try:
        _ensure_engagement_schema()
        history = db.get_user_history(user_id)
        attempts = []
        for row in history.get("attempts", []):
            options = row.get("options") or []
            created_at = row.get("created_at")
            correct_index = row.get("correct_option_index")
            selected_index = row.get("selected_option_index")
            attempts.append({
                "remote_id": row.get("id"),
                "date": _history_iso(created_at)[:10] if created_at else None,
                "timestamp": int(created_at.timestamp() * 1000) if hasattr(created_at, "timestamp") else 0,
                "session_id": row.get("session_uuid") or "",
                "pattern_id": row.get("pattern_id") or 0,
                "pattern_name": "",
                "question_text": row.get("question_text") or "",
                "options": options,
                "correct_option_index": correct_index,
                "selected_answer": options[selected_index] if isinstance(selected_index, int) and 0 <= selected_index < len(options) else None,
                "correct_answer": options[correct_index] if isinstance(correct_index, int) and 0 <= correct_index < len(options) else None,
                "is_correct": bool(row.get("is_correct")),
                "is_skipped": bool(row.get("is_skipped")),
                "is_timeout": False,
                "time_taken": float(row.get("time_taken_seconds") or 0),
                "explanation": row.get("explanation") or "",
                "difficulty": row.get("difficulty") or 3,
                "hybrid_type": row.get("hybrid_type") or "",
                "user_id": user_id,
            })
        sessions = []
        for row in history.get("sessions", []):
            started_at = row.get("started_at")
            sessions.append({
                "session_id": row.get("session_uuid") or "",
                "date": _history_iso(started_at)[:10] if started_at else None,
                "timestamp": int(started_at.timestamp() * 1000) if hasattr(started_at, "timestamp") else 0,
                "score": row.get("score") or 0,
                "total_questions": row.get("total_questions") or row.get("planned_total_questions") or 0,
                "stopped": row.get("status") == "stopped",
                "user_id": user_id,
            })
        return {"attempts": attempts, "sessions": sessions}
    except Exception as exc:
        logging.warning("Returning empty history because database is unavailable: %s", exc)
        return {"attempts": [], "sessions": [], "offline": True}


def _build_smart_daily_plan(
    weak_patterns: list[dict[str, Any]],
    mistakes: list[dict[str, Any]],
    today_summary: dict[str, Any],
    today_pattern_attempts: list[dict[str, Any]],
    mistake_retry_count: int,
):
    revision_queue = [_revision_item_public(row) for row in (weak_patterns or [])[:4]]
    revision_ids = [int(item["id"]) for item in revision_queue if item.get("id")]
    today_solved = int(today_summary.get("total_attempts") or 0)
    best_weak = _best_weak_pattern_today(today_pattern_attempts, revision_ids)
    mistake_target = 5
    mistake_progress = min(int(mistake_retry_count or 0), mistake_target)

    missions = [
        {
            "key": "solve_20",
            "title": "Solve 20 questions",
            "description": "Build daily volume without waiting for random topic selection.",
            "progress": min(today_solved, 20),
            "target": 20,
            "unit": "questions",
            "completed": today_solved >= 20,
            "reward": {"xp": 120, "coins": 40, "streak_shields": 0},
            "action": {
                "type": "practice",
                "label": "Start 20Q",
                "pattern_ids": revision_ids,
                "mode": "focused",
                "target_count": 20,
            },
        },
        {
            "key": "improve_weak",
            "title": "Improve one weak pattern",
            "description": "Win 3 answers from one weak pattern to prove movement.",
            "progress": min(best_weak["correct"], 3),
            "target": 3,
            "unit": "wins",
            "completed": best_weak["correct"] >= 3,
            "reward": {"xp": 180, "coins": 55, "streak_shields": 0},
            "focus_pattern_id": best_weak.get("pattern_id") or (revision_ids[0] if revision_ids else None),
            "focus_pattern_name": best_weak.get("pattern_name") or (revision_queue[0]["name"] if revision_queue else "weak pattern"),
            "action": {
                "type": "practice",
                "label": "Drill weak",
                "pattern_ids": [best_weak.get("pattern_id") or revision_ids[0]] if revision_ids else [],
                "mode": "quick",
                "target_count": 10,
            },
        },
        {
            "key": "retry_5_mistakes",
            "title": "Retry 5 mistakes",
            "description": "Clear open mistakes before they become permanent weak spots.",
            "progress": mistake_progress,
            "target": mistake_target,
            "unit": "mistakes",
            "completed": mistake_progress >= mistake_target,
            "reward": {"xp": 150, "coins": 45, "streak_shields": 1},
            "open_mistakes": len(mistakes or []),
            "action": {
                "type": "mistakes",
                "label": "Open mistakes" if mistakes else "No mistakes",
                "pattern_ids": [],
                "mode": "quick",
                "target_count": 5,
            },
        },
    ]

    for mission in missions:
        target = int(mission.get("target") or 0)
        progress = int(mission.get("progress") or 0)
        mission["percent"] = round((progress / target) * 100) if target else 0

    if revision_queue:
        names = ", ".join(item["name"] for item in revision_queue[:4])
        coach_line = f"Today revise these {len(revision_queue)} weak patterns: {names}."
    else:
        coach_line = "Start with a 5-question baseline so the coach can detect weak patterns."

    return {
        "coach_line": coach_line,
        "revision_queue": revision_queue,
        "missions": missions,
        "wallet": {"xp": 0, "coins": 0, "streak_shields": 0, "level": 1, "next_level_xp": 500},
    }


def _attach_daily_rewards(plan: dict[str, Any], earned_keys: set[str], wallet: dict[str, Any]):
    earned_keys = earned_keys or set()
    today_xp = 0
    today_coins = 0
    for mission in plan.get("missions", []):
        reward = mission.get("reward") or {}
        mission["reward_claimed"] = mission.get("key") in earned_keys
        if mission["reward_claimed"]:
            today_xp += int(reward.get("xp") or 0)
            today_coins += int(reward.get("coins") or 0)
    plan["wallet"] = {
        **(wallet or {}),
        "today_xp": today_xp,
        "today_coins": today_coins,
    }
    return plan


def _best_weak_pattern_today(today_pattern_attempts: list[dict[str, Any]], revision_ids: list[int]):
    rows = today_pattern_attempts or []
    by_id = {int(row.get("pattern_id") or 0): row for row in rows}
    ordered = [by_id[pattern_id] for pattern_id in revision_ids if pattern_id in by_id]
    if not ordered:
        return {"pattern_id": revision_ids[0] if revision_ids else None, "correct": 0, "attempts": 0}
    best = max(
        ordered,
        key=lambda row: (
            int(row.get("correct") or 0),
            int(row.get("attempts") or 0),
            -revision_ids.index(int(row.get("pattern_id") or 0)) if int(row.get("pattern_id") or 0) in revision_ids else 0,
        ),
    )
    return {
        "pattern_id": int(best.get("pattern_id") or 0),
        "pattern_name": best.get("pattern_name") or "",
        "correct": int(best.get("correct") or 0),
        "attempts": int(best.get("attempts") or 0),
    }


def _revision_item_public(row: dict[str, Any]):
    mastery = round(float(row.get("mastery_score") or 0) * 100)
    attempts = int(row.get("total_attempts") or 0)
    accuracy = float(row.get("accuracy") or 0)
    avg_time = float(row.get("avg_time_seconds") or 0)
    open_mistakes = int(row.get("open_mistakes") or 0)
    reason = "Build first signal"
    if open_mistakes:
        reason = f"{open_mistakes} open mistake{'s' if open_mistakes != 1 else ''}"
    elif attempts == 0:
        reason = "New pattern baseline"
    elif accuracy and accuracy < 65:
        reason = f"{round(accuracy)}% accuracy"
    elif avg_time >= 75:
        reason = f"{round(avg_time)}s average"
    elif mastery < 70:
        reason = f"{mastery}% mastery"

    return {
        "id": row.get("id"),
        "name": row.get("name") or "Practice pattern",
        "topic_name": row.get("topic_name") or "",
        "mastery": mastery,
        "weakness_score": round(float(row.get("weakness_score") or 0)),
        "open_mistakes": open_mistakes,
        "reason": reason,
    }


def _empty_smart_daily_plan():
    return {
        "coach_line": "Connect your profile and solve a few questions to unlock smart revision.",
        "revision_queue": [],
        "missions": [
            {
                "key": "solve_20",
                "title": "Solve 20 questions",
                "description": "Daily volume mission.",
                "progress": 0,
                "target": 20,
                "unit": "questions",
                "percent": 0,
                "completed": False,
                "reward": {"xp": 120, "coins": 40, "streak_shields": 0},
                "reward_claimed": False,
                "action": {"type": "practice", "label": "Start", "pattern_ids": [], "mode": "focused", "target_count": 20},
            },
            {
                "key": "improve_weak",
                "title": "Improve one weak pattern",
                "description": "Win 3 answers from one weak pattern.",
                "progress": 0,
                "target": 3,
                "unit": "wins",
                "percent": 0,
                "completed": False,
                "reward": {"xp": 180, "coins": 55, "streak_shields": 0},
                "reward_claimed": False,
                "action": {"type": "practice", "label": "Drill", "pattern_ids": [], "mode": "quick", "target_count": 10},
            },
            {
                "key": "retry_5_mistakes",
                "title": "Retry 5 mistakes",
                "description": "Clear saved mistakes.",
                "progress": 0,
                "target": 5,
                "unit": "mistakes",
                "percent": 0,
                "completed": False,
                "reward": {"xp": 150, "coins": 45, "streak_shields": 1},
                "reward_claimed": False,
                "action": {"type": "mistakes", "label": "Open mistakes", "pattern_ids": [], "mode": "quick", "target_count": 5},
            },
        ],
        "wallet": {"xp": 0, "coins": 0, "streak_shields": 0, "level": 1, "next_level_xp": 500, "today_xp": 0, "today_coins": 0},
    }


def _empty_profile(offline: bool = False):
    return {
        "total_attempts": 0,
        "total_correct": 0,
        "accuracy": 0,
        "mastery": 0,
        "avg_time": 0,
        "today_solved": 0,
        "weak_patterns": [],
        "recommended_pattern_ids": [],
        "mistake_count": 0,
        "unlock_progress": {"topics": [], "patterns": []},
        "offline": offline,
    }


def _valid_time(value: str):
    if not isinstance(value, str) or len(value) != 5 or value[2] != ":":
        return False
    hours, minutes = value.split(":")
    if not hours.isdigit() or not minutes.isdigit():
        return False
    return 0 <= int(hours) <= 23 and 0 <= int(minutes) <= 59


def _public_exception_message(exc: Exception):
    message = str(exc).strip() or exc.__class__.__name__
    lowered = message.lower()
    if (
        "connection to server" in lowered
        and (
            "permission denied" in lowered
            or "timed out" in lowered
            or "is the server running on that host" in lowered
            or "failed" in lowered
        )
    ) or "could not translate host name" in lowered or "network is unreachable" in lowered:
        return (
            "Database cannot be reached from this environment. "
            "Using the local practice catalog. For live progress sync, run the app on Render "
            "or allow outbound Postgres TCP to Supabase."
        )
    database_url = os.getenv("DATABASE_URL")
    if database_url:
        message = message.replace(database_url, "[DATABASE_URL]")
    message = re.sub(r"(postgres(?:ql)?://[^:\s]+:)[^@\s]+(@)", r"\1***\2", message)
    message = re.sub(r"(password=)[^\s]+", r"\1***", message, flags=re.IGNORECASE)
    return message[:600]


def _reminder_public(row):
    row = row or {}
    return {
        "enabled": bool(row.get("enabled")),
        "reminder_time": row.get("reminder_time") or "20:00",
        "timezone": row.get("timezone") or "Asia/Kolkata",
        "last_reminded_at": str(row.get("last_reminded_at") or "") or None,
    }


def _decode_json_list(value):
    if isinstance(value, list):
        return value
    if isinstance(value, str):
        try:
            decoded = json.loads(value)
            return decoded if isinstance(decoded, list) else []
        except Exception:
            return []
    return []


def _mistake_public(row):
    options = row.get("options") or []
    options = _decode_json_list(options)
    correct_index = row.get("correct_option_index")
    selected_index = row.get("selected_option_index")
    correct_option = options[correct_index] if isinstance(correct_index, int) and 0 <= correct_index < len(options) else None
    selected_option = options[selected_index] if isinstance(selected_index, int) and 0 <= selected_index < len(options) else None
    return {
        "id": row.get("id"),
        "pattern_id": row.get("pattern_id"),
        "pattern_name": row.get("pattern_name") or "Practice pattern",
        "topic_name": row.get("topic_name") or "",
        "question_text": row.get("question_text") or "",
        "options": options,
        "correct_option_index": correct_index,
        "selected_option_index": selected_index,
        "correct_option": correct_option,
        "selected_option": selected_option,
        "explanation": row.get("explanation") or "",
        "difficulty": row.get("difficulty") or 3,
        "missed_count": row.get("missed_count") or 1,
    }


_NUMBERS_TOPIC_META: dict[str, tuple[int, int, str]] = {
    "l1-intro-digits": (1, 1, "Digits vs Numbers"),
    "l1-place-face-expanded": (1, 1, "Place Value & Expanded Form"),
    "l1-number-line-signs": (1, 1, "Number Line & 0 < x < 1"),
    "l1-comparing-ordering": (1, 1, "Comparing & Ordering Numbers"),
    "l1-absolute-value": (1, 1, "Absolute Value & Distance"),
    "l2-number-system": (1, 2, "Complete Number System"),
    "l2-pos-neg-integers": (1, 2, "Positive & Negative Integers"),
    "l2-even-odd": (1, 2, "Even & Odd Numbers"),
    "l2-prime-composite": (1, 2, "Prime & Composite Numbers"),
    "l2-coprime": (1, 2, "Co-Prime Numbers"),
    "l2-consecutive": (1, 2, "Consecutive Numbers"),
    "l2-rational-irrational-decimals": (1, 2, "Rational & Repeating Decimals"),
    "l3-four-operations": (1, 3, "Four Operations"),
    "l3-signed-operations": (1, 3, "Signed Operations"),
    "l3-number-properties": (1, 3, "Number Properties"),
    "l3-bodmas": (1, 3, "BODMAS / Order of Operations"),
    "l4-factors-multiples": (2, 4, "Factors & Multiples"),
    "l4-prime-factorization": (2, 4, "Prime Factorization"),
    "l4-common-hcf-lcm": (2, 4, "Common Factors, HCF & LCM"),
    "l4-hcf-lcm-relation": (2, 4, "HCF × LCM & Applications"),
    "l5-div-last-digits": (2, 5, "Divisibility: 2, 4, 5, 8, 10, 25, 100"),
    "l5-div-digit-sum": (2, 5, "Divisibility: 3 & 9"),
    "l5-div-7-11": (2, 5, "Divisibility: 7 & 11"),
    "l5-div-composite": (2, 5, "Composite Divisibility & Primes"),
    "l5-div-missing-digits": (2, 5, "Missing Digits & Quick Divisibility"),
    "l6-prime-trees-unique": (2, 6, "Factor Trees & Unique Factorization"),
    "l6-factor-count-sum-product": (2, 6, "Factor Count, Sum & Product"),
    "l6-prime-applications": (2, 6, "Perfect Powers & Trailing Zeros"),
}

_LEGACY_VEDIC_ALIAS = {
    4001: 3010,
    4002: 3011,
    4003: 3012,
    4004: 3013,
    4005: 3014,
    4006: 3015,
    4007: 3016,
}


def _infer_numbers_note_target(pattern_id: Any, hybrid_type: Optional[str] = None) -> Optional[str]:
    subvariant = str(hybrid_type or "").partition("::")[2] or str(hybrid_type or "")
    sub_lower = subvariant.strip().lower()
    if subvariant in _NUMBERS_TOPIC_META:
        return subvariant

    try:
        pid = int(pattern_id) if pattern_id is not None else None
    except (TypeError, ValueError):
        pid = None
    if pid is None:
        return None
    pid = _LEGACY_VEDIC_ALIAS.get(pid, pid)

    if pid == 5001:
        if "ordering" in sub_lower:
            return "l1-comparing-ordering"
        if "sign" in sub_lower:
            return "l3-signed-operations"
        return "l2-number-system"
    if pid == 5002:
        return "l2-consecutive" if "consecutive" in sub_lower else "l2-even-odd"
    if pid == 5003:
        return "l4-prime-factorization" if "factorization" in sub_lower else "l2-prime-composite"
    if pid == 5004:
        return "l4-common-hcf-lcm" if "common_factors" in sub_lower else "l4-factors-multiples"
    if pid == 5005:
        if "3_9" in sub_lower:
            return "l5-div-digit-sum"
        if "missing_digit" in sub_lower:
            return "l5-div-missing-digits"
        if "combined" in sub_lower or "elimination" in sub_lower:
            return "l5-div-composite"
        return "l5-div-last-digits"
    if pid == 5006:
        if "grouping" in sub_lower or "remainder" in sub_lower:
            return "l4-hcf-lcm-relation"
        return "l4-common-hcf-lcm"
    if pid == 5007:
        if any(tok in sub_lower for tok in ("bell", "traffic", "interval")):
            return "l4-hcf-lcm-relation"
        return "l4-common-hcf-lcm"
    if pid == 5008:
        return "l4-hcf-lcm-relation"
    if pid == 5009:
        return "l3-signed-operations" if sub_lower == "signed_bodmas" else "l3-bodmas"

    if pid == 3008:
        if "3_9" in sub_lower:
            return "l5-div-digit-sum"
        if "11" in sub_lower:
            return "l5-div-7-11"
        if "combined" in sub_lower:
            return "l5-div-composite"
        return "l5-div-last-digits"
    if pid == 3010:
        return "l2-consecutive" if "consecutive" in sub_lower else "l2-even-odd"
    if pid == 3011:
        return "l2-coprime" if "coprime" in sub_lower else "l2-prime-composite"
    if pid == 3012:
        if any(tok in sub_lower for tok in ("total_number", "sum_of_factors", "factor_pairs")):
            return "l6-factor-count-sum-product"
        if "perfect_square" in sub_lower:
            return "l6-prime-applications"
        return "l4-factors-multiples"
    if pid == 3013:
        return "l4-common-hcf-lcm" if "common_multiples" in sub_lower else "l4-factors-multiples"
    if pid == 3014:
        if any(tok in sub_lower for tok in ("factorial", "perfect_power")):
            return "l6-prime-applications"
        if any(tok in sub_lower for tok in ("canonical", "distinct")):
            return "l6-prime-trees-unique"
        return "l4-prime-factorization"
    if pid == 3015:
        if any(tok in sub_lower for tok in ("remainder", "tiling")):
            return "l4-hcf-lcm-relation"
        return "l4-common-hcf-lcm"
    if pid == 3016:
        if any(tok in sub_lower for tok in ("product_formula", "remainder", "bell")):
            return "l4-hcf-lcm-relation"
        return "l4-common-hcf-lcm"

    fallback_by_6000 = {
        6001: "l1-intro-digits",
        6002: "l2-number-system",
        6003: "l3-bodmas",
        6004: "l4-factors-multiples",
        6005: "l5-div-last-digits",
        6006: "l6-prime-trees-unique",
        6007: "l2-number-system",
    }
    return fallback_by_6000.get(pid)


def _question_note_metadata(question: dict[str, Any]) -> dict[str, Any]:
    target_topic_id = question.get("target_topic_id") or _infer_numbers_note_target(
        question.get("pattern_id"),
        question.get("hybrid_type") or question.get("subvariant"),
    )
    meta_tuple = _NUMBERS_TOPIC_META.get(target_topic_id) if target_topic_id else None
    note_anchor = question.get("note_anchor") or (f"note-{target_topic_id}" if target_topic_id else None)
    stage = question.get("stage") if question.get("stage") is not None else (meta_tuple[0] if meta_tuple else None)
    level = question.get("level") if question.get("level") is not None else (meta_tuple[1] if meta_tuple else None)
    topic_tag = question.get("topic_tag") or (meta_tuple[2] if meta_tuple else None)
    question_type = question.get("question_type") or ("PS" if target_topic_id else None)
    return {
        "target_topic_id": target_topic_id,
        "note_anchor": note_anchor,
        "stage": stage,
        "level": level,
        "topic_tag": topic_tag,
        "question_type": question_type,
    }


_NUMBERS_PATTERN_IDS = set(range(6001, 6008))
_GMAT_DAY_PATTERN_IDS = set(range(5001, 5056))
_ADAPTIVE_LOCAL_PATTERN_IDS = _NUMBERS_PATTERN_IDS | _GMAT_DAY_PATTERN_IDS
_NUMBERS_TIER_LADDER = (1, 3, 5)
_NUMBERS_TIER_LABELS = {
    1: "Foundation",
    3: "600-Level",
    5: "700+ Trap",
}


def _normalize_numbers_tier(value: Any) -> int:
    try:
        num = int(value or 1)
    except (TypeError, ValueError):
        return 1
    if num <= 2:
        return 1
    if num <= 4:
        return 3
    return 5


def _infer_question_type(question: dict[str, Any]) -> str:
    explicit = str(question.get("question_type") or "").strip().upper()
    if explicit in {"PS", "DS", "RN", "CL"}:
        return explicit
    text = str(question.get("question_text") or "")
    opts = " ".join(str(o) for o in (question.get("options") or []))
    if "Statement (1)" in text and "Statement (2)" in text and "ALONE is sufficient" in opts:
        return "DS"
    if re.search(r"(?:^|\n)\s*I\.", text) and re.search(r"(?:^|\n)\s*II\.", text):
        return "RN"
    if "classification check" in text.lower():
        return "CL"
    return "PS"


def _numbers_difficulty_label(question: dict[str, Any]) -> Optional[str]:
    pid = question.get("pattern_id")
    try:
        is_adaptive_q = pid is not None and int(pid) in _ADAPTIVE_LOCAL_PATTERN_IDS
    except (TypeError, ValueError):
        is_adaptive_q = False
    if not is_adaptive_q and question.get("stage") is None:
        return None
    tier = _normalize_numbers_tier(question.get("difficulty", 1))
    return _NUMBERS_TIER_LABELS.get(tier, "Foundation")


def _pop_next_session_question(session: dict[str, Any]) -> dict[str, Any]:
    pool = session["pool"]
    if not session.get("is_numbers_adaptive") or not pool:
        return pool.pop(0)
    if pool[0].get("is_reinforcement"):
        return pool.pop(0)

    target_tier = _normalize_numbers_tier(session.get("adaptive_tier", 1))
    non_reinf = [(idx, q) for idx, q in enumerate(pool) if not q.get("is_reinforcement")]
    exact = [idx for idx, q in non_reinf if _normalize_numbers_tier(q.get("difficulty")) == target_tier]
    if exact:
        return pool.pop(exact[0])

    # Try dynamically generating one fresh question at target_tier to replace a non-reinforcement Numbers slot
    for idx, q in non_reinf:
        pid = q.get("pattern_id")
        try:
            pid_int = int(pid) if pid is not None else None
        except (TypeError, ValueError):
            pid_int = None
        if pid_int not in _ADAPTIVE_LOCAL_PATTERN_IDS:
            continue
        matching_item = next(
            (it for it in session.get("items", []) if int(it.get("pattern_id") or 0) == pid_int),
            {"pattern_id": pid_int, "name": q.get("pattern_name") or "", "topic_name": q.get("topic_name") or "Numbers", "description": ""},
        )
        p_info = {
            "id": pid_int,
            "name": matching_item.get("name") or q.get("pattern_name") or "",
            "topic_name": matching_item.get("topic_name") or "Numbers",
            "description": matching_item.get("description") or "",
            "difficulty": target_tier,
            "avoid_questions": list(session.get("used_question_texts", [])),
        }
        hybrid_val = q.get("hybrid_type") or matching_item.get("hybrid_type")
        if hybrid_val:
            p_info["hybrid_type"] = hybrid_val
        fresh_qs, _ = generator.generate_batch([p_info], count=1, rephrase_hybrids=False)
        if fresh_qs:
            candidate = fresh_qs[0]
            q_key = _question_key(candidate.get("question_text"))
            if q_key not in session.get("used_question_keys", set()) and _normalize_numbers_tier(candidate.get("difficulty")) == target_tier:
                session["used_question_keys"].add(q_key)
                session["used_question_texts"].append(candidate.get("question_text", ""))
                pool.pop(idx)
                return candidate

    best_idx = min(
        (idx for idx, _ in non_reinf),
        key=lambda i: (
            abs(_normalize_numbers_tier(pool[i].get("difficulty")) - target_tier),
            _normalize_numbers_tier(pool[i].get("difficulty")),
            i,
        ),
        default=0,
    )
    return pool.pop(best_idx)


def _question_public(session: dict[str, Any]):
    question = session["current_question"]
    note_meta = _question_note_metadata(question)
    note_meta["question_type"] = _infer_question_type(question)
    return {
        "question_number": question["question_number"],
        "total_questions": session["total_questions"],
        "question_text": question["question_text"],
        "options": question["options"],
        "difficulty": question.get("difficulty", 3),
        "difficulty_label": _numbers_difficulty_label(question),
        "adaptive_tier": session.get("adaptive_tier") if session.get("is_numbers_adaptive") else None,
        "pattern_id": question.get("pattern_id"),
        "hybrid_type": question.get("hybrid_type"),
        "score": session["score"],
        "correct_option_index": question.get("correct_option_index", 0),
        "is_reinforcement": bool(question.get("is_reinforcement")),
        "reinforcement_reason": question.get("reinforcement_reason"),
        **note_meta,
    }


def _question_history_entry(
    question: dict[str, Any],
    selected_option_index: Optional[int],
    time_taken: float,
    is_skipped: bool = False,
    typed_answer: Optional[str] = None,
    is_correct: Optional[bool] = None,
):
    options = question.get("options", [])
    correct_option_index = question.get("correct_option_index", 0)
    selected_option = None
    if selected_option_index is not None and 0 <= selected_option_index < len(options):
        selected_option = options[selected_option_index]
    elif typed_answer is not None:
        selected_option = typed_answer

    correct_option = options[correct_option_index] if 0 <= correct_option_index < len(options) else ""
    if is_correct is None:
        is_correct = (selected_option_index == correct_option_index) if selected_option_index is not None else False

    note_meta = _question_note_metadata(question)
    return {
        "question_number": question.get("question_number"),
        "question_text": question.get("question_text"),
        "options": options,
        "selected_option_index": selected_option_index,
        "selected_option": selected_option,
        "typed_answer": typed_answer,
        "correct_option_index": correct_option_index,
        "correct_option": correct_option,
        "is_correct": is_correct,
        "is_skipped": is_skipped,
        "explanation": question.get("explanation") or "",
        "difficulty": question.get("difficulty", 3),
        "time_taken": time_taken,
        "pattern_id": question.get("pattern_id"),
        "hybrid_type": question.get("hybrid_type"),
        **note_meta,
    }


def _build_session_items(
    pattern_ids: list[int],
    user_id: Optional[int] = None,
    adaptive: bool = True,
    variant_selection: Optional[dict[int, list[str]]] = None,
):
    session_items = []
    pattern_names = []
    ordered_pattern_ids = _order_pattern_ids_for_adaptive_practice(pattern_ids, user_id, adaptive)
    selected_variants_by_pattern = variant_selection or {}

    for pattern_id in ordered_pattern_ids:
        if is_local_pattern_id(pattern_id):
            pattern = get_local_pattern(pattern_id)
        else:
            try:
                rows = db.execute_query(
                    """
                    SELECT p.id, p.name, p.description, p.difficulty_level, t.name as topic_name
                    FROM patterns p
                    JOIN topics t ON p.topic_id = t.id
                    WHERE p.id = %s AND p.is_unlocked = TRUE
                    """,
                    (pattern_id,),
                )
            except Exception as exc:
                logging.warning("Skipping pattern %s because database lookup failed: %s", pattern_id, exc)
                rows = []

            if not rows:
                continue
            pattern = rows[0]

        pattern_names.append(pattern["name"])
        variants = generator.get_hybrid_variants(pattern["name"])
        base_item = {
            "pattern_id": pattern["id"],
            "name": pattern["name"],
            "topic_name": pattern.get("topic_name") or "",
            "description": pattern.get("description") or "",
            "difficulty": pattern.get("difficulty") or pattern.get("difficulty_level") or 2,
            "source": pattern.get("source") or "database",
        }
        if variants:
            allowed_variants = selected_variants_by_pattern.get(int(pattern["id"]))
            if allowed_variants:
                allowed_set = set(allowed_variants)
                filtered = [
                    variant
                    for variant in variants
                    if variant in allowed_set or variant.partition("::")[2] in allowed_set
                ]
                valid_tokens = set(variants) | {
                    variant.partition("::")[2] for variant in variants if "::" in variant
                }
                invalid_variants = [variant for variant in allowed_variants if variant not in valid_tokens]
                if invalid_variants:
                    raise HTTPException(
                        status_code=400,
                        detail=(
                            f"Variant selection is out of date for '{pattern['name']}'. "
                            "Reload the catalog and select the variants again."
                        ),
                    )
                variants = filtered
            session_items.extend({**base_item, "hybrid_type": variant} for variant in variants)
        else:
            session_items.append(base_item)

    return session_items, pattern_names


def _order_pattern_ids_for_adaptive_practice(pattern_ids: list[int], user_id: Optional[int], adaptive: bool):
    ordered_ids = [int(pattern_id) for pattern_id in pattern_ids if pattern_id]
    if not user_id or not adaptive:
        return ordered_ids
    remote_ids = [pattern_id for pattern_id in ordered_ids if not is_local_pattern_id(pattern_id)]
    local_ids = [pattern_id for pattern_id in ordered_ids if is_local_pattern_id(pattern_id)]
    if not remote_ids:
        return ordered_ids
    try:
        ranked = db.get_pattern_progress_details(user_id, remote_ids)
    except Exception as exc:
        logging.warning("Continuing without adaptive pattern ranking because database is unavailable: %s", exc)
        return ordered_ids

    ranked_ids = [
        int(row["id"])
        for row in sorted(
            ranked,
            key=lambda item: (
                -float(item.get("weakness_score") or 0),
                int(item.get("total_attempts") or 0),
                int(item.get("id") or 0),
            ),
        )
    ]
    missing_ids = [pattern_id for pattern_id in remote_ids if pattern_id not in ranked_ids]
    return ranked_ids + missing_ids + local_ids


def _build_adaptive_queue(session_items: list[dict[str, Any]], user_id: Optional[int], adaptive: bool):
    queue = session_items.copy()
    if not user_id or not adaptive:
        random.shuffle(queue)
        return queue

    score_by_pattern = {}
    pattern_ids = sorted({int(item["pattern_id"]) for item in queue if item.get("pattern_id") and not is_local_pattern_id(item["pattern_id"])})
    if pattern_ids:
        try:
            score_by_pattern = {
                int(row["id"]): float(row.get("weakness_score") or 0)
                for row in db.get_pattern_progress_details(user_id, pattern_ids)
            }
        except Exception as exc:
            logging.warning("Using shuffled queue because adaptive scores are unavailable: %s", exc)
            random.shuffle(queue)
            return queue

    random.shuffle(queue)
    queue.sort(key=lambda item: (-score_by_pattern.get(int(item.get("pattern_id") or 0), 0), int(item.get("difficulty") or 0)))
    return queue


def _build_mistake_session_items(user_id: int, mistake_ids: list[int], pattern_id: Optional[int], limit: int):
    rows = db.get_mistake_questions(
        user_id,
        mistake_ids=[int(item) for item in mistake_ids if item],
        pattern_id=pattern_id,
        limit=limit,
    )
    questions = []
    items_by_pattern = {}
    pattern_names = []

    for index, row in enumerate(rows, start=1):
        options = _decode_json_list(row.get("options"))
        if not row.get("pattern_id") or not options:
            continue
        pattern_name = row.get("pattern_name") or "Mistake pattern"
        if row["pattern_id"] not in items_by_pattern:
            items_by_pattern[row["pattern_id"]] = {
                "pattern_id": row["pattern_id"],
                "name": pattern_name,
                "topic_name": row.get("topic_name") or "",
                "description": "Mistake book retry",
                "difficulty": row.get("difficulty") or 3,
                "source": "mistake_book",
            }
            pattern_names.append(pattern_name)
        questions.append(
            {
                "pattern_id": row["pattern_id"],
                "question_text": row.get("question_text") or "",
                "options": options,
                "correct_option_index": row.get("correct_option_index") or 0,
                "explanation": row.get("explanation") or "",
                "difficulty": row.get("difficulty") or 3,
                "mistake_id": row.get("id"),
                "saved": True,
            }
        )

    random.shuffle(questions)
    return questions, list(items_by_pattern.values()), pattern_names


def _fill_question_pool(session: dict[str, Any], batch_size: int = 3):
    remaining = session["total_questions"] - session["current_index"]
    target_pool_size = min(len(session["pool"]) + batch_size, remaining)
    attempts = 0
    max_attempts = max(5, batch_size * 2)
    last_error = None

    while len(session["pool"]) < target_pool_size and attempts < max_attempts:
        attempts += 1
        needed_count = target_pool_size - len(session["pool"])
        selected_items = []
        while len(selected_items) < needed_count:
            if not session["queue"]:
                session["queue"] = _build_adaptive_queue(
                    session["items"],
                    user_id=session.get("user_id"),
                    adaptive=bool(session.get("adaptive")),
                )
            selected_items.append(session["queue"].pop(0))

        patterns_info = []
        recent_by_pattern = {}
        for slot_pos, item in enumerate(selected_items):
            if item.get("source") == "local":
                pattern = item
                pid_val = pattern.get("id") or pattern.get("pattern_id")
                try:
                    is_numbers_local = pid_val is not None and int(pid_val) in _ADAPTIVE_LOCAL_PATTERN_IDS
                except (TypeError, ValueError):
                    is_numbers_local = False
                if is_numbers_local and session.get("is_numbers_adaptive"):
                    overall_pos = len(session["pool"]) + slot_pos
                    ratio = overall_pos / max(1, session.get("total_questions") or target_pool_size)
                    if ratio < 0.40:
                        difficulty = 1
                    elif ratio < 0.75:
                        difficulty = 3
                    else:
                        difficulty = 5
                else:
                    difficulty = item.get("difficulty", 2)
                avoid_questions = session.get("used_question_texts", [])
            else:
                try:
                    rows = db.execute_query(
                        """
                        SELECT p.id, p.name, p.description, p.difficulty_level, t.name as topic_name
                        FROM patterns p
                        JOIN topics t ON p.topic_id = t.id
                        WHERE p.id = %s AND p.is_unlocked = TRUE
                        """,
                        (item["pattern_id"],),
                    )
                except Exception as exc:
                    logging.warning("Skipping pattern %s because database lookup failed: %s", item["pattern_id"], exc)
                    rows = []
                if not rows:
                    continue

                pattern = rows[0]
                difficulty = (
                    db.get_current_difficulty(session["user_id"], pattern["id"])
                    if session.get("user_id")
                    else pattern["difficulty_level"]
                )
                try:
                    avoid_questions = db.get_recent_questions(pattern["id"], limit=200)
                except Exception as exc:
                    logging.warning("Continuing without recent-question history because database is unavailable: %s", exc)
                    avoid_questions = []

            pattern_id = pattern.get("id") or pattern["pattern_id"]
            recent_by_pattern[pattern_id] = {_question_key(text) for text in avoid_questions}
            pattern_info = {
                "id": pattern_id,
                "name": pattern["name"],
                "topic_name": pattern["topic_name"],
                "description": pattern.get("description") or "",
                "difficulty": difficulty,
                "avoid_questions": list(avoid_questions) + session.get("used_question_texts", []),
            }
            if item.get("hybrid_type"):
                pattern_info["hybrid_type"] = item["hybrid_type"]
            patterns_info.append(pattern_info)

        questions, error = generator.generate_batch(patterns_info, count=len(patterns_info), rephrase_hybrids=False)
        last_error = error
        for question in questions or []:
            q_key = _question_key(question.get("question_text"))
            pattern_id = question.get("pattern_id")
            if q_key in session["used_question_keys"]:
                continue
            if pattern_id and q_key in recent_by_pattern.get(pattern_id, set()) and attempts < max_attempts:
                continue
            session["used_question_keys"].add(q_key)
            session["used_question_texts"].append(question.get("question_text", ""))
            session["pool"].append(question)
            if len(session["pool"]) >= target_pool_size:
                break

    if last_error and not session["pool"]:
        raise HTTPException(status_code=500, detail=last_error)


def _question_key(question_text: Any):
    return " ".join(str(question_text or "").lower().split())


def _save_question_once(question: dict[str, Any]):
    if question.get("saved") or not question.get("pattern_id"):
        return
    if is_local_pattern_id(question["pattern_id"]):
        question["saved"] = True
        return
    try:
        db.save_question(
            question["pattern_id"],
            question["question_text"],
            question["options"],
            question["correct_option_index"],
            question.get("explanation") or "",
            question.get("difficulty", 3),
        )
    except Exception as exc:
        logging.warning("Skipping question persistence because database is unavailable: %s", exc)
    question["saved"] = True


@app.get("/api/english/catalog")
def english_catalog():
    if not get_english_catalog:
        raise HTTPException(status_code=503, detail="English catalog is unavailable.")
    return get_english_catalog()


@app.get("/api/english/questions")
def english_questions(
    mode: Optional[str] = None,
    subsection: Optional[str] = None,
    question_type: Optional[str] = None,
    topic: Optional[str] = None,
    difficulty: Optional[int] = None,
    limit: Optional[int] = None,
):
    if not get_english_questions:
        raise HTTPException(status_code=503, detail="English question bank is unavailable.")
    questions = get_english_questions(
        mode=mode,
        subsection=subsection,
        question_type=question_type,
        topic=topic,
        difficulty=difficulty,
        limit=limit,
    )
    return {"total": len(questions), "questions": questions}


@app.get("/api/english/simulation/verbal")
def english_simulation_verbal():
    if not get_verbal_simulation_set:
        raise HTTPException(status_code=503, detail="Verbal simulation generator is unavailable.")
    return get_verbal_simulation_set()


@app.get("/api/english/diagnostic/verbal")
def english_diagnostic_verbal():
    if not get_verbal_diagnostic_set:
        raise HTTPException(status_code=503, detail="Verbal diagnostic generator is unavailable.")
    return get_verbal_diagnostic_set()


@app.get("/api/english/diagnostic/foundation")
def english_diagnostic_foundation():
    if not get_foundation_diagnostic_set:
        raise HTTPException(status_code=503, detail="Foundation diagnostic generator is unavailable.")
    return get_foundation_diagnostic_set()


class EnglishGenerateCRRequest(BaseModel):
    question_type: Optional[str] = None
    difficulty: int = Field(default=3, ge=1, le=5)
    domain: Optional[str] = None
    avoid_questions: Optional[list[str]] = None


class EnglishGenerateRCRequest(BaseModel):
    category: Optional[str] = None
    difficulty: int = Field(default=3, ge=1, le=5)
    question_count: int = Field(default=3, ge=1, le=5)


class EnglishGenerateGrammarRequest(BaseModel):
    subtopic: Optional[str] = None
    level: int = Field(default=2, ge=1, le=4)
    difficulty: int = Field(default=3, ge=1, le=5)


class EnglishGenerateDrillRequest(BaseModel):
    mode: str = "mixed"
    count: int = Field(default=5, ge=1, le=20)
    target_difficulty: int = Field(default=3, ge=1, le=5)
    avoid_questions: Optional[list[str]] = None


@app.post("/api/english/generate/cr")
def english_generate_cr(req: EnglishGenerateCRRequest):
    if not english_generator:
        raise HTTPException(status_code=503, detail="English generator is unavailable.")
    return english_generator.generate_cr_question(
        question_type=req.question_type,
        difficulty=req.difficulty,
        domain=req.domain,
        avoid_questions=req.avoid_questions,
    )


@app.post("/api/english/generate/rc")
def english_generate_rc(req: EnglishGenerateRCRequest):
    if not english_generator:
        raise HTTPException(status_code=503, detail="English generator is unavailable.")
    return english_generator.generate_rc_passage(
        category=req.category,
        difficulty=req.difficulty,
        question_count=req.question_count,
    )


@app.post("/api/english/generate/grammar")
def english_generate_grammar(req: EnglishGenerateGrammarRequest):
    if not english_generator:
        raise HTTPException(status_code=503, detail="English generator is unavailable.")
    return english_generator.generate_grammar_question(
        subtopic=req.subtopic,
        level=req.level,
        difficulty=req.difficulty,
    )


@app.post("/api/english/generate/drill")
def english_generate_drill(req: EnglishGenerateDrillRequest):
    if not english_generator:
        raise HTTPException(status_code=503, detail="English generator is unavailable.")
    return english_generator.generate_drill_set(
        mode=req.mode,
        count=req.count,
        target_difficulty=req.target_difficulty,
        avoid_questions=req.avoid_questions,
    )


_LEARNING_GROQ_MODELS = ("openai/gpt-oss-120b", "openai/gpt-oss-20b", "llama-3.3-70b-versatile")


def _is_english_doubt_context(req: LearningDoubtChatRequest) -> bool:
    tid = str(req.topicId or "").strip().lower()
    lvl = str(req.levelTitle or "").strip().lower()
    title = str(req.topicTitle or "").strip().lower()
    return tid.startswith("e") or tid.startswith("vocab") or "english" in lvl or "vowel" in title or "consonant" in title


def _build_learning_tutor_system_prompt(req: LearningDoubtChatRequest) -> str:
    is_english = _is_english_doubt_context(req)
    topic_label = req.topicTitle or req.topicId or ("English Basics" if is_english else "GMAT Quant Numbers")
    level_label = req.levelTitle or ("English & Vocabulary Foundations" if is_english else "Numbers Foundations")
    parts = [
        (
            "You are a friendly, crystal-clear English & GMAT Verbal Tutor helping a student learn English from the basics alongside GMAT preparation."
            if is_english
            else "You are an encouraging, crystal-clear GMAT Quant Tutor answering a student's question inside their study notes."
        ),
        f"Current Level: {level_label}",
        f"Current Topic: {topic_label}" + (f" ({req.topicId})" if req.topicId else ""),
    ]
    if req.selectedText and req.selectedText.strip():
        parts.append(f'Highlighted Excerpt the student selected:\n"""{req.selectedText.strip()[:1200]}"""')
    if req.noteContext and req.noteContext.strip():
        parts.append(f'Section Study Notes Context:\n"""{req.noteContext.strip()[:4000]}"""')
    if is_english:
        parts.append(
            "Instructions:\n"
            "1. Answer in plain, beginner-friendly English first without overwhelming jargon.\n"
            "2. Give one simple everyday example sentence and, where helpful, one short GMAT-style usage note.\n"
            "3. Point out common beginner traps (like sound vs spelling for 'a/an' or 'Y' acting as vowel vs consonant) when relevant."
        )
    else:
        parts.append(
            "Instructions:\n"
            "1. Address the student's exact question and highlighted text directly.\n"
            "2. Explain the core rule simply first, then walk through a quick concrete numeric example.\n"
            "3. Call out relevant GMAT traps (such as 0, negative numbers, 0 < x < 1, non-integers, leading zeros, or co-prime divisors) when pertinent.\n"
            "4. Write clean readable math symbols (a/b, ×, ÷, ≤, ≥, ≠, √, ², ³) — avoid raw LaTeX like \\frac or $$."
        )
    return "\n\n".join(parts)


def _build_local_doubt_reply(req: LearningDoubtChatRequest) -> str:
    is_english = _is_english_doubt_context(req)
    question = (req.question or "").strip()
    q_lower = question.lower()
    topic_label = req.topicTitle or ("this English topic" if is_english else "this Numbers concept")
    level_label = req.levelTitle or ("English Basics Study Guide" if is_english else "Numbers Study Guide")
    selected = (req.selectedText or "").strip()
    note_context = (req.noteContext or "").strip()

    raw_lines = [
        re.sub(r"\s+", " ", line).strip(" -•*\t")
        for line in re.split(r"[\r\n]+", note_context)
    ]
    lines = [line for line in raw_lines if len(line) >= 12]

    keywords = {
        tok
        for tok in re.findall(r"[a-z0-9]+", f"{question} {selected}".lower())
        if len(tok) >= 3 and tok not in {"this", "that", "what", "when", "where", "which", "with", "explain", "about", "simply", "example", "please", "from", "into", "your"}
    }

    wants_trap = any(w in q_lower for w in ("trap", "mistake", "trick", "careful", "watch", "wrong", "pitfall"))
    wants_example = any(w in q_lower for w in ("example", "walk through", "walkthrough", "demo", "sample", "show"))

    def _score_line(line: str) -> tuple[int, int]:
        lower = line.lower()
        kw_hits = sum(1 for kw in keywords if kw in lower)
        intent_bonus = 0
        if wants_trap and any(w in lower for w in ("trap", "never", "not ", "unless", "forgot", "forget", "warning", "watch")):
            intent_bonus += 3
        if wants_example and any(w in lower for w in ("example", "step", "check", "e.g.", "=", "÷", "×")):
            intent_bonus += 3
        return (kw_hits + intent_bonus, min(len(line), 160))

    ranked = sorted(dict.fromkeys(lines), key=_score_line, reverse=True)
    selected_points = ranked[:3]

    sections: list[str] = [f"**{topic_label}** ({level_label})"]
    if selected:
        snippet = selected if len(selected) <= 220 else selected[:217].rstrip() + "..."
        sections.append(f'Regarding your highlighted excerpt ("{snippet}"):')

    if selected_points:
        bullet_block = "\n".join(f"- {pt}" for pt in selected_points)
        if wants_trap:
            sections.append(f"**Key GMAT Traps & Safeguards from your notes:**\n{bullet_block}")
        elif wants_example:
            sections.append(f"**Worked Logic & Examples from your notes:**\n{bullet_block}")
        else:
            sections.append(f"**Core Breakdown from your notes:**\n{bullet_block}")
    else:
        sections.append(
            "Focus on core sound vs. letter distinctions (5 vowels A/E/I/O/U, semi-vowel Y, and 21 consonants) and clear plain-English usage."
            if is_english
            else "Focus on the exact definitions and boundary cases (0, negative integers, fractions between 0 and 1, and co-prime factor splits)."
        )

    if is_english:
        sections.append(
            "**Quick English Tip:** Always listen for the *starting sound* when choosing 'a' vs 'an' (e.g., *an hour* vs *a university*), and test each new vocabulary word in one short everyday sentence."
        )
    elif wants_trap:
        sections.append(
            "**Quick GMAT Check:** Before finalizing any answer in this topic, test boundary values like `0`, `1`, `-1`, and non-integers (`1/2`) unless the prompt explicitly states *positive integer*."
        )
    elif wants_example:
        sections.append(
            "**Quick Self-Test Tip:** Plug in small concrete numbers that satisfy all stated constraints, verify each step left-to-right, and confirm whether non-integers or negatives are allowed."
        )
    else:
        sections.append(
            "**Tutor Takeaway:** Anchor on the rule above, test one simple edge case (`0` or `-2` or `1/2` if allowed), and check the Topic Drill questions right below this note card."
        )

    return "\n\n".join(sections)


def _sanitize_doubt_history(history: list[dict[str, Any]]) -> list[dict[str, str]]:
    cleaned: list[dict[str, str]] = []
    for item in (history or [])[-8:]:
        if not isinstance(item, dict):
            continue
        role = str(item.get("role") or "").strip().lower()
        content = item.get("content")
        if role in {"user", "assistant"} and isinstance(content, str) and content.strip():
            cleaned.append({"role": role, "content": content.strip()[:2000]})
    return cleaned


@app.post("/api/learning/doubt-chat")
async def learning_doubt_chat(req: LearningDoubtChatRequest):
    question = (req.question or "").strip()
    if not question:
        raise HTTPException(status_code=400, detail="Please enter a question.")

    api_key = _resolve_api_key()
    if api_key:
        system_prompt = _build_learning_tutor_system_prompt(req)
        messages: list[dict[str, str]] = [{"role": "system", "content": system_prompt}]
        messages.extend(_sanitize_doubt_history(req.history))

        user_prompt = question
        if req.selectedText and req.selectedText.strip():
            user_prompt = f'Selected note text: "{req.selectedText.strip()[:600]}"\n\nStudent question: {question}'
        messages.append({"role": "user", "content": user_prompt})

        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                for model_id in _LEARNING_GROQ_MODELS:
                    groq_payload = {
                        "model": model_id,
                        "messages": messages,
                        "temperature": 0.3,
                        "max_tokens": 1500,
                        "stream": False,
                    }
                    if "gpt-oss" in model_id.lower():
                        groq_payload["reasoning_effort"] = "low"
                    resp = await client.post(
                        f"{GROQ_BASE_URL}/chat/completions",
                        headers=headers,
                        json=groq_payload,
                    )
                    if resp.status_code in (401, 403):
                        logging.warning("Groq authentication rejected for doubt-chat (%s); using local notes fallback.", resp.status_code)
                        break
                    if resp.status_code >= 400:
                        logging.warning("Groq model %s returned %s for doubt-chat; trying fallback.", model_id, resp.status_code)
                        continue
                    data = resp.json()
                    choices = data.get("choices") if isinstance(data, dict) else None
                    first_choice = choices[0] if isinstance(choices, list) and choices else {}
                    message = first_choice.get("message") if isinstance(first_choice, dict) else {}
                    raw_content = message.get("content") if isinstance(message, dict) else ""
                    content = str(raw_content or "").strip()
                    if content:
                        return {
                            "reply": content,
                            "source": "groq",
                            "model": model_id,
                            "topicId": req.topicId,
                        }
        except (httpx.HTTPError, ValueError, KeyError, TypeError, AttributeError) as exc:
            logging.warning("Groq doubt-chat failed (%s); falling back to local notes assistant.", exc)

    return {
        "reply": _build_local_doubt_reply(req),
        "source": "local-notes-assistant",
        "topicId": req.topicId,
    }


_VOCAB_VAULT_PATH = Path(__file__).resolve().parent / "database" / "english_vocab_vault.json"
_VOCAB_LOCK = threading.RLock()

def _normalize_vocab_track(track: Optional[str], level: str = "", category: str = "") -> str:
    raw_track = str(track or "").strip().lower()
    if raw_track in ("foundation", "gmat"):
        return raw_track
    lvl = str(level or "").strip().lower()
    cat = str(category or "").strip().lower()
    if "gmat" in lvl or "700" in lvl or "argument" in cat or "tone" in cat or "precision" in cat or "business" in cat or "science" in cat:
        return "gmat"
    return "foundation"


_STARTER_VOCAB_WORDS: list[dict[str, Any]] = [
    # Part 1: Foundation Vocabulary (Everyday & General Use Anywhere)
    {
        "id": "vocab-starter-infer",
        "word": "infer",
        "track": "foundation",
        "partOfSpeech": "verb",
        "level": "Basic",
        "category": "Everyday Foundation",
        "simpleMeaning": "To figure out something indirectly from clues or facts, even when it is not said directly.",
        "memoryTip": "INfer = take clues INside your mind as the listener or reader.",
        "exampleEveryday": "From her wet umbrella, we can infer that it is raining outside.",
        "exampleGmat": "Which of the following can be properly inferred from the survey results above?",
        "synonyms": ["deduce", "conclude", "gather"],
        "antonyms": ["guess", "assume blindly"],
        "mastered": False,
        "source": "starter",
    },
    {
        "id": "vocab-starter-imply",
        "word": "imply",
        "track": "foundation",
        "partOfSpeech": "verb",
        "level": "Basic",
        "category": "Everyday Foundation",
        "simpleMeaning": "To suggest or hint at something indirectly without saying it outright (done by a speaker or writer).",
        "memoryTip": "Speakers IMply; listeners INfer — don't mix the direction.",
        "exampleEveryday": "His silence seemed to imply that he disagreed with the plan.",
        "exampleGmat": "The report implies that lower prices alone did not drive the revenue increase.",
        "synonyms": ["suggest", "hint", "indicate"],
        "antonyms": ["state explicitly"],
        "mastered": False,
        "source": "starter",
    },
    {
        "id": "vocab-starter-pragmatic",
        "word": "pragmatic",
        "track": "foundation",
        "partOfSpeech": "adjective",
        "level": "Basic",
        "category": "Everyday Foundation",
        "simpleMeaning": "Focused on practical, workable results rather than ideal theories.",
        "memoryTip": "PRAGmatic sounds like PRACTical.",
        "exampleEveryday": "She took a pragmatic approach to finish the project with the team she already had.",
        "exampleGmat": "Management chose a pragmatic cost-cutting schedule over an idealized expansion.",
        "synonyms": ["practical", "realistic", "sensible"],
        "antonyms": ["idealistic", "impractical"],
        "mastered": False,
        "source": "starter",
    },
    {
        "id": "vocab-starter-feasible",
        "word": "feasible",
        "track": "foundation",
        "partOfSpeech": "adjective",
        "level": "Basic",
        "category": "Everyday Foundation",
        "simpleMeaning": "Possible and realistic to do with available time, money, or tools.",
        "memoryTip": "Feasible = DOable without breaking reality.",
        "exampleEveryday": "Is it feasible to catch the 7 AM train if we wake up at 6?",
        "exampleGmat": "Without fresh capital, expanding into three countries this year is not financially feasible.",
        "synonyms": ["viable", "achievable", "practical"],
        "antonyms": ["impossible", "unrealistic"],
        "mastered": False,
        "source": "starter",
    },
    {
        "id": "vocab-starter-ambiguous",
        "word": "ambiguous",
        "track": "foundation",
        "partOfSpeech": "adjective",
        "level": "Basic",
        "category": "Everyday Foundation",
        "simpleMeaning": "Unclear because it can be understood in more than one way.",
        "memoryTip": "AMBI = both/two ways -> unclear which meaning is meant.",
        "exampleEveryday": "The text message 'See you soon' was ambiguous because it didn't say which day.",
        "exampleGmat": "GMAT trap choices often exploit ambiguous pronouns like 'they' or 'it'.",
        "synonyms": ["vague", "unclear", "open to interpretation"],
        "antonyms": ["clear", "explicit", "definite"],
        "mastered": False,
        "source": "starter",
    },
    {
        "id": "vocab-starter-candid",
        "word": "candid",
        "track": "foundation",
        "partOfSpeech": "adjective",
        "level": "Basic",
        "category": "Everyday Foundation",
        "simpleMeaning": "Honest, direct, and saying what you really think without hiding things.",
        "memoryTip": "Think of a 'candid photo' — unposed, natural, and real.",
        "exampleEveryday": "I asked my mentor for candid feedback on my resume.",
        "exampleGmat": "In a candid assessment, the author admits the earlier experiment had flaws.",
        "synonyms": ["honest", "frank", "straightforward"],
        "antonyms": ["evasive", "guarded", "insincere"],
        "mastered": False,
        "source": "starter",
    },
    # Part 2: GMAT-Specific Vocabulary (CR Arguments, RC Tone & High-Precision)
    {
        "id": "vocab-starter-corroborate",
        "word": "corroborate",
        "track": "gmat",
        "partOfSpeech": "verb",
        "level": "GMAT Bridge",
        "category": "Argument & Logic",
        "simpleMeaning": "To confirm or strengthen a claim, theory, or report using separate new evidence.",
        "memoryTip": "Co-ROBORATE = add robustness/strength together with extra proof.",
        "exampleEveryday": "Two witnesses corroborated the driver's account of the accident.",
        "exampleGmat": "Recent fossil discoveries corroborate the hypothesis proposed by earlier researchers.",
        "synonyms": ["confirm", "verify", "substantiate"],
        "antonyms": ["refute", "contradict"],
        "mastered": False,
        "source": "starter",
    },
    {
        "id": "vocab-starter-mitigate",
        "word": "mitigate",
        "track": "gmat",
        "partOfSpeech": "verb",
        "level": "GMAT Bridge",
        "category": "Argument & Logic",
        "simpleMeaning": "To make a problem, risk, or harm less severe (without eliminating it completely).",
        "memoryTip": "MITIgate -> make a situation MILDer, not erase it completely.",
        "exampleEveryday": "Wearing a helmet helps mitigate the risk of head injury while cycling.",
        "exampleGmat": "New safety rules were introduced to mitigate potential supply-chain delays.",
        "synonyms": ["lessen", "alleviate", "reduce"],
        "antonyms": ["worsen", "exacerbate"],
        "mastered": False,
        "source": "starter",
    },
    {
        "id": "vocab-starter-exacerbate",
        "word": "exacerbate",
        "track": "gmat",
        "partOfSpeech": "verb",
        "level": "GMAT Bridge",
        "category": "Argument & Logic",
        "simpleMeaning": "To make a bad situation, problem, or negative feeling noticeably worse.",
        "memoryTip": "EX-ACER-BATE -> exact opposite of mitigate; makes it bitter/worse.",
        "exampleEveryday": "Skipping sleep will only exacerbate your tiredness tomorrow.",
        "exampleGmat": "Raising ticket prices during a downturn may exacerbate the decline in attendance.",
        "synonyms": ["aggravate", "intensify", "worsen"],
        "antonyms": ["mitigate", "alleviate", "ease"],
        "mastered": False,
        "source": "starter",
    },
    {
        "id": "vocab-starter-undermine",
        "word": "undermine",
        "track": "gmat",
        "partOfSpeech": "verb",
        "level": "GMAT Bridge",
        "category": "Argument & Logic",
        "simpleMeaning": "To weaken an argument, confidence, or plan gradually (often appearing in GMAT CR 'Weaken' stems).",
        "memoryTip": "Dig UNDER a foundation to weaken what stands on top.",
        "exampleEveryday": "Constant interruptions undermine your focus during study sessions.",
        "exampleGmat": "Which finding, if true, would most seriously undermine the consultant's recommendation?",
        "synonyms": ["weaken", "erode", "subvert"],
        "antonyms": ["bolster", "reinforce", "strengthen"],
        "mastered": False,
        "source": "starter",
    },
    {
        "id": "vocab-starter-ambivalent",
        "word": "ambivalent",
        "track": "gmat",
        "partOfSpeech": "adjective",
        "level": "GMAT Bridge",
        "category": "Tone & Attitude",
        "simpleMeaning": "Having mixed or conflicting feelings (both positive and negative) at the same time — NOT 'uncaring'.",
        "memoryTip": "AMBI (both) + VALENT (value/strength on BOTH sides) != indifferent (zero caring).",
        "exampleEveryday": "She felt ambivalent about moving away: excited for the new job, yet sad to leave family.",
        "exampleGmat": "The author's tone toward automation is ambivalent rather than purely critical.",
        "synonyms": ["conflicted", "mixed", "torn"],
        "antonyms": ["indifferent", "certain", "decisive"],
        "mastered": False,
        "source": "starter",
    },
    {
        "id": "vocab-starter-equivocal",
        "word": "equivocal",
        "track": "gmat",
        "partOfSpeech": "adjective",
        "level": "GMAT 700+",
        "category": "Precision & Scope",
        "simpleMeaning": "Deliberately unclear or leaving two interpretations open so the speaker avoids a firm 'yes' or 'no'.",
        "memoryTip": "EQUI (equal) + VOCAL (voice) = giving equal voice to yes AND no so you can't pin them down.",
        "exampleEveryday": "His equivocal answer made it hard to tell whether he accepted the invitation.",
        "exampleGmat": "Empirical studies on the policy remain equivocal, supporting neither total praise nor rejection.",
        "synonyms": ["evasive", "noncommittal", "ambiguous"],
        "antonyms": ["unequivocal", "explicit", "clear-cut"],
        "mastered": False,
        "source": "starter",
    },
]


def _enrich_vocab_item(item: dict[str, Any]) -> dict[str, Any]:
    out = dict(item)
    out["track"] = _normalize_vocab_track(out.get("track"), str(out.get("level") or ""), str(out.get("category") or ""))
    try:
        out["sdrStage"] = max(0, int(out.get("sdrStage") or 0))
    except (TypeError, ValueError):
        out["sdrStage"] = 0
    try:
        out["sdrIntervalDays"] = max(1, int(out.get("sdrIntervalDays") or 1))
    except (TypeError, ValueError):
        out["sdrIntervalDays"] = 1
    out["sdrNextReviewAt"] = out.get("sdrNextReviewAt") or None
    out["sdrLastReviewedAt"] = out.get("sdrLastReviewedAt") or None
    try:
        out["sdrReviewCount"] = max(0, int(out.get("sdrReviewCount") or 0))
    except (TypeError, ValueError):
        out["sdrReviewCount"] = 0
    out["sdrLastGrade"] = str(out.get("sdrLastGrade") or "")
    return out


def _read_vocab_vault() -> list[dict[str, Any]]:
    with _VOCAB_LOCK:
        if not _VOCAB_VAULT_PATH.exists():
            _VOCAB_VAULT_PATH.parent.mkdir(parents=True, exist_ok=True)
            _VOCAB_VAULT_PATH.write_text(json.dumps(_STARTER_VOCAB_WORDS, indent=2, ensure_ascii=False), encoding="utf-8")
            return [_enrich_vocab_item(item) for item in _STARTER_VOCAB_WORDS]
        try:
            data = json.loads(_VOCAB_VAULT_PATH.read_text(encoding="utf-8"))
            if isinstance(data, list):
                return [_enrich_vocab_item(item) for item in data if isinstance(item, dict)]
        except Exception as exc:
            logging.warning("Could not parse vocab vault (%s); returning starter list.", exc)
        return [_enrich_vocab_item(item) for item in _STARTER_VOCAB_WORDS]


def _write_vocab_vault(items: list[dict[str, Any]]) -> None:
    with _VOCAB_LOCK:
        _VOCAB_VAULT_PATH.parent.mkdir(parents=True, exist_ok=True)
        _VOCAB_VAULT_PATH.write_text(json.dumps(items, indent=2, ensure_ascii=False), encoding="utf-8")


def _extract_json_object(text: str) -> Optional[dict[str, Any]]:
    raw = (text or "").strip()
    if not raw:
        return None
    fenced = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", raw)
    if fenced:
        raw = fenced.group(1).strip()
    start = raw.find("{")
    end = raw.rfind("}")
    if start == -1 or end == -1 or end <= start:
        return None
    try:
        parsed = json.loads(raw[start:end + 1])
        return parsed if isinstance(parsed, dict) else None
    except Exception:
        return None


def _map_curated_entry(item: dict[str, Any], source: str = "curated-dictionary") -> dict[str, Any]:
    lvl_num = int(item.get("level") or 1)
    raw_cat = str(item.get("category") or "Everyday Foundation")
    is_foundation = lvl_num <= 1 and ("Foundation" in raw_cat or "Author Tone" in raw_cat or "Everyday" in raw_cat)
    level_str = "Basic" if lvl_num <= 1 else ("GMAT 700+" if lvl_num >= 3 else "GMAT Bridge")
    cat_mapped = (
        "Everyday Foundation"
        if is_foundation
        else ("Tone & Attitude" if "Tone" in raw_cat else ("Argument & Logic" if "Argument" in raw_cat else "Precision & Scope"))
    )
    track = "foundation" if (is_foundation or level_str == "Basic") else "gmat"
    return {
        "word": item["word"],
        "track": track,
        "partOfSpeech": item.get("part_of_speech") or "word",
        "level": level_str,
        "category": cat_mapped,
        "simpleMeaning": item.get("definition") or "",
        "memoryTip": item.get("memory_aid") or item.get("root_prefix_suffix") or "",
        "exampleEveryday": item.get("example_sentence") or "",
        "exampleGmat": item.get("business_example") or "",
        "synonyms": list(item.get("synonyms") or [])[:4],
        "antonyms": list(item.get("antonyms") or [])[:3],
        "source": source,
    }


def _lookup_curated_vocab(word: str) -> Optional[dict[str, Any]]:
    try:
        from database.english_data import VOCABULARY_ITEMS
    except Exception:
        return None
    target = word.strip().lower()
    for item in VOCABULARY_ITEMS:
        if str(item.get("word") or "").strip().lower() == target:
            return _map_curated_entry(item, "curated-dictionary")
    return None


@app.get("/api/english-basics/vocab")
def get_english_basics_vocab():
    return {"words": _read_vocab_vault()}


@app.post("/api/english-basics/vocab/autofill")
async def autofill_english_basics_vocab(req: VocabAutofillRequest):
    clean_word = re.sub(r"\s+", " ", (req.word or "").strip())
    if not clean_word or len(clean_word) > 64:
        raise HTTPException(status_code=400, detail="Enter a valid word (1–64 characters).")

    pref = str(req.preferredTrack or "auto").strip().lower()
    api_key = _resolve_api_key()
    if api_key:
        prompt = (
            f'Generate a beginner-friendly and GMAT-useful vocabulary study entry for the English word: "{clean_word}".\n'
            'Classify "track" as "foundation" if it is an everyday high-utility word needed in general life/reading/emails, '
            'or "gmat" if it is primarily an academic/formal GMAT CR, RC, or argument-precision word.\n'
            "Return ONLY a single valid JSON object with these exact keys:\n"
            '{\n'
            '  "word": "<base word>",\n'
            '  "track": "foundation | gmat",\n'
            '  "partOfSpeech": "verb | noun | adjective | adverb | phrase",\n'
            '  "level": "Basic | GMAT Bridge | GMAT 700+",\n'
            '  "category": "Everyday Foundation | Argument & Logic | Tone & Attitude | Precision & Scope",\n'
            '  "simpleMeaning": "<clear 1-sentence plain English meaning>",\n'
            '  "memoryTip": "<short memorable root/prefix or sound trick>",\n'
            '  "exampleEveryday": "<simple daily-life sentence using the word>",\n'
            '  "exampleGmat": "<short GMAT-style business/logic sentence using the word>",\n'
            '  "synonyms": ["word1", "word2", "word3"],\n'
            '  "antonyms": ["word1", "word2"]\n'
            '}'
        )
        headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                for model_id in _LEARNING_GROQ_MODELS:
                    payload = {
                        "model": model_id,
                        "messages": [
                            {"role": "system", "content": "You return concise, accurate JSON vocabulary cards for an English & GMAT learner. Output JSON only."},
                            {"role": "user", "content": prompt},
                        ],
                        "temperature": 0.2,
                        "max_tokens": 500,
                        "stream": False,
                    }
                    if "gpt-oss" in model_id.lower():
                        payload["reasoning_effort"] = "low"
                    resp = await client.post(f"{GROQ_BASE_URL}/chat/completions", headers=headers, json=payload)
                    if resp.status_code in (401, 403):
                        break
                    if resp.status_code >= 400:
                        continue
                    data = resp.json()
                    content = (
                        ((data.get("choices") or [{}])[0].get("message") or {}).get("content")
                        if isinstance(data, dict)
                        else ""
                    )
                    parsed = _extract_json_object(str(content or ""))
                    if parsed and parsed.get("simpleMeaning"):
                        lvl_str = str(parsed.get("level") or ("Basic" if pref == "foundation" else "GMAT Bridge")).strip()
                        cat_str = str(parsed.get("category") or ("Everyday Foundation" if pref == "foundation" else "Argument & Logic")).strip()
                        resolved_track = pref if pref in ("foundation", "gmat") else _normalize_vocab_track(parsed.get("track"), lvl_str, cat_str)
                        return {
                            "word": str(parsed.get("word") or clean_word).strip(),
                            "track": resolved_track,
                            "partOfSpeech": str(parsed.get("partOfSpeech") or "word").strip(),
                            "level": lvl_str,
                            "category": cat_str,
                            "simpleMeaning": str(parsed.get("simpleMeaning") or "").strip(),
                            "memoryTip": str(parsed.get("memoryTip") or "").strip(),
                            "exampleEveryday": str(parsed.get("exampleEveryday") or "").strip(),
                            "exampleGmat": str(parsed.get("exampleGmat") or "").strip(),
                            "synonyms": [str(s).strip() for s in (parsed.get("synonyms") or []) if str(s).strip()][:4],
                            "antonyms": [str(a).strip() for a in (parsed.get("antonyms") or []) if str(a).strip()][:3],
                            "source": "groq-ai",
                        }
        except Exception as exc:
            logging.warning("Vocab autofill via Groq failed (%s); falling back.", exc)

    curated = _lookup_curated_vocab(clean_word)
    if curated:
        if pref in ("foundation", "gmat"):
            curated["track"] = pref
        return curated

    fallback_track = pref if pref in ("foundation", "gmat") else "foundation"
    return {
        "word": clean_word,
        "track": fallback_track,
        "partOfSpeech": "word",
        "level": "Basic" if fallback_track == "foundation" else "GMAT Bridge",
        "category": "Everyday Foundation" if fallback_track == "foundation" else "Argument & Logic",
        "simpleMeaning": "",
        "memoryTip": "",
        "exampleEveryday": "",
        "exampleGmat": "",
        "synonyms": [],
        "antonyms": [],
        "source": "manual-template",
    }


@app.post("/api/english-basics/vocab")
def upsert_english_basics_vocab(req: VocabUpsertRequest):
    clean_word = re.sub(r"\s+", " ", (req.word or "").strip())
    if not clean_word:
        raise HTTPException(status_code=400, detail="Word cannot be empty.")

    with _VOCAB_LOCK:
        items = _read_vocab_vault()
        slug = re.sub(r"[^a-z0-9]+", "-", clean_word.lower()).strip("-") or uuid4().hex[:8]
        existing_idx = next(
            (
                idx
                for idx, item in enumerate(items)
                if (req.id and item.get("id") == req.id)
                or str(item.get("word") or "").strip().lower() == clean_word.lower()
            ),
            None,
        )
        resolved_level = (req.level or "Basic").strip()
        resolved_cat = (req.category or "Everyday Foundation").strip()
        resolved_track = _normalize_vocab_track(req.track, resolved_level, resolved_cat)
        existing = items[existing_idx] if existing_idx is not None else {}
        entry = {
            "id": (existing["id"] if existing_idx is not None else (req.id or f"vocab-{slug}")),
            "word": clean_word,
            "track": resolved_track,
            "partOfSpeech": (req.partOfSpeech or "word").strip(),
            "level": resolved_level,
            "category": resolved_cat,
            "simpleMeaning": (req.simpleMeaning or "").strip(),
            "memoryTip": (req.memoryTip or "").strip(),
            "exampleEveryday": (req.exampleEveryday or "").strip(),
            "exampleGmat": (req.exampleGmat or "").strip(),
            "synonyms": [str(s).strip() for s in (req.synonyms or []) if str(s).strip()][:5],
            "antonyms": [str(a).strip() for a in (req.antonyms or []) if str(a).strip()][:5],
            "mastered": bool(req.mastered),
            "source": "personal" if existing_idx is None else existing.get("source", "personal"),
            "sdrStage": req.sdrStage if req.sdrStage is not None else existing.get("sdrStage", 0),
            "sdrIntervalDays": req.sdrIntervalDays if req.sdrIntervalDays is not None else existing.get("sdrIntervalDays", 1),
            "sdrNextReviewAt": req.sdrNextReviewAt if req.sdrNextReviewAt is not None else existing.get("sdrNextReviewAt"),
            "sdrLastReviewedAt": req.sdrLastReviewedAt if req.sdrLastReviewedAt is not None else existing.get("sdrLastReviewedAt"),
            "sdrReviewCount": req.sdrReviewCount if req.sdrReviewCount is not None else existing.get("sdrReviewCount", 0),
            "sdrLastGrade": req.sdrLastGrade if req.sdrLastGrade is not None else existing.get("sdrLastGrade", ""),
        }
        entry = _enrich_vocab_item(entry)
        if existing_idx is not None:
            items[existing_idx] = entry
        else:
            items.insert(0, entry)
        _write_vocab_vault(items)
        return {"item": entry, "words": items}


@app.post("/api/english-basics/vocab/pack")
def load_english_basics_vocab_pack(req: VocabPackRequest):
    target_track = "gmat" if str(req.track or "").strip().lower() == "gmat" else "foundation"
    count = max(1, min(int(req.count or 5), 10))
    try:
        from database.english_data import VOCABULARY_ITEMS
    except Exception:
        VOCABULARY_ITEMS = []

    with _VOCAB_LOCK:
        items = _read_vocab_vault()
        existing_words = {str(w.get("word") or "").strip().lower() for w in items}
        added: list[dict[str, Any]] = []
        for raw in VOCABULARY_ITEMS:
            mapped = _map_curated_entry(raw, "curated-pack")
            word_lower = mapped["word"].strip().lower()
            if word_lower in existing_words or mapped["track"] != target_track:
                continue
            slug = re.sub(r"[^a-z0-9]+", "-", word_lower).strip("-") or uuid4().hex[:8]
            entry = {
                "id": f"vocab-pack-{slug}",
                **mapped,
                "mastered": False,
            }
            items.insert(0, entry)
            added.append(entry)
            existing_words.add(word_lower)
            if len(added) >= count:
                break
        if added:
            _write_vocab_vault(items)
        return {"added": added, "words": items}


@app.post("/api/english-basics/questions/generate")
async def generate_english_basics_questions_api(req: BasicsQuestionsGenerateRequest):
    count = max(1, min(int(req.count or 6), 10))
    topic_id = (req.topicId or "").strip()
    api_key = _resolve_api_key()
    if api_key:
        topic_focus = (
            "Vowels (A, E, I, O, U), semi-vowel Y, and 'a vs an' spoken sound rules"
            if topic_id == "e1-vowels"
            else (
                "English consonants, silent consonants (e.g. hour/honest), and consonant clusters"
                if topic_id == "e1-consonants"
                else "English Alphabet fundamentals: Vowels, Consonants, Semi-vowel Y, and 'a vs an' spoken sound rules"
            )
        )
        prompt = (
            f"Create {count} fresh, non-repeating beginner-friendly multiple-choice questions on: {topic_focus}.\n"
            f"Avoid repeating these earlier prompts: {req.avoidPrompts[:6]}\n"
            "Return ONLY a JSON array of objects, each with:\n"
            '{"topicId":"e1-vowels|e1-consonants","topicTag":"short tag","difficulty":"Foundation","prompt":"question text","options":["A) ...","B) ...","C) ...","D) ...","E) ..."],"correctAnswer":0,"explanation":"brief clear explanation"}'
        )
        headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                for model_id in _LEARNING_GROQ_MODELS:
                    payload = {
                        "model": model_id,
                        "messages": [
                            {"role": "system", "content": "You return a strict JSON array of multiple-choice questions for English beginners. Output JSON array only."},
                            {"role": "user", "content": prompt},
                        ],
                        "temperature": 0.65,
                        "max_tokens": 900,
                        "stream": False,
                    }
                    if "gpt-oss" in model_id.lower():
                        payload["reasoning_effort"] = "low"
                    resp = await client.post(f"{GROQ_BASE_URL}/chat/completions", headers=headers, json=payload)
                    if resp.status_code in (401, 403):
                        break
                    if resp.status_code >= 400:
                        continue
                    content = str((((resp.json().get("choices") or [{}])[0].get("message") or {}).get("content")) or "")
                    start = content.find("[")
                    end = content.rfind("]")
                    if start != -1 and end > start:
                        parsed = json.loads(content[start:end + 1])
                        if isinstance(parsed, list) and parsed:
                            cleaned = []
                            for idx, q in enumerate(parsed[:count]):
                                opts = q.get("options") or []
                                ans_idx = int(q.get("correctAnswer", 0))
                                if isinstance(q.get("prompt"), str) and len(opts) == 5 and 0 <= ans_idx < 5:
                                    cleaned.append({
                                        "id": f"eng-ai-{uuid4().hex[:8]}-{idx}",
                                        "stage": 1,
                                        "level": 1,
                                        "topicId": q.get("topicId") or (topic_id or "e1-vowels"),
                                        "topicTag": q.get("topicTag") or "Vowels & Consonants",
                                        "questionType": "CL",
                                        "difficulty": q.get("difficulty") or "Foundation",
                                        "prompt": q["prompt"].strip(),
                                        "options": [str(o) for o in opts],
                                        "correctAnswer": ans_idx,
                                        "explanation": str(q.get("explanation") or "").strip(),
                                    })
                            if cleaned:
                                return {"questions": cleaned, "source": "groq-ai"}
        except Exception as exc:
            logging.warning("Dynamic English Basics generation fallback (%s)", exc)

    return {"questions": [], "source": "client-dynamic"}


@app.patch("/api/english-basics/vocab/{word_id}")
def patch_english_basics_vocab(word_id: str, req: VocabPatchRequest):
    with _VOCAB_LOCK:
        items = _read_vocab_vault()
        idx = next((i for i, item in enumerate(items) if item.get("id") == word_id), None)
        if idx is None:
            raise HTTPException(status_code=404, detail="Word not found.")
        updated = dict(items[idx])
        patch_data = req.model_dump(exclude_none=True)
        for k, v in patch_data.items():
            updated[k] = v
        items[idx] = updated
        _write_vocab_vault(items)
        return {"item": updated, "words": items}


@app.delete("/api/english-basics/vocab/{word_id}")
def delete_english_basics_vocab(word_id: str):
    with _VOCAB_LOCK:
        items = _read_vocab_vault()
        remaining = [item for item in items if item.get("id") != word_id]
        if len(remaining) == len(items):
            raise HTTPException(status_code=404, detail="Word not found.")
        _write_vocab_vault(remaining)
        return {"deleted": word_id, "words": remaining}

