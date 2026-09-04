from app.ai.gemini_client import gemini_client
from app.ai.pii_masker import PIIMasker
from app.ai.fallback import with_fallback
from app.schemas.ai import CopilotResult
from app.ai.key_manager import gemini_key_manager

COPILOT_PROMPT = """
You are an IT Support AI Copilot assisting a human agent.
Your goal is to draft a polite, professional reply in Vietnamese to the customer based on their ticket description and any relevant knowledge base articles retrieved.

If the knowledge base does not contain enough information to solve the issue, draft a reply asking the customer for specific clarifying details.

Ticket Description:
{description}

Relevant Knowledge Base Articles:
{kb_context}

Provide a drafted reply and indicate if more information is needed from the customer.
"""

from app.ai.unified_client import execute_ai_content

async def _run_copilot(description: str, kb_context: str) -> CopilotResult:
    prompt = COPILOT_PROMPT.format(description=description, kb_context=kb_context or "None")
    return await execute_ai_content(
        prompt=prompt,
        response_model=CopilotResult,
        temperature=0.2
    )

async def ai_draft_reply(description: str, kb_context: str = "") -> CopilotResult:
    config = gemini_key_manager.get_config()
    if config.get("mask_pii", True):
        masked_desc = PIIMasker.mask_text(description)
        masked_kb = PIIMasker.mask_text(kb_context)
    else:
        masked_desc = description
        masked_kb = kb_context
    
    timeout_sec = max(config.get("timeout_seconds", 20), 15)
    
    fallback_val = CopilotResult(
        draft_reply="Xin chào, chúng tôi đã tiếp nhận yêu cầu của bạn và đang tiến hành kiểm tra kỹ thuật. Chúng tôi sẽ phản hồi sớm nhất có thể.",
        needs_more_info=False
    )
    
    result = await with_fallback(
        func=lambda: _run_copilot(masked_desc, masked_kb),
        fallback_value=fallback_val,
        timeout_seconds=timeout_sec
    )
    return result
