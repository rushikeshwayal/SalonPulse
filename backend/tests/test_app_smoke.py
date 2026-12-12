"""Backend application smoke tests.

The test database URL is only used to construct SQLAlchemy's engine. These
smoke tests do not connect to or modify any database.
"""

import os

os.environ.setdefault(
    "DATABASE_URL",
    "postgresql+psycopg://test:test@127.0.0.1:5432/salonpulse_test",
)
os.environ.setdefault("APP_AUTH_SECRET", "test-only-secret-for-smoke-tests")

from fastapi.testclient import TestClient

from app.main import app
from app import middleware


client = TestClient(app)


def test_health_endpoint_is_public():
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_legacy_frontend_is_served():
    response = client.get("/")

    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]


def test_static_frontend_assets_are_served():
    response = client.get("/static/index.html")

    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]


def test_openapi_contains_bearer_authentication():
    response = client.get("/openapi.json")

    assert response.status_code == 200
    schema = response.json()
    assert "BearerAuth" in schema["components"]["securitySchemes"]
    assert "/api/auth/login" in schema["paths"]


def test_options_preflight_does_not_use_database_rate_limiter(monkeypatch):
    async def fail_if_called(*args, **kwargs):
        raise AssertionError("OPTIONS requests must bypass the database rate limiter")

    monkeypatch.setattr(middleware, "_is_rate_limited", fail_if_called)
    response = client.options("/api/health")

    assert response.status_code != 429
