from enum import Enum
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class RecoveryOutcome(str, Enum):
    FAILED = "failed"
    PARTIAL = "partial"
    SUCCESS = "success"


class RecoveryAttemptCreate(BaseModel):
    outcome: RecoveryOutcome

    notes: str | None = Field(
        default=None,
        max_length=2000,
    )


class RecoveryAttemptResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    media_id: int
    user_id: int
    outcome: RecoveryOutcome
    notes: str | None
    attempted_at: datetime