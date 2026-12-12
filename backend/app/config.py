"""Environment-based configuration for the Supabase-backed application."""

from __future__ import annotations

import os
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent
BACKEND_DIR = APP_DIR.parent
REPOSITORY_DIR = BACKEND_DIR.parent

_FRONTEND_CANDIDATES = (
    REPOSITORY_DIR / "frontend",
    Path.cwd() / "frontend",
    BACKEND_DIR / "frontend",
)
FRONTEND_DIR = next(
    (candidate for candidate in _FRONTEND_CANDIDATES if (candidate / "index.html").is_file()),
    _FRONTEND_CANDIDATES[0],
)


def resolve_database_url() -> str:
    """Require the Supabase PostgreSQL connection string in every environment."""
    configured = os.getenv("DATABASE_URL", "").strip()
    if not configured:
        raise RuntimeError(
            "DATABASE_URL is required. Configure the Supabase PostgreSQL connection string."
        )
    if configured.startswith("postgres://"):
        configured = configured.replace("postgres://", "postgresql+psycopg://", 1)
    elif configured.startswith("postgresql://"):
        configured = configured.replace("postgresql://", "postgresql+psycopg://", 1)
    if not configured.startswith("postgresql+psycopg://"):
        raise RuntimeError("DATABASE_URL must use Supabase PostgreSQL (postgresql://).")
    if "sslmode=" not in configured:
        configured += ("&" if "?" in configured else "?") + "sslmode=require"
    return configured


DATABASE_URL = resolve_database_url()

AUTH_SECRET = os.getenv("APP_AUTH_SECRET", "").strip()
if not AUTH_SECRET:
    raise RuntimeError("APP_AUTH_SECRET is required in every environment.")

TOKEN_TTL_SECONDS = int(os.getenv("TOKEN_TTL_SECONDS", str(8 * 60 * 60)))
PBKDF2_ITERATIONS = int(os.getenv("PBKDF2_ITERATIONS", "420000"))
