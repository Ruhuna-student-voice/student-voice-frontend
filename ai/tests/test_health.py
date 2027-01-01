import asyncio

import httpx

from app.main import app


def test_health():
    asyncio.run(check_health())


async def check_health():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/health")
        assert response.status_code == 200
        assert response.json() == {"status": "ok"}


def test_api_contract():
    assert set(app.openapi()["paths"]) == {"/health", "/api/v1/summarize"}
