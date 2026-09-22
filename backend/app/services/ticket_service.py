import uuid
from datetime import datetime, timezone, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, or_
from app.models.ticket import Ticket
from app.models.sla_policy import SLAPolicy
from app.core.exceptions import NotFoundException

async def generate_ticket_code(db: AsyncSession) -> str:
    # A simple ticket code generator e.g. TKT-20230815-XXXX
    date_str = datetime.utcnow().strftime("%Y%m%d")
    unique_id = str(uuid.uuid4())[:4].upper()
    return f"TKT-{date_str}-{unique_id}"

async def create_ticket(db: AsyncSession, ticket_data: dict, requester_id: str) -> Ticket:
    from app.ai.triage import ai_triage_ticket
    from app.models.category import Category
    from app.models.ai_log import AILog
    from app.ai.pii_masker import PIIMasker
    
    # 1. Run AI Triage
    ai_result = await ai_triage_ticket(ticket_data.get("description", ""))
    
    # Check if confidence is >= 0.4
    if ai_result.confidence_score >= 0.4:
        suggested_priority = ai_result.priority
        category_code = ai_result.category_code
    else:
        # Fallback if AI confidence is low
        suggested_priority = "P3"
        category_code = "UNCATEGORIZED"
        
    # Get Category ID from DB
    cat_query = await db.execute(select(Category).where(Category.code == category_code))
    category = cat_query.scalars().first()
    category_id = category.id if category else None
    
    # Map priority (e.g. P1 -> CRITICAL_P1)
    priority_map = {
        "P1": "CRITICAL_P1",
        "P2": "HIGH_P2",
        "P3": "MEDIUM_P3",
        "P4": "LOW_P4"
    }
    db_priority = priority_map.get(suggested_priority, "MEDIUM_P3")
    
    # Calculate SLA based on mapped priority
    sla_query = await db.execute(select(SLAPolicy).where(SLAPolicy.priority_level == db_priority))
    sla_policy = sla_query.scalars().first()
    
    now = datetime.utcnow()
    first_response_due = None
    resolution_due = None
    
    if sla_policy:
        first_response_due = now + timedelta(minutes=sla_policy.response_time_minutes)
        resolution_due = now + timedelta(minutes=sla_policy.resolve_time_minutes)
        
    ticket_code = await generate_ticket_code(db)
    
    # Auto-assign agent based on least-workload load balancing
    from app.models.user import User
    from app.models.role import Role
    from sqlalchemy.orm import selectinload
    
    auto_assigned_agent_id = None
    try:
        # Determine target role based on ticket priority:
        # P1 (Critical) -> ADMIN (hoặc TEAM_LEAD nếu không có Admin khả dụng)
        # P2 (High) -> TEAM_LEAD (hoặc ADMIN / SUPPORT_AGENT dự phòng)
        # P3, P4 (Medium, Low) -> SUPPORT_AGENT (hoặc TEAM_LEAD dự phòng)
        if suggested_priority == "P1":
            target_roles = ["ADMIN", "TEAM_LEAD"]
        elif suggested_priority == "P2":
            target_roles = ["TEAM_LEAD", "ADMIN", "SUPPORT_AGENT"]
        else:
            target_roles = ["SUPPORT_AGENT", "TEAM_LEAD"]

        staff_query = await db.execute(
            select(User)
            .join(Role, User.role_id == Role.id)
            .options(selectinload(User.role))
            .where(Role.role_name.in_(target_roles), User.is_active == True)
        )
        staff_members = staff_query.scalars().all()
        
        # Nếu nhóm vai trò mục tiêu không tìm thấy ai, mở rộng toàn bộ nhân sự kỹ thuật
        if not staff_members:
            staff_query = await db.execute(
                select(User)
                .join(Role, User.role_id == Role.id)
                .options(selectinload(User.role))
                .where(Role.role_name.in_(["SUPPORT_AGENT", "TEAM_LEAD", "ADMIN"]), User.is_active == True)
            )
            staff_members = staff_query.scalars().all()

        if staff_members:
            staff_workload = []
            for s in staff_members:
                cnt_q = await db.execute(
                    select(func.count(Ticket.id))
                    .where(Ticket.assigned_agent_id == s.id, Ticket.status.in_(["NEW", "PROCESSING", "WAITING_CUSTOMER"]))
                )
                active_count = cnt_q.scalar() or 0
                
                # Thứ tự ưu tiên theo target_roles đã định nghĩa cho từng mức độ
                role_priority = target_roles.index(s.role.role_name) if s.role.role_name in target_roles else 99
                staff_workload.append((role_priority, active_count, s.id))
            
            # Sắp xếp theo: ưu tiên đúng vai trò trước, sau đó người có ít việc nhất (load balancing)
            staff_workload.sort(key=lambda x: (x[0], x[1]))
            auto_assigned_agent_id = staff_workload[0][2]
    except Exception as e:
        logger_err = None # fallback to unassigned if error occurs

    new_ticket = Ticket(
        ticket_code=ticket_code,
        requester_id=requester_id,
        assigned_agent_id=auto_assigned_agent_id,
        first_response_due_at=first_response_due,
        resolution_due_at=resolution_due,
        ai_suggested_priority=suggested_priority,
        ai_confidence_score=ai_result.confidence_score,
        priority=suggested_priority,
        category_id=category_id,
        title=ticket_data.get("title", ""),
        description=ticket_data.get("description", ""),
    )
    db.add(new_ticket)
    await db.flush() # Flush to get ticket.id
    
    # Log AI action
    has_pii = PIIMasker.mask_text(ticket_data.get("description", "")) != ticket_data.get("description", "")
    ai_log = AILog(
        ticket_id=new_ticket.id,
        task_type="TRIAGE",
        model_name="gemini-2.5-flash",
        pii_detected=has_pii,
        agent_action="AUTO_TRIAGE"
    )
    db.add(ai_log)
    
    await db.commit()
    return await get_ticket_by_id(db, new_ticket.id)

async def get_tickets(db: AsyncSession, skip: int = 0, limit: int = 100):
    from sqlalchemy.orm import selectinload
    result = await db.execute(select(Ticket).options(selectinload(Ticket.category), selectinload(Ticket.requester), selectinload(Ticket.assigned_agent)).order_by(Ticket.created_at.desc()).offset(skip).limit(limit))
    return result.scalars().all()

async def get_ticket_by_id(db: AsyncSession, ticket_id: str):
    from sqlalchemy.orm import selectinload
    result = await db.execute(
        select(Ticket)
        .options(selectinload(Ticket.category), selectinload(Ticket.requester), selectinload(Ticket.assigned_agent))
        .where(Ticket.id == ticket_id)
    )
    ticket = result.scalars().first()
    if not ticket:
        raise NotFoundException("Ticket not found")
    
    t_dict = {c.name: getattr(ticket, c.name) for c in ticket.__table__.columns}
    t_dict["category_name"] = ticket.category.name if ticket.category else None
    t_dict["requester_name"] = ticket.requester.full_name if ticket.requester else None
    t_dict["assigned_agent_name"] = ticket.assigned_agent.full_name if ticket.assigned_agent else None
    return t_dict

async def get_dashboard_stats(db: AsyncSession, requester_id: str | None = None) -> dict:
    now = datetime.utcnow()
    
    q_new = select(func.count(Ticket.id)).where(Ticket.status == "NEW")
    q_proc = select(func.count(Ticket.id)).where(Ticket.status == "PROCESSING")
    q_warn = (
        select(func.count(Ticket.id))
        .where(Ticket.status.notin_(["RESOLVED", "CLOSED"]))
        .where(Ticket.resolution_due_at > now)
        .where(Ticket.resolution_due_at <= now + timedelta(hours=2))
    )
    q_over = (
        select(func.count(Ticket.id))
        .where(Ticket.status.notin_(["RESOLVED", "CLOSED"]))
        .where(Ticket.resolution_due_at < now)
    )
    
    if requester_id:
        q_new = q_new.where(Ticket.requester_id == requester_id)
        q_proc = q_proc.where(Ticket.requester_id == requester_id)
        q_warn = q_warn.where(Ticket.requester_id == requester_id)
        q_over = q_over.where(Ticket.requester_id == requester_id)
        
    new_count = await db.scalar(q_new)
    processing_count = await db.scalar(q_proc)
    warning_count = await db.scalar(q_warn)
    overdue_count = await db.scalar(q_over)
    
    return {
        "new_tickets": new_count or 0,
        "processing_tickets": processing_count or 0,
        "sla_warning_tickets": warning_count or 0,
        "sla_overdue_tickets": overdue_count or 0
    }
