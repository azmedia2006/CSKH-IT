from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, get_current_user
from app.schemas.dashboard import DashboardStats
from app.models.user import User
from app.services import ticket_service

router = APIRouter()

@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_statistics(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    requester_id = current_user.id if current_user.role and current_user.role.role_name == "REQUESTER" else None
    return await ticket_service.get_dashboard_stats(db, requester_id=requester_id)
