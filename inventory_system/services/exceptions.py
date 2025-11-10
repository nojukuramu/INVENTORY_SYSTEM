class ServiceError(Exception):
    """Base exception for service layer errors."""

    status_code = 400
    default_message = "Service error"

    def __init__(self, message: str | None = None) -> None:
        super().__init__(message or self.default_message)
        self.message = message or self.default_message


class ValidationError(ServiceError):
    status_code = 400
    default_message = "Invalid request payload"


class NotFoundError(ServiceError):
    status_code = 404
    default_message = "Requested resource was not found"


class ConflictError(ServiceError):
    status_code = 409
    default_message = "Resource already exists"
