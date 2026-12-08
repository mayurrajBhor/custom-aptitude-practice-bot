from collections import Counter, defaultdict
from pathlib import Path
import re

from fastapi.testclient import TestClient

from llm.quant.numbers_foundations import _load_numbers_questions
import web_app


client = TestClient(web_app.app)


def test_index_exposes_learning_return_banner_difficulty_and_structured_ui():
    response = client.get("/")
    assert response.status_code == 200
    assert 'id="learningReturnBanner"' in response.text
    assert 'id="questionDifficultyBadge"' in response.text
    assert 'id="questionFormatBadge"' in response.text
    assert 'id="questionStructuredPanel"' in response.text
    assert '/static/numbers_app.js?v=' in response.text
    assert '/static/app.js?v=' in response.text
    assert 'data-english-view="basics"' in response.text
    assert 'data-english-view="vocabulary"' in response.text
    assert 'id="englishBasicsTabContent"' in response.text
    assert 'id="englishVocabTabContent"' in response.text
    assert 'id="englishBasicsScreenContent"' not in response.text


def test_every_numbers_topic_has_all_three_difficulty_tiers():
    questions = _load_numbers_questions()
    data_text = Path("web/numbers_data.js").read_text(encoding="utf-8")
    topic_ids = re.findall(r'"id":\s*"(l\d+-[^"]+)"', data_text)
    assert len(topic_ids) == 28

    by_topic = defaultdict(Counter)
    for q in questions:
        assert q["difficulty"] in {"Foundation", "600-Level", "700+ Trap"}
        assert 0 <= int(q["correctAnswer"]) < len(q["options"])
        by_topic[q["topicId"]][q["difficulty"]] += 1

    for tid in topic_ids:
        for tier in ("Foundation", "600-Level", "700+ Trap"):
            assert by_topic[tid][tier] >= 1, f"Topic {tid} missing tier {tier}"


def test_numbers_session_uses_gradual_adaptive_difficulty_progression():
    start_resp = client.post(
        "/api/session/start",
        json={"pattern_ids": [6007], "mode": "quick", "target_count": 10},
    )
    assert start_resp.status_code == 200
    session_id = start_resp.json()["session_id"]

    # Starts at Foundation (tier 1)
    q1 = client.post(f"/api/session/{session_id}/next").json()["question"]
    assert q1["difficulty"] == 1
    assert q1["difficulty_label"] == "Foundation"
    assert q1["adaptive_tier"] == 1
    assert q1["question_type"] in {"PS", "DS", "RN", "CL"}

    # 1st correct keeps tier at Foundation while building streak
    a1 = client.post(
        f"/api/session/{session_id}/answer",
        json={"answer_index": q1["correct_option_index"]},
    ).json()
    assert a1["is_correct"] is True
    assert a1["correct_option"]

    q2 = client.post(f"/api/session/{session_id}/next").json()["question"]
    assert q2["difficulty"] == 1

    # 2nd consecutive correct promotes to 600-Level (tier 3)
    client.post(
        f"/api/session/{session_id}/answer",
        json={"answer_index": q2["correct_option_index"]},
    )
    q3 = client.post(f"/api/session/{session_id}/next").json()["question"]
    assert q3["adaptive_tier"] == 3
    assert q3["difficulty"] == 3
    assert q3["difficulty_label"] == "600-Level"

    # 2 consecutive correct at 600-Level promotes to 700+ Trap (tier 5)
    client.post(
        f"/api/session/{session_id}/answer",
        json={"answer_index": q3["correct_option_index"]},
    )
    q4 = client.post(f"/api/session/{session_id}/next").json()["question"]
    assert q4["difficulty"] == 3

    client.post(
        f"/api/session/{session_id}/answer",
        json={"answer_index": q4["correct_option_index"]},
    )
    q5 = client.post(f"/api/session/{session_id}/next").json()["question"]
    assert q5["adaptive_tier"] == 5
    assert q5["difficulty"] == 5
    assert q5["difficulty_label"] == "700+ Trap"

    # Wrong answer returns full correct_option + explanation and steps down to tier 3
    wrong_idx = (q5["correct_option_index"] + 1) % len(q5["options"])
    a5 = client.post(
        f"/api/session/{session_id}/answer",
        json={"answer_index": wrong_idx},
    ).json()
    assert a5["is_correct"] is False
    assert a5["correct_option"]
    assert a5["explanation"]
    assert a5["target_topic_id"]

    q6 = client.post(f"/api/session/{session_id}/next").json()["question"]
    assert q6["adaptive_tier"] == 3
    assert q6["difficulty"] == 3


def test_gmat_day1_session_also_starts_at_foundation():
    start_resp = client.post(
        "/api/session/start",
        json={"pattern_ids": [5001], "mode": "quick", "target_count": 5},
    )
    assert start_resp.status_code == 200
    session_id = start_resp.json()["session_id"]
    q1 = client.post(f"/api/session/{session_id}/next").json()["question"]
    assert q1["difficulty"] == 1
    assert q1["difficulty_label"] == "Foundation"


def test_english_basics_vocab_crud_and_autofill_offline(tmp_path, monkeypatch):
    monkeypatch.setattr(web_app, "_VOCAB_VAULT_PATH", tmp_path / "vocab.json")
    monkeypatch.setattr(web_app, "_resolve_api_key", lambda: "")

    get_resp = client.get("/api/english-basics/vocab")
    assert get_resp.status_code == 200
    initial_words = get_resp.json()["words"]
    assert len(initial_words) >= 4

    # Verify 2-part vocabulary split ("foundation" vs "gmat") in starter list
    tracks = {w.get("track") for w in initial_words}
    assert "foundation" in tracks and "gmat" in tracks

    # Autofill known word from offline curated dictionary
    af_resp = client.post("/api/english-basics/vocab/autofill", json={"word": "ubiquitous"})
    assert af_resp.status_code == 200
    af = af_resp.json()
    assert af["word"].lower() == "ubiquitous"
    assert af["track"] == "gmat"
    assert af["simpleMeaning"]
    assert af["source"] == "curated-dictionary"

    # Load curated starter pack for foundation track
    pack_resp = client.post("/api/english-basics/vocab/pack", json={"track": "foundation", "count": 3})
    assert pack_resp.status_code == 200
    assert len(pack_resp.json()["added"]) >= 1
    assert all(w["track"] == "foundation" for w in pack_resp.json()["added"])

    # Save personal word
    save_resp = client.post(
        "/api/english-basics/vocab",
        json={
            "word": "ephemeral",
            "track": "gmat",
            "partOfSpeech": "adjective",
            "level": "GMAT Bridge",
            "category": "Tone & Attitude",
            "simpleMeaning": "Lasting for a very short time.",
            "memoryTip": "E-phemeral -> fades fast like an evening breeze.",
            "synonyms": ["short-lived", "fleeting"],
        },
    )
    assert save_resp.status_code == 200
    saved = save_resp.json()["item"]
    assert saved["word"] == "ephemeral"
    assert saved["track"] == "gmat"
    assert saved["source"] == "personal"

    # Patch mastered
    patch_resp = client.patch(f"/api/english-basics/vocab/{saved['id']}", json={"mastered": True})
    assert patch_resp.status_code == 200
    assert patch_resp.json()["item"]["mastered"] is True

    # Delete personal word
    del_resp = client.delete(f"/api/english-basics/vocab/{saved['id']}")
    assert del_resp.status_code == 200
    assert not any(w["id"] == saved["id"] for w in del_resp.json()["words"])


def test_english_basics_dynamic_question_contract(monkeypatch):
    monkeypatch.setattr(web_app, "_resolve_api_key", lambda: "")
    resp = client.post("/api/english-basics/questions/generate", json={"topicId": "e1-vowels", "count": 4, "avoidPrompts": []})
    assert resp.status_code == 200
    data = resp.json()
    assert data["source"] in ("groq-ai", "client-dynamic")
    js_text = Path("web/english_basics_questions.js").read_text(encoding="utf-8")
    assert "generateEnglishBasicsQuestions" in js_text
