"""SalonPulse FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from .api.openapi import configure_openapi
from .api.router import register_routers
from .config import FRONTEND_DIR
from .middleware import install_auth_middleware

app = FastAPI(
    title="SalonPulse API",
    version="0.2.0",
    description="Salon operations API for owners and barbers.",
)

app.mount(
    "/static",
    StaticFiles(directory=FRONTEND_DIR),
    name="static",
)

install_auth_middleware(app)
register_routers(app)
configure_openapi(app)
