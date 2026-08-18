from datetime import datetime
from pydantic import BaseModel

class ActivityResponse(BaseModel):
    id: str
    timestamp: str
    action: str
    description: str
    detail: str | None = None

class SyncResponse(BaseModel):
    success: bool
    timestamp: str
