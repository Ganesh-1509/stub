"""Domain errors raised by the service layer.

Services raise these instead of HTTP exceptions, so business logic does not
depend on the web framework. A single handler in main.py turns them into
JSON responses with the right status code.
"""


class AppError(Exception):
    status_code = 400

    def __init__(self, detail: str):
        super().__init__(detail)
        self.detail = detail


class ValidationFailed(AppError):
    status_code = 400


class AuthenticationFailed(AppError):
    status_code = 401


class PermissionDenied(AppError):
    status_code = 403


class NotFound(AppError):
    status_code = 404


class Conflict(AppError):
    status_code = 409
