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
    assert 'numbers_app.js?v=5' in response.text
    assert 'app.js?v=50' in response.text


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
