from fastapi import APIRouter, Depends, HTTPException, status, Request, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from redis.asyncio import Redis

from app.api.deps import get_db, oauth2_scheme, get_current_user_payload
from app.core.redis import get_redis_client
from app.core.security import verify_password, create_access_token
from app.models.user import User
from app.schemas.auth import Token, LoginRequest, RegisterRequest, ForgotPasswordRequest, VerifyOtpRequest, ResetPasswordRequest
from app.config import settings
from app.services.email_service import send_otp_email, send_login_alert_email
import random

def mask_email(email: str) -> str:
    """Mask email for privacy protection (e.g., mp14122006pt@gmail.com -> mp***pt@gmail.com)"""
    if not email or "@" not in email:
        return email
    user, domain = email.split("@", 1)
    if len(user) <= 2:
        masked_user = user[0] + "***"
    elif len(user) <= 4:
        masked_user = user[0] + "***" + user[-1]
    else:
        masked_user = user[:2] + "***" + user[-2:]
    return f"{masked_user}@{domain}"

router = APIRouter()

@router.post("/login", response_model=Token)
async def login(
    login_data: LoginRequest,
    request: Request,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(User).where(User.email == login_data.email.strip().lower()))
    user = result.scalars().first()
    
    if not user or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Tài khoản hoặc mật khẩu không chính xác",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Tài khoản đã bị tạm khóa")

    access_token = create_access_token(subject=user.id)

    # Lấy thông tin IP và Thiết bị đăng nhập
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        client_ip = forwarded_for.split(",")[0].strip()
    else:
        client_ip = request.client.host if request.client else "127.0.0.1"

    user_agent = request.headers.get("user-agent", "Trình duyệt web")

    # Gửi email cảnh báo đăng nhập ngầm trong Background Task (không làm chậm tốc độ phản hồi API)
    background_tasks.add_task(
        send_login_alert_email,
        to_email=user.email,
        user_name=user.full_name,
        ip_address=client_ip,
        user_agent=user_agent
    )

    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/register", response_model=Token)
async def register(
    register_data: RegisterRequest,
    db: AsyncSession = Depends(get_db)
):
    from app.models.role import Role
    from app.core.security import get_password_hash
    
    # Check if email already exists
    result = await db.execute(select(User).where(User.email == register_data.email))
    if result.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email này đã được sử dụng trong hệ thống."
        )

    # Get REQUESTER role
    role_res = await db.execute(select(Role).where(Role.role_name == "REQUESTER"))
    requester_role = role_res.scalars().first()

    new_user = User(
        email=register_data.email,
        hashed_password=get_password_hash(register_data.password),
        full_name=register_data.full_name or register_data.email.split('@')[0],
        role_id=requester_role.id if requester_role else None,
        is_active=True
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    access_token = create_access_token(subject=new_user.id)
    return {"access_token": access_token, "token_type": "bearer"}

# In-memory OTP storage fallback with timestamp (email -> (otp, expire_timestamp))
_memory_otp_store: dict[str, tuple[str, float]] = {}

@router.post("/forgot-password")
async def forgot_password(
    data: ForgotPasswordRequest,
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis_client)
):
    import time
    
    # 1. Kiểm tra tài khoản có tồn tại trong hệ thống hay không
    result = await db.execute(select(User).where(User.email == data.email.strip().lower()))
    user = result.scalars().first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Email '{data.email}' chưa được đăng ký trong hệ thống."
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Tài khoản này đã bị tạm khóa. Vui lòng liên hệ quản trị viên."
        )

    # 2. Sinh mã OTP 6 chữ số
    otp = f"{random.randint(100000, 999999)}"
    
    # Lưu vào Redis (TTL 900 giây = 15 phút)
    if redis:
        try:
            await redis.setex(f"pwd_otp:{user.email}", 900, otp)
        except Exception:
            pass
    
    # Lưu vào in-memory store phòng khi không bật Redis
    _memory_otp_store[user.email] = (otp, time.time() + 900)

    # 3. Gửi email OTP thực tế qua SMTP
    email_sent = await send_otp_email(
        to_email=user.email,
        otp_code=otp,
        user_name=user.full_name
    )

    masked_email_str = mask_email(user.email)

    if not email_sent:
        # Nếu cấu hình SMTP chưa gửi được (vd mất mạng/chặn port)
        return {
            "message": f"Hệ thống đã tạo mã OTP cho tài khoản {masked_email_str}. (Lưu ý: Không thể gửi email trực tiếp qua SMTP lúc này, mã OTP thử nghiệm: {otp})",
            "email": user.email,
            "masked_email": masked_email_str,
            "email_sent": False
        }

    return {
        "message": f"Mã xác thực OTP đã được gửi đến email {masked_email_str}. Vui lòng kiểm tra hộp thư đến (hoặc hòm thư Spam/Rác).",
        "email": user.email,
        "masked_email": masked_email_str,
        "email_sent": True
    }

@router.post("/verify-otp")
async def verify_otp(
    data: VerifyOtpRequest,
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis_client)
):
    import time

    if not data.otp or not data.otp.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vui lòng nhập mã xác nhận OTP 6 chữ số."
        )

    email_clean = data.email.strip().lower()
    otp_input = data.otp.strip()

    # Kiểm tra tài khoản
    result = await db.execute(select(User).where(User.email == email_clean))
    user = result.scalars().first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Không tìm thấy tài khoản người dùng tương ứng."
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tài khoản này đã bị tạm khóa. Vui lòng liên hệ quản trị viên."
        )

    # Xác thực OTP qua Redis hoặc In-memory Store
    valid_otp = None
    if redis:
        try:
            valid_otp = await redis.get(f"pwd_otp:{email_clean}")
        except Exception:
            pass

    if not valid_otp and email_clean in _memory_otp_store:
        cached_code, expires_at = _memory_otp_store[email_clean]
        if time.time() <= expires_at:
            valid_otp = cached_code
        else:
            _memory_otp_store.pop(email_clean, None)

    if not valid_otp or valid_otp != otp_input:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mã xác nhận OTP không chính xác hoặc đã hết hạn (15 phút)."
        )

    return {
        "valid": True,
        "message": "Xác thực mã OTP thành công. Vui lòng tạo mật khẩu mới.",
        "masked_email": mask_email(user.email)
    }

@router.post("/reset-password")
async def reset_password(
    data: ResetPasswordRequest,
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis_client)
):
    import time

    if not data.otp or not data.otp.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vui lòng nhập mã xác nhận OTP."
        )

    if len(data.new_password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mật khẩu mới phải có ít nhất 6 ký tự."
        )

    email_clean = data.email.strip().lower()
    otp_input = data.otp.strip()

    # Kiểm tra tài khoản
    result = await db.execute(select(User).where(User.email == email_clean))
    user = result.scalars().first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Không tìm thấy tài khoản người dùng tương ứng."
        )

    # Xác thực OTP qua Redis hoặc In-memory Store
    valid_otp = None
    if redis:
        try:
            valid_otp = await redis.get(f"pwd_otp:{email_clean}")
        except Exception:
            pass

    if not valid_otp and email_clean in _memory_otp_store:
        cached_code, expires_at = _memory_otp_store[email_clean]
        if time.time() <= expires_at:
            valid_otp = cached_code
        else:
            _memory_otp_store.pop(email_clean, None)

    if not valid_otp or valid_otp != otp_input:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mã xác nhận OTP không chính xác hoặc đã hết hạn (15 phút)."
        )

    # Đổi mật khẩu mới
    from app.core.security import get_password_hash
    user.hashed_password = get_password_hash(data.new_password)
    db.add(user)
    await db.commit()

    # Xóa OTP sau khi đổi thành công
    if redis:
        try:
            await redis.delete(f"pwd_otp:{email_clean}")
        except Exception:
            pass
    _memory_otp_store.pop(email_clean, None)

    return {"message": "Đặt lại mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới."}

@router.post("/logout")
async def logout(
    token: str = Depends(oauth2_scheme),
    payload: dict = Depends(get_current_user_payload),
    redis: Redis = Depends(get_redis_client)
):
    # Get token expiration to set TTL in Redis
    exp = payload.get("exp")
    if exp:
        import time
        ttl = max(0, int(exp - time.time()))
        if ttl > 0 and redis:
            try:
                await redis.setex(f"blacklist:{token}", ttl, "true")
            except Exception:
                pass
    
    return {"message": "Logged out successfully"}
