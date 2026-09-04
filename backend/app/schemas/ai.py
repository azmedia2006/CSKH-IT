from pydantic import BaseModel, Field

class TriageResult(BaseModel):
    category_code: str = Field(description="One of: DEVICE, ACCOUNT_AUTH, SOFTWARE_BUG, NETWORK_INFRA, ACCESS_RESOURCE, TECH_GUIDE, UNCATEGORIZED")
    priority: str = Field(description="Suggested priority: P1, P2, P3, or P4")
    confidence_score: float = Field(description="Confidence score from 0.0 to 1.0")

class CopilotResult(BaseModel):
    draft_reply: str = Field(description="The suggested draft reply for the agent to send to the customer")
    needs_more_info: bool = Field(description="True if the AI confidence was low and it asked the customer for more info")

class SummaryResult(BaseModel):
    core_issue: str = Field(description="The core problem the customer is facing")
    progress: str = Field(description="What has been done so far to resolve it")
    next_actions: str = Field(description="What needs to be done next")
