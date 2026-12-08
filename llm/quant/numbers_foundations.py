"""Topic: Numbers — GMAT Quant Foundations (Patterns 6001-6007).

Loads its question pool directly from the single source of truth
`web/numbers_questions.js` so no questions are duplicated across JS and Python.
"""

from __future__ import annotations

import json
import random
import threading
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Tuple, Union

from llm.common import clamp_level
from llm.quant.numbers_dynamic import generate_dynamic_number_question

_QUESTIONS_JS_PATH = Path(__file__).resolve().parents[2] / "web" / "numbers_questions.js"
_QUESTIONS_LOCK = threading.RLock()
_QUESTIONS_CACHE: Tuple[Optional[int], List[Dict[str, Any]]] = (None, [])

_DIFFICULTY_MAP: Dict[str, int] = {
    "Foundation": 1,
    "600-Level": 3,
    "700+ Trap": 5,
}


def _normalize_text(text: Any) -> str:
    return " ".join(str(text or "").lower().split())


def _map_difficulty(raw_difficulty: Any) -> int:
    if isinstance(raw_difficulty, int):
        return clamp_level(raw_difficulty)
    return _DIFFICULTY_MAP.get(str(raw_difficulty or "").strip(), 3)


def _load_numbers_questions() -> List[Dict[str, Any]]:
    """Load and parse `window.NUMBERS_QUESTIONS` from `web/numbers_questions.js`."""
    global _QUESTIONS_CACHE
    with _QUESTIONS_LOCK:
        if not _QUESTIONS_JS_PATH.exists():
            raise FileNotFoundError(f"Numbers question bank not found at {_QUESTIONS_JS_PATH}")
        mtime_ns = _QUESTIONS_JS_PATH.stat().st_mtime_ns
        cached_mtime, cached_questions = _QUESTIONS_CACHE
        if cached_mtime == mtime_ns and cached_questions:
            return cached_questions

        raw = _QUESTIONS_JS_PATH.read_text(encoding="utf-8").strip()
        marker = "window.NUMBERS_QUESTIONS ="
        idx = raw.find(marker)
        if idx != -1:
            payload = raw[idx + len(marker):].strip()
        else:
            payload = raw[raw.index("["):raw.rindex("]") + 1]
        if payload.endswith(";"):
            payload = payload[:-1].strip()

        parsed = json.loads(payload)
        if not isinstance(parsed, list) or not parsed:
            raise ValueError("Parsed window.NUMBERS_QUESTIONS payload is empty or invalid.")

        _QUESTIONS_CACHE = (mtime_ns, parsed)
        return parsed


def _select_question(
    candidates: List[Dict[str, Any]],
    difficulty: Optional[int] = None,
    avoid_questions: Optional[List[str]] = None,
) -> Dict[str, Any]:
    if not candidates:
        raise ValueError("No candidate questions available for the requested Numbers filter.")

    avoid_set = {_normalize_text(q) for q in (avoid_questions or []) if q}
    fresh = [q for q in candidates if _normalize_text(q.get("prompt")) not in avoid_set]
    pool = fresh if fresh else candidates

    if difficulty is not None:
        clamped = clamp_level(difficulty)
        if clamped == 2:
            # Default unspecified difficulty (2): start gentler and exclude 700+ Traps when easier items exist
            gentle = [q for q in pool if _map_difficulty(q.get("difficulty")) <= 3]
            if gentle:
                pool = sorted(gentle, key=lambda q: _map_difficulty(q.get("difficulty")))
                # Prefer Foundation first (~70% bias) or pick among lowest tier
                lowest_diff = _map_difficulty(pool[0].get("difficulty"))
                pool = [q for q in pool if _map_difficulty(q.get("difficulty")) == lowest_diff]
        else:
            target_diff = 1 if clamped <= 1 else (3 if clamped <= 3 else 5)
            exact = [q for q in pool if _map_difficulty(q.get("difficulty")) == target_diff]
            if exact:
                pool = exact
            else:
                min_gap = min(abs(_map_difficulty(q.get("difficulty")) - target_diff) for q in pool)
                pool = [q for q in pool if abs(_map_difficulty(q.get("difficulty")) - target_diff) == min_gap]

    return random.choice(pool)


def _format_question(
    raw_q: Dict[str, Any],
    *,
    pattern_name: str,
    subvariant: str,
) -> Dict[str, Any]:
    target_topic_id = raw_q.get("targetTopicId") or raw_q.get("topicId")
    note_anchor = raw_q.get("noteAnchor") or (f"note-{target_topic_id}" if target_topic_id else None)
    return {
        "question_text": raw_q["prompt"],
        "options": list(raw_q["options"]),
        "correct_option_index": int(raw_q["correctAnswer"]),
        "explanation": raw_q["explanation"],
        "difficulty": _map_difficulty(raw_q.get("difficulty")),
        "subvariant": subvariant,
        "target_topic_id": target_topic_id,
        "note_anchor": note_anchor,
        "stage": int(raw_q["stage"]),
        "level": int(raw_q["level"]),
        "topic_tag": raw_q.get("topicTag") or "",
        "question_type": raw_q.get("questionType") or "PS",
        "trap_map": {},
        "pattern_name": pattern_name,
    }


def _generate_for_level(
    *,
    level: int,
    pattern_name: str,
    variants: List[str],
    difficulty: Optional[int] = 2,
    forced_variant: Optional[str] = None,
    avoid_questions: Optional[List[str]] = None,
) -> Dict[str, Any]:
    diff_val = clamp_level(difficulty) if difficulty is not None else 2
    target_tid = forced_variant if (forced_variant and forced_variant in variants) else None
    dyn = generate_dynamic_number_question(
        level=level,
        topic_id=target_tid,
        difficulty=diff_val,
        avoid_questions=avoid_questions,
    )
    if dyn:
        dyn["pattern_name"] = pattern_name
        return dyn

    questions = _load_numbers_questions()
    level_questions = [q for q in questions if int(q.get("level") or 0) == level]

    if forced_variant and forced_variant in variants:
        scoped = [q for q in level_questions if q.get("topicId") == forced_variant]
        chosen = _select_question(scoped or level_questions, difficulty=difficulty, avoid_questions=avoid_questions)
        subvariant = forced_variant
    else:
        chosen = _select_question(level_questions, difficulty=difficulty, avoid_questions=avoid_questions)
        subvariant = chosen.get("topicId") or variants[0]

    return _format_question(chosen, pattern_name=pattern_name, subvariant=subvariant)


_LEVEL_CONFIGS: List[Dict[str, Any]] = [
    {
        "id": 6001,
        "level": 1,
        "name": "numbers_l1_intro",
        "title": "Stage 1 · Level 1: Introduction to Numbers",
        "description": "Digits vs numbers, place & face value, expanded form, number line & 0 < x < 1 traps, ordering, and absolute value distance.",
        "variants": [
            "l1-intro-digits",
            "l1-place-face-expanded",
            "l1-number-line-signs",
            "l1-comparing-ordering",
            "l1-absolute-value",
        ],
    },
    {
        "id": 6002,
        "level": 2,
        "name": "numbers_l2_types",
        "title": "Stage 1 · Level 2: Types of Numbers",
        "description": "Real number system, positive/negative integers, even/odd parity, prime/composite, co-prime, consecutive, and rational/irrational decimals.",
        "variants": [
            "l2-number-system",
            "l2-pos-neg-integers",
            "l2-even-odd",
            "l2-prime-composite",
            "l2-coprime",
            "l2-consecutive",
            "l2-rational-irrational-decimals",
        ],
    },
    {
        "id": 6003,
        "level": 3,
        "name": "numbers_l3_operations",
        "title": "Stage 1 · Level 3: Basic Mathematical Operations & BODMAS",
        "description": "Four operations, signed number arithmetic, commutative/associative/distributive/identity/inverse properties, and BODMAS traps.",
        "variants": [
            "l3-four-operations",
            "l3-signed-operations",
            "l3-number-properties",
            "l3-bodmas",
        ],
    },
    {
        "id": 6004,
        "level": 4,
        "name": "numbers_l4_factors_hcf_lcm",
        "title": "Stage 2 · Level 4: Factors, Multiples, HCF & LCM",
        "description": "Factors vs multiples, prime factorization, common factors/multiples, HCF/LCM, and HCF × LCM word-problem applications.",
        "variants": [
            "l4-factors-multiples",
            "l4-prime-factorization",
            "l4-common-hcf-lcm",
            "l4-hcf-lcm-relation",
        ],
    },
    {
        "id": 6005,
        "level": 5,
        "name": "numbers_l5_divisibility",
        "title": "Stage 2 · Level 5: Divisibility Rules (2–100)",
        "description": "Divisibility rules for 2–100, composite co-prime rules, prime factorization checks, missing digits, and chunking.",
        "variants": [
            "l5-div-last-digits",
            "l5-div-digit-sum",
            "l5-div-7-11",
            "l5-div-composite",
            "l5-div-missing-digits",
        ],
    },
    {
        "id": 6006,
        "level": 6,
        "name": "numbers_l6_prime_toolkit",
        "title": "Stage 2 · Level 6: Prime Factorization & Factor Formulas",
        "description": "Factor trees, unique prime factorization, factor count/sum/product formulas, perfect powers, and trailing zeros in n!.",
        "variants": [
            "l6-prime-trees-unique",
            "l6-factor-count-sum-product",
            "l6-prime-applications",
        ],
    },
]

_MIX_VARIANTS = [
    "All Topics Mix",
    "Stage 1 Mix",
    "Stage 2 Mix",
    "Data Sufficiency Focus",
    "700+ Trap Focus",
]

_MIX_FILTERS: Dict[str, Callable[[Dict[str, Any]], bool]] = {
    "All Topics Mix": lambda _q: True,
    "Stage 1 Mix": lambda q: int(q.get("stage") or 0) == 1,
    "Stage 2 Mix": lambda q: int(q.get("stage") or 0) == 2,
    "Data Sufficiency Focus": lambda q: str(q.get("questionType") or "").upper() == "DS",
    "700+ Trap Focus": lambda q: str(q.get("difficulty") or "") == "700+ Trap",
}


def generate_numbers_l1_intro(
    difficulty: Optional[int] = 2,
    forced_variant: Optional[str] = None,
    avoid_questions: Optional[List[str]] = None,
) -> Dict[str, Any]:
    cfg = _LEVEL_CONFIGS[0]
    return _generate_for_level(
        level=1,
        pattern_name=cfg["name"],
        variants=cfg["variants"],
        difficulty=difficulty,
        forced_variant=forced_variant,
        avoid_questions=avoid_questions,
    )


def generate_numbers_l2_types(
    difficulty: Optional[int] = 2,
    forced_variant: Optional[str] = None,
    avoid_questions: Optional[List[str]] = None,
) -> Dict[str, Any]:
    cfg = _LEVEL_CONFIGS[1]
    return _generate_for_level(
        level=2,
        pattern_name=cfg["name"],
        variants=cfg["variants"],
        difficulty=difficulty,
        forced_variant=forced_variant,
        avoid_questions=avoid_questions,
    )


def generate_numbers_l3_operations(
    difficulty: Optional[int] = 2,
    forced_variant: Optional[str] = None,
    avoid_questions: Optional[List[str]] = None,
) -> Dict[str, Any]:
    cfg = _LEVEL_CONFIGS[2]
    return _generate_for_level(
        level=3,
        pattern_name=cfg["name"],
        variants=cfg["variants"],
        difficulty=difficulty,
        forced_variant=forced_variant,
        avoid_questions=avoid_questions,
    )


def generate_numbers_l4_factors_hcf_lcm(
    difficulty: Optional[int] = 2,
    forced_variant: Optional[str] = None,
    avoid_questions: Optional[List[str]] = None,
) -> Dict[str, Any]:
    cfg = _LEVEL_CONFIGS[3]
    return _generate_for_level(
        level=4,
        pattern_name=cfg["name"],
        variants=cfg["variants"],
        difficulty=difficulty,
        forced_variant=forced_variant,
        avoid_questions=avoid_questions,
    )


def generate_numbers_l5_divisibility(
    difficulty: Optional[int] = 2,
    forced_variant: Optional[str] = None,
    avoid_questions: Optional[List[str]] = None,
) -> Dict[str, Any]:
    cfg = _LEVEL_CONFIGS[4]
    return _generate_for_level(
        level=5,
        pattern_name=cfg["name"],
        variants=cfg["variants"],
        difficulty=difficulty,
        forced_variant=forced_variant,
        avoid_questions=avoid_questions,
    )


def generate_numbers_l6_prime_toolkit(
    difficulty: Optional[int] = 2,
    forced_variant: Optional[str] = None,
    avoid_questions: Optional[List[str]] = None,
) -> Dict[str, Any]:
    cfg = _LEVEL_CONFIGS[5]
    return _generate_for_level(
        level=6,
        pattern_name=cfg["name"],
        variants=cfg["variants"],
        difficulty=difficulty,
        forced_variant=forced_variant,
        avoid_questions=avoid_questions,
    )


def generate_numbers_random_mix(
    difficulty: Optional[int] = 2,
    forced_variant: Optional[str] = None,
    avoid_questions: Optional[List[str]] = None,
) -> Dict[str, Any]:
    if not forced_variant:
        dyn = generate_dynamic_number_question(
            difficulty=clamp_level(difficulty) if difficulty is not None else 2,
            avoid_questions=avoid_questions,
        )
        if dyn:
            dyn["pattern_name"] = "numbers_random_mix"
            dyn["subvariant"] = "Mixed Levels 1–6"
            return dyn
    questions = _load_numbers_questions()
    if forced_variant and forced_variant in _MIX_FILTERS:
        active_variant = forced_variant
        scoped = [q for q in questions if _MIX_FILTERS[active_variant](q)]
    else:
        clamped = clamp_level(difficulty) if difficulty is not None else 2
        candidate_variants = (
            list(_MIX_VARIANTS)
            if clamped >= 5
            else [v for v in _MIX_VARIANTS if v != "700+ Trap Focus"]
        )
        active_variant = random.choice(candidate_variants or _MIX_VARIANTS)
        scoped = [q for q in questions if _MIX_FILTERS[active_variant](q)]
        avoid_set = {_normalize_text(t) for t in (avoid_questions or []) if t}
        if avoid_set and not any(_normalize_text(q.get("prompt")) not in avoid_set for q in scoped):
            active_variant = "All Topics Mix"
            scoped = questions

    chosen = _select_question(scoped or questions, difficulty=difficulty, avoid_questions=avoid_questions)
    return _format_question(chosen, pattern_name="numbers_random_mix", subvariant=active_variant)


_LEVEL_GENERATORS: Dict[int, Callable[..., Dict[str, Any]]] = {
    6001: generate_numbers_l1_intro,
    6002: generate_numbers_l2_types,
    6003: generate_numbers_l3_operations,
    6004: generate_numbers_l4_factors_hcf_lcm,
    6005: generate_numbers_l5_divisibility,
    6006: generate_numbers_l6_prime_toolkit,
}

NUMBERS_PATTERNS_METADATA: Dict[Union[int, str], Dict[str, Any]] = {}
NUMBERS_GENERATORS: Dict[Union[int, str], Callable[..., Dict[str, Any]]] = {}

for cfg in _LEVEL_CONFIGS:
    pid = cfg["id"]
    meta = {
        "id": pid,
        "name": cfg["name"],
        "title": cfg["title"],
        "description": cfg["description"],
        "variants": list(cfg["variants"]),
    }
    gen_fn = _LEVEL_GENERATORS[pid]
    NUMBERS_PATTERNS_METADATA[pid] = meta
    NUMBERS_PATTERNS_METADATA[cfg["name"]] = meta
    NUMBERS_GENERATORS[pid] = gen_fn
    NUMBERS_GENERATORS[cfg["name"]] = gen_fn
    NUMBERS_GENERATORS[cfg["title"]] = gen_fn

_mix_meta = {
    "id": 6007,
    "name": "numbers_random_mix",
    "title": "Numbers: Random Practice Mix (Stages 1 & 2)",
    "description": "Mixed GMAT Quant Numbers practice across Stages 1 & 2, Data Sufficiency, and 700+ trap drills.",
    "variants": list(_MIX_VARIANTS),
}
NUMBERS_PATTERNS_METADATA[6007] = _mix_meta
NUMBERS_PATTERNS_METADATA["numbers_random_mix"] = _mix_meta
NUMBERS_GENERATORS[6007] = generate_numbers_random_mix
NUMBERS_GENERATORS["numbers_random_mix"] = generate_numbers_random_mix
NUMBERS_GENERATORS[_mix_meta["title"]] = generate_numbers_random_mix


class NumbersFoundationsMixin:
    """Mixin exposing Numbers Foundations (6001-6007) generators."""

    generate_numbers_l1_intro = staticmethod(generate_numbers_l1_intro)
    generate_numbers_l2_types = staticmethod(generate_numbers_l2_types)
    generate_numbers_l3_operations = staticmethod(generate_numbers_l3_operations)
    generate_numbers_l4_factors_hcf_lcm = staticmethod(generate_numbers_l4_factors_hcf_lcm)
    generate_numbers_l5_divisibility = staticmethod(generate_numbers_l5_divisibility)
    generate_numbers_l6_prime_toolkit = staticmethod(generate_numbers_l6_prime_toolkit)
    generate_numbers_random_mix = staticmethod(generate_numbers_random_mix)


__all__ = [
    "NUMBERS_GENERATORS",
    "NUMBERS_PATTERNS_METADATA",
    "NumbersFoundationsMixin",
    "generate_numbers_l1_intro",
    "generate_numbers_l2_types",
    "generate_numbers_l3_operations",
    "generate_numbers_l4_factors_hcf_lcm",
    "generate_numbers_l5_divisibility",
    "generate_numbers_l6_prime_toolkit",
    "generate_numbers_random_mix",
]
