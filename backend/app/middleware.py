"""Authentication middleware for protected API routes.

The interactive API documentation is public so developers can load Swagger UI
and inspect the OpenAPI schema. Actual /api/* routes remain protected by the
bearer-token authentication below.
"""

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from .database import SessionLocal
from .models import Barber, Branch, OrganizationMembership, StaffUser
from .security import actor_view, verify_access_token


def install_auth_middleware(app: FastAPI) -> None:
    @app.middleware("http")
    async def require_login(request: Request, call_next):
        path = request.url.path

        # Public application and documentation endpoints. Swagger UI fetches
        # /openapi.json and may use /docs/oauth2-redirect during authorization.
        public_paths = {
            "/",
            "/api/health",
            "/api/auth/login",
            "/docs",
            "/docs/oauth2-redirect",
            "/redoc",
            "/openapi.json",
        }
        if (
            path in public_paths
            or path.startswith("/static/")
            or request.method == "OPTIONS"
        ):
            return await call_next(request)

        # All API routes other than the explicitly public endpoints above
        # continue through bearer-token authentication.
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
                return JSONResponse(
                    status_code=401,
                    content={"detail": "This account is not active."},
                )
            if user.must_change_password and path not in {
                "/api/auth/me",
                "/api/auth/change-password",
            }:
                return JSONResponse(
                    status_code=403,
                    content={
                        "detail": (
                            "PASSWORD_CHANGE_REQUIRED: Update your temporary "
                            "password first."
                        )
                    },
                )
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
                    detail = "Select an organization using X-Organization-Id." if memberships else "No active organization membership is assigned to this owner."
                    return JSONResponse(status_code=status, content={"detail": detail})
                actor["organization_id"] = membership.organization_id
                actor["organization_role"] = membership.role
            elif user.role == "barber" and user.barber_id:
                barber = db.get(Barber, user.barber_id)
                branch = db.get(Branch, barber.branch_id) if barber else None
                if not branch:
                    return JSONResponse(status_code=403, content={"detail": "This barber is not assigned to an active branch."})
                actor["organization_id"] = branch.organization_id
                actor["branch_id"] = branch.id
            request.state.user = actor

        return await call_next(request)
