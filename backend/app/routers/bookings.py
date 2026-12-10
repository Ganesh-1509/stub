"""HTTP endpoints for the logged-in user's bookings."""

from fastapi import APIRouter

from app.dependencies import BookingServiceDep, CurrentUser
from app.schemas import BookingResponse

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


@router.get("/me", response_model=list[BookingResponse])
def my_bookings(service: BookingServiceDep, user: CurrentUser):
    return service.list_for_user(user)


@router.post("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(booking_id: int, service: BookingServiceDep, user: CurrentUser):
    return service.cancel(user, booking_id)


@router.post("/{booking_id}/restore", response_model=BookingResponse)
def restore_booking(booking_id: int, service: BookingServiceDep, user: CurrentUser):
    return service.restore(user, booking_id)
