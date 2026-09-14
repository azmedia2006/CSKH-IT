import uuid
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from app.models.base import BaseModel

class Ticket(BaseModel):
    __tablename__ = "tickets"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    ticket_code = Column(String(20), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    
    requester_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    assigned_agent_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    category_id = Column(String(36), ForeignKey("categories.id"), nullable=True)
    is_escalated = Column(Boolean, default=False)
    
    priority = Column(String(20), nullable=False, default="P3")
    ai_suggested_priority = Column(String(20), nullable=True)
    ai_confidence_score = Column(Float, nullable=True)
    
    status = Column(String(50), nullable=False, default="NEW")
    
    # SLA Tracking
    first_response_due_at = Column(DateTime, nullable=True)
    first_responded_at = Column(DateTime, nullable=True)
    resolution_due_at = Column(DateTime, nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    closed_at = Column(DateTime, nullable=True)
    ai_summary = Column(Text, nullable=True)

    requester = relationship("User", foreign_keys=[requester_id], back_populates="tickets_requested")
    assigned_agent = relationship("User", foreign_keys=[assigned_agent_id], back_populates="tickets_assigned")
    category = relationship("Category", back_populates="tickets")
    comments = relationship("Comment", back_populates="ticket", cascade="all, delete-orphan")
    attachments = relationship("Attachment", back_populates="ticket", cascade="all, delete-orphan")
    ai_logs = relationship("AILog", back_populates="ticket")
