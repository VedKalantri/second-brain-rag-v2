from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import get_settings
from app.db.session import get_db
from app.models import User
from app.schemas.rag import RAGQuery, RAGResponse
from app.services.activity_service import log
from app.services.rag_service import ask


router = APIRouter(
    prefix="/rag",
    tags=["rag"],
)


@router.post(
    "/ask",
    response_model=RAGResponse,
)
def ask_second_brain(
    payload: RAGQuery,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    settings = get_settings()

    query = payload.query.strip()

    if not query:
        raise HTTPException(
            status_code=400,
            detail="Query cannot be empty",
        )

    try:
        result = ask(
            user.id,
            query,
            payload.limit or settings.retrieval_limit,
        )

    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc),
        )

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"RAG service failed: {exc}",
        )

    log(
        db,
        user.id,
        "ask",
        "Asked Second Brain:",
        f'"{query}"',
    )

    return result