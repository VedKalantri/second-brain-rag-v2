from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.api.deps import get_current_user
from app.db.session import get_db
from app.models import ActivityLog, User
from app.schemas.activity import ActivityResponse

router = APIRouter(prefix="/activity", tags=["activity"])

@router.get("", response_model=list[ActivityResponse])
def get_activity(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    logs = db.scalars(select(ActivityLog).where(ActivityLog.user_id == user.id).order_by(ActivityLog.created_at.desc()).limit(100)).all()
    return [ActivityResponse(id=x.id, timestamp=x.created_at.strftime("%I:%M %p").lstrip("0"), action=x.action, description=x.description, detail=x.detail) for x in logs]
