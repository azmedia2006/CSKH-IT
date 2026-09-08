from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.api.deps import get_db, get_current_user
from app.models.user import User

router = APIRouter()

# Schema
class KnowledgeArticle(BaseModel):
    id: int | str
    category: str
    categoryLabel: str
    title: str
    desc: str
    views: str
    time: str
    badge: Optional[str] = None
    content: str
    steps: List[str]
    isCustom: Optional[bool] = False

class FAQItem(BaseModel):
    id: str
    category: str
    categoryLabel: str
    question: str
    answer: str
    detailedSteps: List[str]
    tips: List[str]
    views: int
    initialLikes: int
    initialDislikes: int
    updatedAt: str
    tags: List[str]
    priorityLevel: str

# Centralized Internal Knowledge Articles (Stored securely on backend)
INTERNAL_ARTICLES = [
    {
        "id": 1,
        "category": "DEVICE",
        "categoryLabel": "Thiết bị & Máy in",
        "title": "Hướng dẫn cài đặt Driver máy in văn phòng và kết nối qua mạng IP nội bộ",
        "desc": "Các bước thêm máy in Canon / HP / Ricoh trên Windows 10/11 và macOS mà không cần đĩa cài.",
        "views": "3.1k lượt xem",
        "time": "Cập nhật 1 ngày trước",
        "badge": "Phổ biến",
        "content": "Tất cả các tầng văn phòng đều được trang bị máy in mạng đa năng. Nhân viên có thể tự cài đặt theo địa chỉ IP máy in của tầng mình.",
        "steps": [
            "Vào Settings > Devices > Printers & Scanners > Chọn 'Add a printer or scanner'.",
            "Chọn 'The printer that I want isn\\'t listed' > Chọn 'Add a printer using an IP address or hostname'.",
            "Nhập IP máy in (Tầng 2: 192.168.1.200, Tầng 3: 192.168.1.201, Tầng 4: 192.168.1.202).",
            "Chọn Driver phù hợp (Canon Generic Plus UFR II hoặc HP Universal Print Driver) và in trang kiểm tra (Print Test Page)."
        ]
    },
    {
        "id": 2,
        "category": "DEVICE",
        "categoryLabel": "Thiết bị & Máy in",
        "title": "Xử lý lỗi máy in báo Offline hoặc kẹt giấy (Paper Jam)",
        "desc": "Cách reset dịch vụ Print Spooler và kiểm tra khay giấy an toàn.",
        "views": "1.5k lượt xem",
        "time": "Cập nhật 4 ngày trước",
        "badge": "Khắc phục nhanh",
        "content": "Lỗi máy in báo Offline thường xảy ra khi hàng đợi in bị treo hoặc khay giấy bị lệch cảm biến.",
        "steps": [
            "Mở Run (Win + R), gõ services.msc, tìm dịch vụ 'Print Spooler' > Chọn 'Restart'.",
            "Kiểm tra khay giấy số 1 và 2 xem giấy có bị nhăn hoặc đặt quá nhiều không.",
            "Nếu máy in báo lỗi kẹt giấy, mở nắp hông theo chiều mũi tên, nhẹ nhàng rút giấy kẹt theo chiều quay của trục cuốn (không giật mạnh).",
            "Đóng chặt nắp máy in và in lại tài liệu."
        ]
    },
    {
        "id": 3,
        "category": "AUTH",
        "categoryLabel": "Tài khoản & Xác thực",
        "title": "Hướng dẫn khôi phục mật khẩu tài khoản nội bộ (SSO)",
        "desc": "Các bước reset mật khẩu qua email công ty và kích hoạt lại ứng dụng xác thực.",
        "views": "1.2k lượt xem",
        "time": "Cập nhật 2 ngày trước",
        "badge": "Phổ biến",
        "content": "Để bảo vệ an toàn thông tin theo chuẩn bảo mật doanh nghiệp, mật khẩu tài khoản SSO cần được cập nhật định kỳ mỗi 90 ngày.",
        "steps": [
            "Truy cập cổng đăng nhập nội bộ tại sso.company.vn và nhấn vào 'Quên mật khẩu'.",
            "Nhập địa chỉ email công vụ của bạn để nhận mã OTP xác thực khôi phục qua email.",
            "Nhập mã OTP 6 số và thiết lập mật khẩu mới (tối thiểu 8 ký tự, gồm chữ hoa, số và ký tự đặc biệt).",
            "Đăng nhập lại trên các ứng dụng liên kết (Outlook, Slack, VPN) với mật khẩu mới."
        ]
    },
    {
        "id": 4,
        "category": "NETWORK",
        "categoryLabel": "Mạng & VPN",
        "title": "Cách kết nối OpenVPN khi làm việc từ xa (Work from Home)",
        "desc": "Cài đặt cấu hình file .ovpn, xác thực OTP và xử lý lỗi không truy cập được server nội bộ.",
        "views": "2.5k lượt xem",
        "time": "Cập nhật 1 tuần trước",
        "badge": "Quan trọng",
        "content": "Tất cả nhân viên làm việc từ xa (WFH) bắt buộc phải bật OpenVPN trước khi truy cập tài nguyên cơ sở dữ liệu nội bộ.",
        "steps": [
            "Tải ứng dụng OpenVPN Client phiên bản tương thích với hệ điều hành của bạn.",
            "Nhập file cấu hình vpn-company-profile.ovpn được cấp bởi phòng IT.",
            "Nhập tài khoản đăng nhập và mã Authenticator OTP khi kết nối.",
            "Kiểm tra địa chỉ IP nội bộ đã được cấp thành công (dải 10.8.0.x)."
        ]
    },
    {
        "id": 5,
        "category": "SECURITY",
        "categoryLabel": "Bảo mật & 2FA",
        "title": "Kích hoạt xác thực 2 lớp (2FA) bằng Microsoft / Google Authenticator",
        "desc": "Bảo vệ tài khoản email doanh nghiệp và chống rò rỉ dữ liệu.",
        "views": "980 lượt xem",
        "time": "Cập nhật 3 ngày trước",
        "badge": "Bắt buộc",
        "content": "Theo chính sách ISO 27001 của công ty, 100% tài khoản nhân viên phải bật 2FA để tránh nguy cơ bị rò rỉ mật khẩu qua tấn công Phishing.",
        "steps": [
            "Cài đặt ứng dụng Microsoft Authenticator hoặc Google Authenticator trên điện thoại.",
            "Vào trang quản lý tài khoản > Security > Two-Step Verification > Bật 2FA.",
            "Quét mã QR hiển thị trên màn hình và nhập mã số 6 số từ điện thoại để hoàn tất kích hoạt.",
            "Lưu lại mã dự phòng (Backup Codes) tại nơi an toàn (không chụp ảnh màn hình lưu trên máy tính công cộng)."
        ]
    },
    {
        "id": 6,
        "category": "SOFTWARE",
        "categoryLabel": "Phần mềm & Bản quyền",
        "title": "Yêu cầu cấp phát License Microsoft 365, JetBrains hoặc Adobe CC",
        "desc": "Quy trình xin phê duyệt bản quyền phần mềm phục vụ công việc chuyên môn.",
        "views": "1.8k lượt xem",
        "time": "Cập nhật 5 ngày trước",
        "badge": "Quy trình",
        "content": "Phòng IT quản lý kho bản quyền phần mềm doanh nghiệp tập trung. License sẽ được cấp phát sau khi được phê duyệt bởi Trưởng bộ phận.",
        "steps": [
            "Tạo một Ticket mới trên hệ thống với phân loại: 'Phần mềm & Bản quyền'.",
            "Ghi rõ tên phần mềm cần cấp (vd: JetBrains All Products Pack, Adobe Illustrator) và lý do công việc.",
            "Đính kèm email hoặc xác nhận phê duyệt từ Trưởng phòng ban (Line Manager).",
            "IT Service Desk sẽ kích hoạt license qua email công vụ của bạn trong vòng 4 giờ làm việc."
        ]
    }
]

INTERNAL_FAQS = [
    {
        "id": "faq-sla-1",
        "category": "SLA",
        "categoryLabel": "SLA & Quy trình",
        "question": "Thời gian cam kết phản hồi và xử lý sự cố (SLA) tại công ty là bao lâu?",
        "answer": "Hệ thống IT Service Desk áp dụng tiêu chuẩn cam kết chất lượng dịch vụ (SLA) phân theo mức độ khẩn cấp:\n\n• **P1 (Khẩn cấp - Critical)**: Phản hồi trong **15 phút**, xử lý dứt điểm tối đa **4 giờ** (Áp dụng: Sập mạng công ty, hệ thống core ERP tê liệt, VIP bị khóa tài khoản).\n• **P2 (Mức độ Cao - High)**: Phản hồi trong **30 phút**, xử lý tối đa **8 giờ** (Áp dụng: Lỗi phòng ban, máy chủ in ấn hỏng, lỗi phần mềm diện rộng).\n• **P3 (Trung bình - Medium)**: Phản hồi trong **2 giờ**, xử lý tối đa **24 giờ** (Áp dụng: Lỗi cá nhân, cần hỗ trợ cấu hình).\n• **P4 (Thấp - Low)**: Phản hồi trong **4 giờ**, xử lý tối đa **48 giờ** (Áp dụng: Tư vấn phần mềm, đăng ký mua mới thiết bị).",
        "detailedSteps": [
            "Gửi ticket với tiêu đề rõ ràng và mức độ ảnh hưởng.",
            "AI Triage sẽ tự động phân tích và gán mức ưu tiên tương ứng.",
            "Theo dõi tiến độ và SLA timer ngay trên giao diện Ticket Detail.",
            "Nếu quá hạn SLA, hệ thống sẽ tự động Escalation (leo thang) lên Team Lead."
        ],
        "tips": [
            "Đối với sự cố P1 ảnh hưởng toàn công ty, vui lòng chọn mức độ P1 để IT nhận chuông cảnh báo khẩn."
        ],
        "views": 12,
        "initialLikes": 0,
        "initialDislikes": 0,
        "updatedAt": "Hôm nay",
        "tags": ["SLA", "Quy trình", "Khẩn cấp", "Thời gian phản hồi"],
        "priorityLevel": "P1"
    },
    {
        "id": "faq-auth-1",
        "category": "AUTH",
        "categoryLabel": "Tài khoản & Đăng nhập",
        "question": "Tài khoản bị khóa sau khi nhập sai mật khẩu quá 5 lần thì phải làm sao?",
        "answer": "Hệ thống áp dụng chính sách bảo mật tự động khóa tài khoản tạm thời trong vòng **15 phút** nếu nhập sai thông tin xác thực liên tiếp 5 lần để phòng chống tấn công dò quét mật khẩu (Bruteforce).",
        "detailedSteps": [
            "Cách 1: Chờ hết 15 phút, hệ thống sẽ tự động mở khóa và bạn có thể thử lại mật khẩu chính xác.",
            "Cách 2: Bấm vào liên kết 'Quên mật khẩu' trên trang Đăng nhập để nhận mã OTP xác thực qua Email công ty.",
            "Cách 3: Nếu cần mở khóa gấp để xử lý công việc quan trọng, bấm nút 'Gửi ticket mở khóa' bên dưới hoặc liên hệ Hotline IT nội bộ."
        ],
        "tips": [
            "Không nên tiếp tục nhập thử mật khẩu nhiều lần khi không chắc chắn vì thời gian khóa có thể kéo dài thêm.",
            "Nên kích hoạt ứng dụng Microsoft/Google Authenticator 2FA để tự mở khóa nhanh."
        ],
        "views": 8,
        "initialLikes": 0,
        "initialDislikes": 0,
        "updatedAt": "Hôm nay",
        "tags": ["Mật khẩu", "Khóa tài khoản", "2FA", "Bảo mật"],
        "priorityLevel": "P2"
    },
    {
        "id": "faq-device-1",
        "category": "DEVICE",
        "categoryLabel": "Thiết bị & Máy in",
        "question": "Tôi muốn mượn thiết bị trình chiếu / cáp chuyển đổi Type-C sang HDMI thì liên hệ ai?",
        "answer": "Phòng IT quản lý Tủ thiết bị dùng chung tại **Tầng 2 (Phòng 204)**, bao gồm: Máy chiếu di động, cáp chuyển Type-C / Mini DisplayPort sang HDMI/VGA, bút trình chiếu Logitech và micro không dây.",
        "detailedSteps": [
            "Đến trực tiếp Bàn trực IT (Service Desk Desk) tại Tầng 2.",
            "Ghi sổ mượn thiết bị và thời gian hoàn trả dự kiến.",
            "Sau khi họp xong, vui lòng bàn giao lại thiết bị cho IT trực ca để sạc pin và phục vụ ca tiếp theo."
        ],
        "tips": [
            "Nên đăng ký mượn trước ít nhất 30 phút trước giờ họp quan trọng để IT kiểm tra pin và dây cáp."
        ],
        "views": 15,
        "initialLikes": 0,
        "initialDislikes": 0,
        "updatedAt": "Hôm qua",
        "tags": ["Mượn thiết bị", "Máy chiếu", "HDMI", "Phòng họp"],
        "priorityLevel": "P3"
    }
]

@router.get("/articles", response_model=List[KnowledgeArticle])
async def get_articles(current_user: User = Depends(get_current_user)):
    """Trả về danh sách tài liệu hướng dẫn nội bộ (Yêu cầu xác thực tài khoản)"""
    return INTERNAL_ARTICLES

@router.get("/articles/{article_id}", response_model=KnowledgeArticle)
async def get_article_detail(article_id: int, current_user: User = Depends(get_current_user)):
    """Lấy chi tiết một bài viết tài liệu nội bộ"""
    for a in INTERNAL_ARTICLES:
        if a["id"] == article_id or str(a["id"]) == str(article_id):
            return a
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Không tìm thấy bài viết.")

@router.get("/faqs", response_model=List[FAQItem])
async def get_faqs(current_user: User = Depends(get_current_user)):
    """Trả về danh sách câu hỏi thường gặp nội bộ (Yêu cầu xác thực tài khoản)"""
    return INTERNAL_FAQS