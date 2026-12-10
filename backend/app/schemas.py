"""Request and response shapes (validated by Pydantic)."""

from datetime import date, datetime
from decimal import Decimal
from typing import Annotated

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    PlainSerializer,
    StringConstraints,
)

from app.models import Category


def _text(max_length: int, min_length: int = 1):
    """A string that is trimmed, then length-checked (so "   " counts as empty)."""
    return Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=min_length, max_length=max_length)
    ]


# Prices are stored as exact decimals but sent to the frontend as plain JSON numbers.
Money = Annotated[Decimal, PlainSerializer(float, return_type=float)]
PriceInput = Annotated[Decimal, Field(ge=0, max_digits=10, decimal_places=2)]
EventCode = Annotated[
    str, StringConstraints(strip_whitespace=True, to_upper=True, min_length=1, max_length=30)
]


# --- Auth ----------------------------------------------------------------------


class RegisterRequest(BaseModel):
    name: _text(100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)  # bcrypt uses at most 72 bytes


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# --- Events --------------------------------------------------------------------


class EventCreate(BaseModel):
    code: EventCode
    name: _text(150)
    description: _text(2000, min_length=0) = ""
    venue: _text(150)
    category: Category
    starts_at: AwareDatetime
    price: PriceInput
    seats: int = Field(ge=0)
    image_url: _text(500, min_length=0) | None = None


class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    description: str
    venue: str
    category: str
    starts_at: datetime
    price: Money
    seats_available: int
    capacity: int
    image_url: str | None
    has_started: bool
    is_bookable: bool


class EventSearch(BaseModel):
    """Query-string filters for GET /api/events/search. Every filter is optional."""

    q: str | None = Field(default=None, description="Matches name, venue or category")
    name: str | None = None
    venue: str | None = None
    category: Category | None = None
    date_from: date | None = None
    date_to: date | None = None
    min_price: Decimal | None = Field(default=None, ge=0)
    max_price: Decimal | None = Field(default=None, ge=0)


class EventUpdate(BaseModel):
    """Partial update: only the fields sent are changed. Seats change via add-seats."""

    # Defaults of None mean "not sent"; an explicit null is still rejected by the types.
    code: EventCode = None
    name: _text(150) = None
    description: _text(2000, min_length=0) = None
    venue: _text(150) = None
    category: Category = None
    starts_at: AwareDatetime = None
    price: PriceInput = None
    image_url: _text(500, min_length=0) | None = None


class AddSeatsRequest(BaseModel):
    seats: int = Field(ge=1, strict=True)


# --- Bookings ------------------------------------------------------------------


class BookingRequest(BaseModel):
    # strict: 2.5, "2" and null are rejected rather than silently converted.
    tickets: int = Field(ge=1, strict=True)


class BookingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tickets: int
    unit_price: Money
    total_price: Money
    status: str
    booked_at: datetime
    cancelled_at: datetime | None
    can_cancel: bool
    event: EventResponse


# --- Admin stats -----------------------------------------------------------------


class EventSales(BaseModel):
    id: int
    code: str
    name: str
    category: str
    tickets_sold: int
    revenue: Money
    capacity: int
    seats_available: int


class SalesTotals(BaseModel):
    events: int
    bookings: int
    tickets_sold: int
    revenue: Money


class SalesStats(BaseModel):
    totals: SalesTotals
    events: list[EventSales]
