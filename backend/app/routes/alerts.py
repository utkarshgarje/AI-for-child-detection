from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import SessionLocal
from ..models.alert import Alert
from ..core.dependencies import require_role

router = APIRouter(prefix="/alerts", tags=["Alerts"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/")
def get_alerts(
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["ADMIN", "OFFICER"]))
):
    alerts = db.query(Alert).order_by(Alert.created_at.desc()).all()
    return alerts
