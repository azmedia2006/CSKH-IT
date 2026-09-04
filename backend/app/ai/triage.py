from app.ai.gemini_client import gemini_client
from app.ai.pii_masker import PIIMasker
from app.ai.fallback import with_fallback, get_triage_fallback
from app.schemas.ai import TriageResult
from app.ai.key_manager import gemini_key_manager

TRIAGE_PROMPT = """
You are an IT Service Desk AI Triage system.
Analyze the following support ticket description and classify it into the most accurate Category and Priority with your confidence score (0.0 to 1.0).

Categories allowed:
- DEVICE (printers, printing errors, scanners, hardware failure, paper jam, office devices, máy in, máy scan, kẹt giấy, lỗi in ấn)
- ACCOUNT_AUTH (login issues, password reset, 2FA/OTP verification, locked accounts, đăng nhập, mật khẩu, tài khoản)
- SOFTWARE_BUG (software crash, ERP/CRM bug, calculation error, freeze, lỗi phần mềm, báo cáo, xuất excel)
- NETWORK_INFRA (WiFi, LAN, VPN, DNS, server connection, mạng internet, mất mạng, nghẽn mạng)
- ACCESS_RESOURCE (folder access, permission requests, sharepoint/drive access, cấp quyền, truy cập thư mục)
- TECH_GUIDE (how-to setup, software installation guide, user manual, hướng dẫn cài đặt)
- UNCATEGORIZED (if no technical details or context is provided, or ambiguous generic greetings like 'alo', 'test')

Priorities:
- P1 (Critical): Company-wide outage, entire system down, VIP locked out.
- P2 (High): Department-wide issue, high-impact bug, multiple users blocked.
- P3 (Medium): Single user issue preventing normal work.
- P4 (Low): General questions, cosmetic inquiries, future setup requests.

Ticket Description:
{description}

Analyze the text and return valid JSON with category_code, priority, and confidence_score.
"""

from app.ai.unified_client import execute_ai_content

async def _run_triage(description: str) -> TriageResult:
    prompt = TRIAGE_PROMPT.format(description=description)
    return await execute_ai_content(
        prompt=prompt,
        response_model=TriageResult,
        temperature=0.0
    )

async def ai_triage_ticket(description: str) -> TriageResult:
    config = gemini_key_manager.get_config()
    if not config.get("auto_triage", True):
        return get_triage_fallback()

    if config.get("mask_pii", True):
        masked_desc = PIIMasker.mask_text(description)
    else:
        masked_desc = description
    
    timeout_sec = max(config.get("timeout_seconds", 20), 15)
    
    result = await with_fallback(
        func=lambda: _run_triage(masked_desc),
        fallback_value=get_triage_fallback(),
        timeout_seconds=timeout_sec
    )
    return result
