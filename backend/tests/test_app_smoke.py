"""Backend application smoke and security-schema tests.

The test database URL is only used to construct SQLAlchemy's engine. These
smoke tests do not connect to or modify any database.
"""

import os

os.environ.setdefault(
    "DATABASE_URL",
    "postgresql+psycopg://test:test@127.0.0.1:5432/salonpulse_test",
)
os.environ.setdefault("APP_AUTH_SECRET", "test-only-secret-for-smoke-tests")

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.main import app
from app import middleware
from app.common.schemas.auth import ChangePasswordRequest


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


def test_change_password_payload_accepts_only_password_fields():
    payload = ChangePasswordRequest.model_validate({
        "current_password": "current-password",
        "new_password": "a-new-password-that-is-long-enough",
    })

    assert payload.current_password == "current-password"
    assert payload.new_password == "a-new-password-that-is-long-enough"


def test_change_password_payload_rejects_client_supplied_account_identity():
    with pytest.raises(ValidationError):
        ChangePasswordRequest.model_validate({
            "user_id": 123,
            "current_password": "current-password",
            "new_password": "a-new-password-that-is-long-enough",
        })
