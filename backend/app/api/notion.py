import json
from datetime import datetime, timezone
from urllib.parse import urlencode
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.api.deps import get_current_user
from app.core.config import get_settings
from app.db.session import get_db
from app.models import Document, NotionIntegration, User
from app.schemas.notion import NotionConnectionResponse, NotionPagesResponse, NotionSyncRequest
from app.services.activity_service import log
from app.services.chunk_service import split_text
from app.services.chroma_service import index_document
from app.services.notion_service import authorization_url, exchange_code, search_pages, fetch_page_content
from app.core.security import create_notion_state, decode_notion_state

router = APIRouter(prefix="/notion", tags=["notion"])

@router.get("/connect")
def connect(user: User = Depends(get_current_user)):
    s = get_settings()
    if not s.notion_client_id or not s.notion_client_secret:
        raise HTTPException(status_code=503, detail="Notion OAuth is not configured")
    state = create_notion_state(user.id)
    return {"authorization_url": authorization_url(state)}

@router.get("/callback")
async def callback(code: str | None = None, state: str | None = None, error: str | None = None, db: Session = Depends(get_db)):
    s = get_settings()
    if error:
        return RedirectResponse(f"{s.frontend_url}/onboarding?notion=error")
    if not code or not state:
        return RedirectResponse(f"{s.frontend_url}/onboarding?notion=error")
    try:
        user_id = decode_notion_state(state)
    except Exception:
        return RedirectResponse(f"{s.frontend_url}/onboarding?notion=error")
    try:
        token = await exchange_code(code)
    except Exception:
        return RedirectResponse(f"{s.frontend_url}/onboarding?notion=error")
    integration = db.scalar(select(NotionIntegration).where(NotionIntegration.user_id == user_id))
    if not integration:
        integration = NotionIntegration(user_id=user_id, access_token=token["access_token"])
        db.add(integration)
    integration.access_token = token["access_token"]
    integration.refresh_token = token.get("refresh_token")
    integration.workspace_id = token.get("workspace_id")
    integration.workspace_name = token.get("workspace_name")
    integration.bot_id = token.get("bot_id")
    db.commit()
    return RedirectResponse(f"{s.frontend_url}/onboarding?notion=connected")

@router.get("/status", response_model=NotionConnectionResponse)
def status(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    i = db.scalar(select(NotionIntegration).where(NotionIntegration.user_id == user.id))
    return NotionConnectionResponse(connected=bool(i), workspace_name=i.workspace_name if i else None, last_sync=i.last_sync_at.isoformat() if i and i.last_sync_at else None)

@router.get("/pages", response_model=NotionPagesResponse)
async def pages(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    i = db.scalar(select(NotionIntegration).where(NotionIntegration.user_id == user.id))
    if not i: raise HTTPException(status_code=409, detail="Notion is not connected")
    try:
        return {"pages": await search_pages(i.access_token)}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Unable to load Notion pages: {exc}")

@router.post("/sync")
async def sync(payload: NotionSyncRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    i = db.scalar(select(NotionIntegration).where(NotionIntegration.user_id == user.id))
    if not i: raise HTTPException(status_code=409, detail="Notion is not connected")
    if not payload.page_ids: raise HTTPException(status_code=400, detail="Select at least one page")
    synced = []
    try:
        for page_id in payload.page_ids:
            title, content = await fetch_page_content(i.access_token, page_id)
            if not content:
                continue
            d = db.scalar(select(Document).where(Document.user_id == user.id, Document.external_id == f"notion:{page_id}"))
            if not d:
                d = Document(user_id=user.id, external_id=f"notion:{page_id}", title=title, type="Document", category="Other", source="Notion Sync")
                db.add(d)
                db.flush()
            d.title = title; d.content = content; d.source = "Notion Sync"
            db.flush()
            chunks = split_text(content)
            d.chunks_count = index_document(user.id, d.id, d.title, d.source, chunks)
            d.indexed = True
            synced.append({"id": d.id, "title": d.title, "chunks": d.chunks_count})
        i.last_sync_at = datetime.now(timezone.utc)
        user.onboarding_completed = True
        db.commit()
        log(db, user.id, "sync", "Synchronized Source Integration:", f"Notion Sync ({len(synced)} pages)")
        return {"success": True, "documents": synced, "timestamp": i.last_sync_at.isoformat()}
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=502, detail=f"Notion sync failed: {exc}")
