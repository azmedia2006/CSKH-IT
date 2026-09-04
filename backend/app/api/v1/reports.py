from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.api.deps import get_db, get_current_user
from app.models.ticket import Ticket
from app.models.user import User
from typing import Dict, Any

router = APIRouter()

@router.get("/kpi")
async def get_kpi(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Dict[str, Any]:
    base_query = select(Ticket)
    if current_user.role and current_user.role.role_name == "REQUESTER":
        base_query = base_query.where(Ticket.requester_id == current_user.id)

    # Total tickets
    total_q = select(func.count(Ticket.id))
    if current_user.role and current_user.role.role_name == "REQUESTER":
        total_q = total_q.where(Ticket.requester_id == current_user.id)
    total_result = await db.execute(total_q)
    total_tickets = total_result.scalar_one()

    # Open tickets
    open_q = select(func.count(Ticket.id)).where(Ticket.status.in_(["NEW", "OPEN", "PENDING", "PROCESSING"]))
    if current_user.role and current_user.role.role_name == "REQUESTER":
        open_q = open_q.where(Ticket.requester_id == current_user.id)
    open_result = await db.execute(open_q)
    open_tickets = open_result.scalar_one()

    # Closed tickets
    closed_q = select(func.count(Ticket.id)).where(Ticket.status.in_(["RESOLVED", "CLOSED"]))
    if current_user.role and current_user.role.role_name == "REQUESTER":
        closed_q = closed_q.where(Ticket.requester_id == current_user.id)
    closed_result = await db.execute(closed_q)
    closed_tickets = closed_result.scalar_one()

    # AI Handled (where confidence > 0.4)
    ai_q = select(func.count(Ticket.id)).where(Ticket.ai_confidence_score > 0.4)
    if current_user.role and current_user.role.role_name == "REQUESTER":
        ai_q = ai_q.where(Ticket.requester_id == current_user.id)
    ai_result = await db.execute(ai_q)
    ai_handled = ai_result.scalar_one()
    
    # SLA Breached (escalated)
    breached_q = select(func.count(Ticket.id)).where(Ticket.is_escalated == True)
    if current_user.role and current_user.role.role_name == "REQUESTER":
        breached_q = breached_q.where(Ticket.requester_id == current_user.id)
    breached_result = await db.execute(breached_q)
    sla_breached = breached_result.scalar_one()

    return {
        "total_tickets": total_tickets,
        "open_tickets": open_tickets,
        "closed_tickets": closed_tickets,
        "ai_handled": ai_handled,
        "sla_breached": sla_breached
    }

@router.get("/chart-data")
async def get_chart_data(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Dict[str, Any]:
    status_q = select(Ticket.status, func.count(Ticket.id))
    priority_q = select(Ticket.priority, func.count(Ticket.id))

    if current_user.role and current_user.role.role_name == "REQUESTER":
        status_q = status_q.where(Ticket.requester_id == current_user.id)
        priority_q = priority_q.where(Ticket.requester_id == current_user.id)

    # Status distribution
    status_result = await db.execute(status_q.group_by(Ticket.status))
    status_distribution = [{"name": row[0], "value": row[1]} for row in status_result.fetchall()]

    # Priority distribution
    priority_result = await db.execute(priority_q.group_by(Ticket.priority))
    priority_distribution = [{"name": row[0], "value": row[1]} for row in priority_result.fetchall()]

    return {
        "status_distribution": status_distribution,
        "priority_distribution": priority_distribution
    }
