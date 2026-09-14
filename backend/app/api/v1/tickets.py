from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional

from app.api.deps import get_db, get_current_user
from app.schemas.ticket import TicketCreate, TicketResponse, TicketUpdate
from app.models.user import User
from app.models.ticket import Ticket
from app.services import ticket_service
import shutil
import os
import uuid

router = APIRouter()

@router.post("/", response_model=TicketResponse)
async def create_ticket(
    ticket_in: TicketCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await ticket_service.create_ticket(db, ticket_in.model_dump(), current_user.id)

@router.get("/", response_model=List[TicketResponse])
async def list_tickets(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    category_id: Optional[str] = None,
    priority: Optional[str] = None,
    assigned_agent_id: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from sqlalchemy.future import select
    from sqlalchemy.orm import selectinload
    
    query = select(Ticket).options(
        selectinload(Ticket.category),
        selectinload(Ticket.requester),
        selectinload(Ticket.assigned_agent)
    )
    
    # Phân quyền: Người dùng (REQUESTER) chỉ xem được Ticket do chính mình tạo
    if current_user.role and current_user.role.role_name == "REQUESTER":
        query = query.where(Ticket.requester_id == current_user.id)
    
    if status:
        query = query.where(Ticket.status == status)
    if category_id:
        query = query.where(Ticket.category_id == category_id)
    if priority:
        query = query.where(Ticket.priority == priority)
    if assigned_agent_id:
        query = query.where(Ticket.assigned_agent_id == assigned_agent_id)
        
    query = query.order_by(Ticket.created_at.desc()).offset(skip).limit(limit)
    result = await db.execute(query)
    tickets = result.scalars().all()

    response = []
    for t in tickets:
        response.append({
            "id": t.id,
            "ticket_code": t.ticket_code,
            "title": t.title,
            "description": t.description,
            "category_id": t.category_id,
            "category_name": t.category.name if t.category else None,
            "requester_id": t.requester_id,
            "requester_name": t.requester.full_name if t.requester else None,
            "assigned_agent_id": t.assigned_agent_id,
            "assigned_agent_name": t.assigned_agent.full_name if t.assigned_agent else None,
            "priority": t.priority,
            "is_escalated": t.is_escalated,
            "ai_suggested_priority": t.ai_suggested_priority,
            "ai_confidence_score": t.ai_confidence_score,
            "status": t.status,
            "first_response_due_at": t.first_response_due_at,
            "first_responded_at": t.first_responded_at,
            "resolution_due_at": t.resolution_due_at,
            "resolved_at": t.resolved_at,
            "closed_at": t.closed_at,
            "ai_summary": t.ai_summary,
            "created_at": t.created_at,
            "updated_at": t.updated_at
        })
    return response

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/{ticket_id}/attachments")
async def upload_attachment(
    ticket_id: str,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from app.models.attachment import Attachment
    
    ticket = await ticket_service.get_ticket_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
        
    file_ext = os.path.splitext(file.filename)[1]
    safe_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    attachment = Attachment(
        ticket_id=ticket.id,
        uploader_id=current_user.id,
        file_name=file.filename,
        file_path=file_path,
        file_type=file.content_type,
        file_size=os.path.getsize(file_path)
    )
    db.add(attachment)
    await db.commit()
    await db.refresh(attachment)
    return {"id": attachment.id, "file_name": attachment.file_name}

@router.get("/public-recent")
async def get_public_recent_tickets(
    db: AsyncSession = Depends(get_db)
):
    """Cung cấp danh sách ticket gần đây công khai cho trang giới thiệu (ẩn thông tin cá nhân)"""
    from sqlalchemy.future import select
    from sqlalchemy.orm import selectinload
    
    query = (
        select(Ticket)
        .options(
            selectinload(Ticket.category),
            selectinload(Ticket.assigned_agent)
        )
        .order_by(Ticket.created_at.desc())
        .limit(8)
    )
    result = await db.execute(query)
    tickets = result.scalars().all()
    
    return [
        {
            "id": t.id,
            "ticket_code": t.ticket_code,
            "title": t.title,
            "category_name": t.category.name if t.category else "Chưa phân loại",
            "priority": t.priority,
            "status": t.status,
            "assigned_agent_name": t.assigned_agent.full_name if t.assigned_agent else None,
            "resolution_due_at": t.resolution_due_at.isoformat() if t.resolution_due_at else None,
            "created_at": t.created_at.isoformat() if t.created_at else None
        }
        for t in tickets
    ]

@router.get("/{ticket_id}", response_model=TicketResponse)
async def get_ticket(
    ticket_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    ticket = await ticket_service.get_ticket_by_id(db, ticket_id)
    if current_user.role and current_user.role.role_name == "REQUESTER":
        if ticket.get("requester_id") != current_user.id:
            raise HTTPException(status_code=403, detail="Bạn không có quyền truy cập ticket này.")
    return ticket

@router.put("/{ticket_id}", response_model=TicketResponse)
async def update_ticket(
    ticket_id: str,
    ticket_in: TicketUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from sqlalchemy.future import select
    from sqlalchemy.orm import selectinload
    from sqlalchemy import or_
    from app.models.category import Category
    
    result = await db.execute(
        select(Ticket)
        .options(selectinload(Ticket.category), selectinload(Ticket.requester))
        .where(Ticket.id == ticket_id)
    )
    ticket = result.scalars().first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Không tìm thấy ticket")
        
    update_data = ticket_in.model_dump(exclude_unset=True)
    
    if "category_id" in update_data and update_data["category_id"]:
        cat_val = str(update_data["category_id"]).strip()
        cat_res = await db.execute(
            select(Category).where(
                or_(
                    Category.id == cat_val,
                    Category.code == cat_val,
                    Category.code == cat_val.upper(),
                    Category.name == cat_val,
                    Category.code == cat_val.upper().replace(" ", "_")
                )
            )
        )
        matched_cat = cat_res.scalars().first()
        if matched_cat:
            ticket.category_id = matched_cat.id
        update_data.pop("category_id")

    for field, value in update_data.items():
        if hasattr(ticket, field):
            setattr(ticket, field, value)
        
    await db.commit()
    return await ticket_service.get_ticket_by_id(db, ticket_id)

from app.models.comment import Comment
from app.schemas.comment import CommentCreate, CommentResponse

@router.get("/{ticket_id}/comments", response_model=List[CommentResponse])
async def list_comments(
    ticket_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from sqlalchemy.future import select
    from sqlalchemy.orm import selectinload
    
    query = (
        select(Comment)
        .where(Comment.ticket_id == ticket_id)
        .options(selectinload(Comment.user).selectinload(User.role))
        .order_by(Comment.created_at.asc())
    )
    
    # Requesters should never see internal notes meant for agents only
    if current_user.role and current_user.role.role_name == "REQUESTER":
        query = query.where(Comment.is_internal == False)
        
    result = await db.execute(query)
    comments = result.scalars().all()
    
    response = []
    for c in comments:
        user_name = "Người dùng"
        role_name = "User"
        if c.user:
            user_name = c.user.full_name or "Người dùng"
            if c.user.role:
                role_name = c.user.role.role_name or "User"
        
        response.append(CommentResponse(
            id=c.id,
            ticket_id=c.ticket_id,
            user_id=c.user_id,
            user_name=user_name,
            user_role=role_name,
            content=c.content,
            is_internal=c.is_internal,
            is_ai_generated=c.is_ai_generated,
            edited_by_agent=c.edited_by_agent,
            created_at=c.created_at
        ))
    return response

@router.post("/{ticket_id}/comments", response_model=CommentResponse)
async def create_comment(
    ticket_id: str,
    comment_in: CommentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from sqlalchemy.future import select
    
    t_res = await db.execute(select(Ticket).where(Ticket.id == ticket_id))
    ticket = t_res.scalars().first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Không tìm thấy ticket")

    is_internal_flag = comment_in.is_internal
    if current_user.role and current_user.role.role_name == "REQUESTER":
        is_internal_flag = False

    new_comment = Comment(
        ticket_id=ticket_id,
        user_id=current_user.id,
        content=comment_in.content,
        is_internal=is_internal_flag,
        is_ai_generated=comment_in.is_ai_generated,
        edited_by_agent=comment_in.edited_by_agent
    )
    db.add(new_comment)

    # If ticket was in NEW, RESOLVED, or CLOSED, automatically advance/re-open to PROCESSING
    if ticket.status in ["NEW", "RESOLVED", "CLOSED"]:
        ticket.status = "PROCESSING"

    await db.commit()
    await db.refresh(new_comment)
    
    return CommentResponse(
        id=new_comment.id,
        ticket_id=new_comment.ticket_id,
        user_id=new_comment.user_id,
        user_name=current_user.full_name or "Người dùng",
        user_role=current_user.role.role_name if current_user.role else "User",
        content=new_comment.content,
        is_internal=new_comment.is_internal,
        is_ai_generated=new_comment.is_ai_generated,
        edited_by_agent=new_comment.edited_by_agent,
        created_at=new_comment.created_at
    )

from app.ai.triage import ai_triage_ticket
from app.ai.copilot import ai_draft_reply
from app.ai.summarizer import ai_summarize_ticket
from pydantic import BaseModel

class ClassifyRequest(BaseModel):
    description: str

class SuggestReplyRequest(BaseModel):
    ticket_context: str

class SummarizeRequest(BaseModel):
    comments: list[str]

@router.post("/{ticket_id}/classify")
async def classify_ticket_api(
    ticket_id: str,
    request: ClassifyRequest,
    current_user: User = Depends(get_current_user)
):
    result = await ai_triage_ticket(request.description)
    return {
        "category": result.category_code,
        "category_code": result.category_code,
        "priority": result.priority,
        "confidence_score": result.confidence_score
    }

@router.post("/{ticket_id}/suggest-reply")
async def suggest_reply_api(
    ticket_id: str,
    request: SuggestReplyRequest,
    current_user: User = Depends(get_current_user)
):
    result = await ai_draft_reply(request.ticket_context, kb_context="")
    return {
        "draft_reply": result.draft_reply,
        "suggested_reply": result.draft_reply,
        "needs_more_info": result.needs_more_info
    }

@router.post("/{ticket_id}/summarize")
async def summarize_history_api(
    ticket_id: str,
    request: SummarizeRequest,
    current_user: User = Depends(get_current_user)
):
    history_text = "\n".join(request.comments)
    result = await ai_summarize_ticket(history_text)
    summary_formatted = f"• Vấn đề chính: {result.core_issue}\n• Tiến trình: {result.progress}\n• Hành động tiếp theo: {result.next_actions}"
    return {
        "core_issue": result.core_issue,
        "progress": result.progress,
        "next_actions": result.next_actions,
        "summary": summary_formatted
    }

@router.delete("/{ticket_id}")
async def delete_ticket(
    ticket_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Chỉ Quản trị viên (ADMIN) mới có quyền xóa ticket"""
    from sqlalchemy.future import select
    if not current_user.role or current_user.role.role_name != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Bạn không có quyền thực hiện thao tác này. Chỉ Quản trị viên (ADMIN) mới có quyền xóa ticket."
        )

    result = await db.execute(select(Ticket).where(Ticket.id == ticket_id))
    ticket = result.scalars().first()
    if not ticket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy ticket để xóa.")

    ticket_code = ticket.ticket_code
    await db.delete(ticket)
    await db.commit()

    return {
        "success": True,
        "message": f"Đã xóa thành công ticket {ticket_code}",
        "ticket_id": ticket_id
    }


