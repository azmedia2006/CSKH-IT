from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from typing import List
from pydantic import BaseModel, ConfigDict

from app.api.deps import get_db, get_current_user, RoleChecker
from app.models.user import User
from app.models.role import Role
from app.core.security import verify_password, get_password_hash

router = APIRouter()

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str | None = None
    department: str | None = None
    phone_number: str | None = None
    is_active: bool
    role_name: str | None = None

    model_config = ConfigDict(from_attributes=True)

class UpdateProfileRequest(BaseModel):
    full_name: str | None = None
    department: str | None = None
    phone_number: str | None = None
    current_password: str | None = None
    new_password: str | None = None

class CreateUserRequest(BaseModel):
    email: str
    password: str
    full_name: str
    role_name: str = "REQUESTER"
    department: str | None = None
    phone_number: str | None = None
    is_active: bool = True

class AdminUpdateUserRequest(BaseModel):
    full_name: str | None = None
    role_name: str | None = None
    department: str | None = None
    phone_number: str | None = None
    is_active: bool | None = None
    new_password: str | None = None

@router.get("/me", response_model=UserResponse)
async def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    """Get current logged in user profile"""
    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "department": current_user.department,
        "phone_number": current_user.phone_number,
        "is_active": current_user.is_active,
        "role_name": current_user.role.role_name if current_user.role else None
    }

@router.put("/me", response_model=UserResponse)
async def update_my_profile(
    data: UpdateProfileRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update personal profile information"""
    if data.full_name is not None:
        current_user.full_name = data.full_name
    if data.department is not None:
        current_user.department = data.department
    if data.phone_number is not None:
        current_user.phone_number = data.phone_number
        
    if data.new_password:
        if not data.current_password or not verify_password(data.current_password, current_user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Mật khẩu hiện tại không chính xác."
            )
        if len(data.new_password) < 6:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Mật khẩu mới phải có tối thiểu 6 ký tự."
            )
        current_user.hashed_password = get_password_hash(data.new_password)

    db.add(current_user)
    await db.commit()
    await db.refresh(current_user)

    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "department": current_user.department,
        "phone_number": current_user.phone_number,
        "is_active": current_user.is_active,
        "role_name": current_user.role.role_name if current_user.role else None
    }

@router.get("/", response_model=List[UserResponse])
async def list_users(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN", "TEAM_LEAD"]))
):
    """List all users (Admin/Team Lead only)"""
    result = await db.execute(
        select(User).options(selectinload(User.role)).offset(skip).limit(limit)
    )
    users = result.scalars().all()
    
    return [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "department": u.department,
            "phone_number": u.phone_number,
            "is_active": u.is_active,
            "role_name": u.role.role_name if u.role else None
        } for u in users
    ]

@router.post("/", response_model=UserResponse)
async def create_user(
    data: CreateUserRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN"]))
):
    """Create a new user (Admin only)"""
    # Check if email exists
    exist_res = await db.execute(select(User).where(User.email == data.email))
    if exist_res.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Email '{data.email}' đã tồn tại trong hệ thống."
        )

    # Find role
    role_res = await db.execute(select(Role).where(Role.role_name == data.role_name))
    role_obj = role_res.scalars().first()
    if not role_obj:
        # Fallback to REQUESTER
        role_res = await db.execute(select(Role).where(Role.role_name == "REQUESTER"))
        role_obj = role_res.scalars().first()

    if len(data.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mật khẩu phải có ít nhất 6 ký tự."
        )

    new_user = User(
        email=data.email,
        full_name=data.full_name,
        hashed_password=get_password_hash(data.password),
        role_id=role_obj.id if role_obj else None,
        department=data.department or "Chung",
        phone_number=data.phone_number,
        is_active=data.is_active
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    return {
        "id": new_user.id,
        "email": new_user.email,
        "full_name": new_user.full_name,
        "department": new_user.department,
        "phone_number": new_user.phone_number,
        "is_active": new_user.is_active,
        "role_name": role_obj.role_name if role_obj else "REQUESTER"
    }

@router.put("/{user_id}", response_model=UserResponse)
async def admin_update_user(
    user_id: str,
    data: AdminUpdateUserRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN", "TEAM_LEAD"]))
):
    """Update user by ID (Admin / Team Lead)"""
    result = await db.execute(
        select(User).options(selectinload(User.role)).where(User.id == user_id)
    )
    target_user = result.scalars().first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng.")

    # Bảo vệ tài khoản Admin tổng không thể bị khóa hoặc hạ quyền
    if target_user.email == "admin@cskh.vn":
        if data.is_active is False:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Đây là tài khoản Quản trị viên tổng (Super Admin), không thể khóa tài khoản này!"
            )
        if data.role_name and data.role_name != "ADMIN":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Đây là tài khoản Quản trị viên tổng (Super Admin), không thể hạ quyền!"
            )

    if data.full_name is not None:
        target_user.full_name = data.full_name
    if data.department is not None:
        target_user.department = data.department
    if data.phone_number is not None:
        target_user.phone_number = data.phone_number
    if data.is_active is not None:
        target_user.is_active = data.is_active

    if data.role_name:
        role_res = await db.execute(select(Role).where(Role.role_name == data.role_name))
        role_obj = role_res.scalars().first()
        if role_obj:
            target_user.role_id = role_obj.id

    if data.new_password:
        if len(data.new_password) < 6:
            raise HTTPException(status_code=400, detail="Mật khẩu mới phải có ít nhất 6 ký tự.")
        target_user.hashed_password = get_password_hash(data.new_password)

    db.add(target_user)
    await db.commit()
    await db.refresh(target_user)

    # Re-fetch role
    r_res = await db.execute(select(Role).where(Role.id == target_user.role_id))
    r_obj = r_res.scalars().first()

    return {
        "id": target_user.id,
        "email": target_user.email,
        "full_name": target_user.full_name,
        "department": target_user.department,
        "phone_number": target_user.phone_number,
        "is_active": target_user.is_active,
        "role_name": r_obj.role_name if r_obj else None
    }

@router.delete("/{user_id}")
async def delete_user(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN"]))
):
    """Delete a user (Admin only)"""
    if current_user.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Không thể tự xóa tài khoản quản trị đang đăng nhập của chính mình."
        )

    result = await db.execute(select(User).where(User.id == user_id))
    target_user = result.scalars().first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng.")

    if target_user.email == "admin@cskh.vn":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Đây là tài khoản Quản trị viên tổng (Super Admin), không thể xóa tài khoản này!"
        )

    # Bảo vệ tài khoản Admin tổng không thể bị khóa hoặc hạ quyền
    if target_user.email == "admin@cskh.vn":
        if data.is_active is False:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Đây là tài khoản Quản trị viên tổng (Super Admin), không thể khóa tài khoản này!"
            )
        if data.role_name and data.role_name != "ADMIN":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Đây là tài khoản Quản trị viên tổng (Super Admin), không thể hạ quyền!"
            )

    await db.delete(target_user)
    await db.commit()

    return {"message": "Đã xóa người dùng thành công."}
