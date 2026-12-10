"""FastAPI application factory."""

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.errors import AppError
from app.routers import admin, auth, bookings, events


def readable_validation_message(error: dict) -> str:
    """Turn Pydantic's error into one sentence, e.g. 'price: Input should be ...'."""
    location = [str(part) for part in error["loc"] if part not in ("body", "query", "path")]
    message = error["msg"].removeprefix("Value error, ")
    return f"{'.'.join(location)}: {message}" if location else message


def create_app() -> FastAPI:
    app = FastAPI(title="Event Ticket Booking API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=get_settings().cors_origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.exception_handler(AppError)
    def handle_app_error(_: Request, error: AppError) -> JSONResponse:
        return JSONResponse(status_code=error.status_code, content={"detail": error.detail})

    @app.exception_handler(RequestValidationError)
    def handle_validation_error(_: Request, error: RequestValidationError) -> JSONResponse:
        errors = error.errors()
        return JSONResponse(
            status_code=422,
            content={
                "detail": readable_validation_message(errors[0]),
                "errors": [
                    {"field": ".".join(map(str, e["loc"][1:])), "message": e["msg"]} for e in errors
                ],
            },
        )

    @app.get("/api/health", tags=["health"])
    def health() -> dict:
        return {"status": "ok"}

    app.include_router(auth.router)
    app.include_router(events.router)
    app.include_router(bookings.router)
    app.include_router(admin.router)
    return app


app = create_app()
