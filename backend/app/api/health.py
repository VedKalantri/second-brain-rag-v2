from fastapi import APIRouter
from app.core.config import get_settings
from app.services.chroma_service import get_collection

router = APIRouter(tags=["health"])

@router.get("/health")
def health():
    settings = get_settings()
    status = "ok"
    details = {"database": "configured", "chroma": "unknown", "gemini": bool(settings.gemini_api_key), "notion": bool(settings.notion_client_id and settings.notion_client_secret)}
    try:
        details["chroma"] = f"ready:{get_collection().count()} chunks"
    except Exception as exc:
        status = "degraded"
        details["chroma"] = f"error:{type(exc).__name__}"
    return {"status": status, "service": settings.app_name, "details": details}
