"""Admin-only endpoints that are not about a single event."""

from fastapi import APIRouter

from app.dependencies import AdminUser, StatsServiceDep
from app.schemas import SalesStats

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/stats", response_model=SalesStats)
def sales_stats(service: StatsServiceDep, _: AdminUser):
    return service.sales()
