import asyncio
import secrets

import httpx
import pytest

from app.main import app
from app.services.summarizer import InsufficientContent, summarize


@pytest.fixture
def token(monkeypatch):
    value = secrets.token_urlsafe(32)
    monkeypatch.setenv("AI_SERVICE_TOKEN", value)
    return value


def post(payload, token=None):
    async def send():
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://test"
        ) as client:
            headers = {"Authorization": f"Bearer {token}"} if token else {}
            return await client.post("/api/v1/summarize", json=payload, headers=headers)

    return asyncio.run(send())


def test_two_page_complaint(token):
    incident = "On Monday a group threatened me outside the laboratory."
    impact = "As a result I missed my practical exam."
    request = "Please arrange a safe place for my next exam."
    background = [
        f"On day {day} I visited the main building to find the desk responsible for timetables and exam schedules."
        for day in range(1, 34)
    ]
    text = " ".join([*background[:10], incident, *background[10:], impact, request])
    assert 3000 < len(text) < 5000
    response = post({"subject": "Laboratory safety", "description": text}, token)
    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"
    assert response.json() == {
        "bullets": [incident, impact, request],
        "method": "extractive",
        "requires_review": True,
    }


def test_no_repeated_or_fabricated_claims():
    original = [
        "Dr. Example did not provide a timetable.",
        "I could not attend the rescheduled class.",
        "I request a new class date.",
    ]
    assert summarize("\n".join([*original, *original])) == original
    with pytest.raises(InsufficientContent):
        summarize(original[0] + (" " + original[0]) * 40)


def test_unpunctuated_narrative():
    text = " ".join(f"on day {i} the library door stayed locked" for i in range(70))
    bullets = summarize(text)
    assert len(set(bullets)) == 3
    assert all(len(line) <= 240 and line.strip("…") in text for line in bullets)


def test_missing_configuration_fails_closed(monkeypatch):
    monkeypatch.delenv("AI_SERVICE_TOKEN", raising=False)
    assert post({"description": "Sample"}).status_code == 503


def test_reject_invalid_credentials(token):
    for supplied in (None, token + "x"):
        response = post({"description": "Sensitive sample"}, supplied)
        assert response.status_code == 401
        assert "Sensitive" not in response.text


@pytest.mark.parametrize(
    "payload",
    [
        {"description": "   "},
        {"description": "Sensitive sample only."},
        {"description": "Sensitive" * 2500},
        {"description": "Sensitive sample", "email": "sample@example.test"},
        {"description": "Sensitive sample", "subject": "x" * 256},
        {"description": ["Sensitive"]},
    ],
)
def test_invalid_input_never_echoed(payload, token, caplog):
    response = post(payload, token)
    assert response.status_code == 422
    assert "Sensitive" not in response.text + caplog.text
    assert token not in response.text + caplog.text


def test_keep_incident_when_request_repeats_the_topic():
    issue = "The roof of our lecture hall is leaking."
    impact = "I could not attend practicals."
    request = "Please repair the roof before the next lecture."
    background = "We reported this to the office last week. " * 45
    text = f"{issue} {background} {impact} {request}"
    assert summarize(text) == [issue, impact, request]
