from datetime import datetime
from pydantic import BaseModel, Field

class NoteResponse(BaseModel):
    id: str
    title: str
    type: str
    content: str
    category: str
    source: str
    updatedAt: str
    createdAt: str
    indexed: bool
    chunksCount: int

class CreateNoteRequest(BaseModel):
    title: str = Field(min_length=1, max_length=500)
    category: str = "Other"
    content: str = ""
    source: str = "Local Notes"

class UpdateOnboardingRequest(BaseModel):
    completed: bool
