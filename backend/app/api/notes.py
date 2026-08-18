from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models import Document, User
from app.schemas.notes import CreateNoteRequest, NoteResponse
from app.services.activity_service import log
from app.services.chunk_service import split_text
from app.services.chroma_service import (
    index_document,
    delete_document_chunks,
)


router = APIRouter(
    prefix="/notes",
    tags=["notes"],
)


def format_date(dt):
    if not dt:
        return ""

    return dt.strftime("%b %d, %Y")


def format_relative(dt):
    if not dt:
        return ""

    # SQLite commonly returns naive datetimes.
    # Treat them as UTC so they can safely be compared
    # with the timezone-aware current UTC time.
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)

    seconds = max(
        0,
        int(
            (
                datetime.now(timezone.utc) - dt
            ).total_seconds()
        ),
    )

    if seconds < 60:
        return "Just now"

    if seconds < 3600:
        return f"{seconds // 60}m ago"

    if seconds < 86400:
        return f"{seconds // 3600}h ago"

    if seconds < 172800:
        return "Yesterday"

    return f"{seconds // 86400}d ago"


def to_response(d: Document) -> NoteResponse:
    return NoteResponse(
        id=d.id,
        title=d.title,
        type=d.type,
        content=d.content,
        category=d.category,
        source=d.source,
        updatedAt=format_relative(d.updated_at),
        createdAt=format_date(d.created_at),
        indexed=d.indexed,
        chunksCount=d.chunks_count,
    )


@router.get(
    "",
    response_model=list[NoteResponse],
)
def list_notes(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    docs = (
        db.scalars(
            select(Document)
            .where(Document.user_id == user.id)
            .order_by(Document.updated_at.desc())
        )
        .all()
    )

    return [to_response(d) for d in docs]


@router.get(
    "/{note_id}",
    response_model=NoteResponse,
)
def get_note(
    note_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    d = db.scalar(
        select(Document).where(
            Document.id == note_id,
            Document.user_id == user.id,
        )
    )

    if not d:
        raise HTTPException(
            status_code=404,
            detail="Note not found",
        )

    return to_response(d)


@router.post(
    "",
    response_model=NoteResponse,
    status_code=201,
)
def create_note(
    payload: CreateNoteRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    d = Document(
        user_id=user.id,
        external_id=f"local:{datetime.now(timezone.utc).timestamp()}",
        title=payload.title,
        category=payload.category,
        content=payload.content,
        source=payload.source,
        type="Note",
    )

    db.add(d)
    db.commit()
    db.refresh(d)

    chunks = split_text(payload.content)

    d.chunks_count = index_document(
        user.id,
        d.id,
        d.title,
        d.source,
        chunks,
    )

    d.indexed = True

    db.commit()
    db.refresh(d)

    log(
        db,
        user.id,
        "add",
        "Added Note:",
        f'"{d.title}" ({d.chunks_count} chunks, {d.source})',
    )

    return to_response(d)


@router.delete(
    "/{note_id}",
    status_code=204,
)
def delete_note(
    note_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    d = db.scalar(
        select(Document).where(
            Document.id == note_id,
            Document.user_id == user.id,
        )
    )

    if not d:
        raise HTTPException(
            status_code=404,
            detail="Note not found",
        )

    delete_document_chunks(
        user.id,
        d.id,
    )

    db.delete(d)
    db.commit()