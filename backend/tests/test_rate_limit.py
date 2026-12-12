import asyncio

import app.middleware as middleware


def test_local_rate_limit_enforces_limit_and_clears_successful_login(monkeypatch):
    monkeypatch.setattr(middleware, "DATABASE_URL", "sqlite:///test.db")
    middleware._local_hits.clear()
    key = "salonpulse:rl:login:127.0.0.1"

    assert middleware._is_rate_limited_local(key, limit=2, window=60) is False
    assert middleware._is_rate_limited_local(key, limit=2, window=60) is False
    assert middleware._is_rate_limited_local(key, limit=2, window=60) is True

    middleware._clear_login_failures_local(key)
    assert middleware._is_rate_limited_local(key, limit=2, window=60) is False


def test_postgres_rate_limit_uses_hashed_key_and_atomic_upsert(monkeypatch):
    statements = []

    class Result:
        def scalar_one(self):
            return 3

    class FakeSession:
        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, traceback):
            return False

        def execute(self, statement, params=None):
            statements.append((str(statement), params))
            return Result()

        def commit(self):
            pass

    monkeypatch.setattr(middleware, "SessionLocal", FakeSession)
    monkeypatch.setattr(middleware, "_last_db_cleanup", 0)
    assert middleware._is_rate_limited_postgres(
        "salonpulse:rl:login:192.0.2.10", limit=2, window=900
    ) is True

    upsert_sql, params = statements[-1]
    assert "ON CONFLICT (key_hash) DO UPDATE" in upsert_sql
    assert "RETURNING hit_count" in upsert_sql
    assert params["key_hash"] == middleware._key_digest(
        "salonpulse:rl:login:192.0.2.10"
    )
    assert "192.0.2.10" not in params["key_hash"]


def test_postgres_rate_limit_fails_closed_when_database_is_unavailable(monkeypatch):
    monkeypatch.setattr(middleware, "DATABASE_URL", "postgresql+psycopg://db")
    monkeypatch.setattr(
        middleware,
        "_is_rate_limited_postgres",
        lambda *_args: (_ for _ in ()).throw(RuntimeError("database unavailable")),
    )

    assert asyncio.run(
        middleware._is_rate_limited("salonpulse:rl:login:127.0.0.1", 5, 900)
    ) is True
