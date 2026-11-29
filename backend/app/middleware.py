"""Authentication and rate limiting middleware.

Login and API throttles use Redis in production (shared across serverless
instances). Local development uses a bounded in-process fallback only.
"""

from __future__ import annotations

import hashlib
import time
from collections import defaultdict, deque

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from .config import RATE_LIMIT_REDIS_URL
from .database import SessionLocal
from .models import Barber, Branch, OrganizationMembership, StaffUser
from .security import actor_view, verify_access_token

_LOGIN_LIMIT = 5
_LOGIN_WINDOW_SECONDS = 15 * 60
_API_LIMIT = 120
_API_WINDOW_SECONDS = 60
_local_hits: dict[str, deque[float]] = defaultdict(deque)
_redis = None


async def _is_rate_limited(key: str, limit: int, window: int) -> bool:
    """Return true when the shared or local sliding window is exhausted."""
    global _redis
    if RATE_LIMIT_REDIS_URL:
        try:
            if _redis is None:
                from redis.asyncio import Redis
                _redis = Redis.from_url(RATE_LIMIT_REDIS_URL, decode_responses=True)
            count = await _redis.incr(key)
            if count == 1:
                await _redis.expire(key, window)
            return count > limit
        except Exception:
            # Fail closed: a production request must not bypass throttling if
            # its shared limiter is unavailable.
            return True

    now = time.monotonic()
    hits = _local_hits[key]
    while hits and hits[0] <= now - window:
        hits.popleft()
    if len(hits) >= limit:
        return True
    hits.append(now)

    # Keep the local fallback bounded during long-running development sessions.
    if len(_local_hits) > 10_000:
        expired_before = now - max(_LOGIN_WINDOW_SECONDS, _API_WINDOW_SECONDS)
        for old_key in list(_local_hits):
            queue = _local_hits[old_key]
            while queue and queue[0] <= expired_before:
                queue.popleft()
            if not queue:
                _local_hits.pop(old_key, None)
    return False


async def _clear_login_failures(key: str) -> None:
    if RATE_LIMIT_REDIS_URL:
        try:
            if _redis is not None:
                await _redis.delete(key)
        except Exception:
            # A failed cleanup must not weaken the existing throttle.
            pass
    else:
        _local_hits.pop(key, None)


def install_auth_middleware(app: FastAPI) -> None:
    @app.middleware("http")
    async def require_login(request: Request, call_next):
        path = request.url.path
        public_paths = {
            "/", "/api/health", "/api/auth/login", "/docs",
            "/docs/oauth2-redirect", "/redoc", "/openapi.json",
        }

        client_ip = request.client.host if request.client else "unknown"
        login_key = f"salonpulse:rl:login:{client_ip}"
        if path == "/api/auth/login":
            if await _is_rate_limited(login_key, _LOGIN_LIMIT, _LOGIN_WINDOW_SECONDS):
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many sign-in attempts. Try again in 15 minutes."},
                    headers={"Retry-After": str(_LOGIN_WINDOW_SECONDS)},
                )
        elif path.startswith("/api/") and path != "/api/health":
            else:
                authorization = request.headers.get("authorization", "")
                token = authorization[7:].strip() if authorization.lower().startswith("bearer ") else ""
                identity = hashlib.sha256(token.encode()).hexdigest() if token else client_ip
                key = f"salonpulse:rl:api:{identity}"
                if await _is_rate_limited(key, _API_LIMIT, _API_WINDOW_SECONDS):
                    return JSONResponse(
                        status_code=429,
                        content={"detail": "API rate limit exceeded. Please retry shortly."},
                        headers={"Retry-After": str(_API_WINDOW_SECONDS)},
                    )

        if path in public_paths or path.startswith("/static/") or request.method == "OPTIONS":
            response = await call_next(request)
            if path == "/api/auth/login" and response.status_code == 200:
                await _clear_login_failures(login_key)
            return response

        if not path.startswith("/api/"):
            return await call_next(request)

        auth_header = request.headers.get("authorization", "")
        token = auth_header[7:].strip() if auth_header.lower().startswith("bearer ") else ""
        claims = verify_access_token(token) if token else None
        if not claims:
            return JSONResponse(
                status_code=401,
                content={"detail": "Please sign in to continue."},
                headers={"WWW-Authenticate": "Bearer"},
            )

        try:
            user_id = int(claims.get("sub", "0"))
        except (ValueError, TypeError):
            user_id = 0

        with SessionLocal() as db:
            user = db.get(StaffUser, user_id)
            if not user or not user.is_active:
                return JSONResponse(status_code=401, content={"detail": "This account is not active."})
            if user.must_change_password and path not in {"/api/auth/me", "/api/auth/change-password"}:
                return JSONResponse(status_code=403, content={
                    "detail": "PASSWORD_CHANGE_REQUIRED: Update your temporary password first."
                })
            actor = actor_view(user)
            if user.role == "owner":
                memberships = db.query(OrganizationMembership).filter(
                    OrganizationMembership.staff_user_id == user.id,
                    OrganizationMembership.is_active.is_(True),
                ).order_by(OrganizationMembership.organization_id).all()
                requested_org = request.headers.get("x-organization-id")
                if requested_org:
                    try:
                        requested_org_id = int(requested_org)
                    except ValueError:
                        return JSONResponse(status_code=400, content={"detail": "Invalid X-Organization-Id header."})
                    membership = next((m for m in memberships if m.organization_id == requested_org_id), None)
                else:
                    membership = memberships[0] if len(memberships) == 1 else None
                if not membership:
                    status = 400 if len(memberships) > 1 else 403
                    detail = (
                        "Select an organization using X-Organization-Id."
                        if memberships else "No active organization membership is assigned to this owner."
                    )
                    return JSONResponse(status_code=status, content={"detail": detail})
                actor["organization_id"] = membership.organization_id
                actor["organization_role"] = membership.role
            elif user.role == "barber" and user.barber_id:
                barber = db.get(Barber, user.barber_id)
                branch = db.get(Branch, barber.branch_id) if barber else None
                if not branch:
                    return JSONResponse(status_code=403, content={
                        "detail": "This barber is not assigned to an active branch."
                    })
                actor["organization_id"] = branch.organization_id
                actor["branch_id"] = branch.id
            request.state.user = actor

        return await call_next(request)
