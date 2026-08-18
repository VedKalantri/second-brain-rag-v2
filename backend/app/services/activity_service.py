from sqlalchemy.orm import Session
from app.models import ActivityLog


def log(db: Session, user_id: str, action: str, description: str, detail: str | None = None) -> ActivityLog:
    item = ActivityLog(user_id=user_id, action=action, description=description, detail=detail)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item
