"""Application configuration loaded from backend/.env for local development."""

import os
from pathlib import Path

from dotenv import load_dotenv

# config.py is in backend/app; parents[1] resolves to the backend directory.
BACKEND_DIR = Path(__file__).resolve().parents[1]
FRONTEND_DIR = BACKEND_DIR.parent / "frontend"

# Load the backend-local .env without depending on the process working directory.
load_dotenv(BACKEND_DIR / ".env")

_required_variables = ("DATABASE_URL", "APP_AUTH_SECRET")
_missing_variables = [
    name for name in _required_variables if not os.getenv(name)
]

if _missing_variables:
    missing = ", ".join(_missing_variables)
    raise RuntimeError(
        f"Missing required environment variable(s): {missing}. "
        "Create backend/.env using backend/.env.example."
    )

DATABASE_URL = os.environ["DATABASE_URL"]
AUTH_SECRET = os.environ["APP_AUTH_SECRET"]

TOKEN_TTL_SECONDS = int(os.getenv("TOKEN_TTL_SECONDS", "28800"))
PBKDF2_ITERATIONS = int(os.getenv("PBKDF2_ITERATIONS", "420000"))
