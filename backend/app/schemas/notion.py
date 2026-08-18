from pydantic import BaseModel

class NotionPage(BaseModel):
    id: str
    title: str
    url: str | None = None
    object: str = "page"

class NotionPagesResponse(BaseModel):
    pages: list[NotionPage]

class NotionSyncRequest(BaseModel):
    page_ids: list[str]

class NotionConnectionResponse(BaseModel):
    connected: bool
    workspace_name: str | None = None
    last_sync: str | None = None
