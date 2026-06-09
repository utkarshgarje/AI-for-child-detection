from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
import numpy as np

from ..database import SessionLocal
from ..core.dependencies import require_role
from ..services.monitor_service import start_monitoring, stop_monitoring, is_monitoring
from ..services.face_service import extract_face_vector, compute_distance
from ..models.embedding import Embedding
from ..models.child import Child
from ..models.alert import Alert

router = APIRouter(prefix="/monitor", tags=["Monitoring"])

THRESHOLD = 25

# 🔹 Predefined Operational Zones
ZONE_MAPPING = {
    "IMAGE": "Narhe, Pune",
    "VIDEO": "Vadgaon Budruk, Pune",
    "CCTV": "Dhayari, Pune"
}


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# -------------------- START MONITORING --------------------

@router.post("/start")
def start_monitor(
    current_user=Depends(require_role(["ADMIN", "OFFICER"]))
):
    start_monitoring()
    return {
        "success": True,
        "message": "Monitoring started",
        "data": None
    }


# -------------------- STOP MONITORING --------------------

@router.post("/stop")
def stop_monitor(
    current_user=Depends(require_role(["ADMIN", "OFFICER"]))
):
    stop_monitoring()
    return {
        "success": True,
        "message": "Monitoring stopped",
        "data": None
    }


# -------------------- STATUS --------------------

@router.get("/status")
def monitor_status():
    return {
        "success": True,
        "message": "Monitoring status fetched",
        "data": {
            "monitoring_active": is_monitoring()
        }
    }


# -------------------- PROCESS FRAME --------------------

@router.post("/frame")
async def process_frame(
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["ADMIN", "OFFICER"]))
):
    if not is_monitoring():
        raise HTTPException(status_code=400, detail="Monitoring is not active")

    image_bytes = await image.read()
    input_vector = extract_face_vector(image_bytes)

    if input_vector is None:
        return {
            "success": True,
            "message": "No face detected in frame",
            "data": None
        }

    embeddings = db.query(Embedding).all()

    best_match = None
    best_distance = float("inf")

    for emb in embeddings:
        stored_vector = np.array(list(map(float, emb.vector.split(","))))
        distance = compute_distance(input_vector, stored_vector)

        if distance < best_distance:
            best_distance = distance
            best_match = emb

    # 🔹 MATCH FOUND
    if best_match and best_distance < THRESHOLD:
        child = db.query(Child).filter(
            Child.id == best_match.child_id,
            Child.status == "ACTIVE"
        ).first()

        if child:
            alert = Alert(
                child_id=child.id,
                child_name=child.name,
                source_type="CCTV",
                match_found=True,
                distance=str(best_distance)
            )
            db.add(alert)
            db.commit()

            confidence = round(max(0, 100 - best_distance), 2)

            area = ZONE_MAPPING["CCTV"]

            return {
                "success": True,
                "message": "Match found in live monitoring",
                "data": {
                    "child_id": child.id,
                    "child_name": child.name,
                    "confidence_score": confidence,
                    "area": area
                }
            }

    # 🔹 NO MATCH
    return {
        "success": True,
        "message": "No match in frame",
        "data": None
    }
