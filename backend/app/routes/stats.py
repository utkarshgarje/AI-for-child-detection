from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import SessionLocal
from ..models.child import Child
from ..models.alert import Alert
from ..core.dependencies import require_role
from ..services.monitor_service import is_monitoring

router = APIRouter(prefix="/stats", tags=["Stats"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["ADMIN", "OFFICER", "PARENT"]))
):
    total_children = db.query(Child).count()
    active_cases = db.query(Child).filter(Child.status == "ACTIVE").count()
    total_alerts = db.query(Alert).count()

    return {
        "total_children": total_children,
        "active_cases": active_cases,
        "total_alerts": total_alerts,
        "monitoring_active": is_monitoring()
    }
