from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
import numpy as np
import cv2
import tempfile
import os

from ..database import SessionLocal
from ..models.embedding import Embedding
from ..models.child import Child
from ..models.alert import Alert
from ..core.dependencies import require_role
from ..services.face_service import extract_face_vector, compute_distance

router = APIRouter(prefix="/analyze", tags=["Video Analysis"])

THRESHOLD = 40
FRAME_SKIP = 15  # Process every 15th frame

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


@router.post("/video")
async def analyze_video(
    video: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["ADMIN", "OFFICER"]))
):
    # Save uploaded video temporarily
    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp:
        tmp.write(await video.read())
        tmp_path = tmp.name

    cap = cv2.VideoCapture(tmp_path)

    if not cap.isOpened():
        os.remove(tmp_path)
        raise HTTPException(status_code=400, detail="Could not open video file")

    embeddings = db.query(Embedding).all()
    if not embeddings:
        os.remove(tmp_path)
        raise HTTPException(status_code=404, detail="No registered faces in system")

    frame_count = 0
    best_distance = float("inf")
    best_child = None

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if frame_count % FRAME_SKIP == 0:
            _, buffer = cv2.imencode(".jpg", frame)
            image_bytes = buffer.tobytes()

            input_vector = extract_face_vector(image_bytes)

            if input_vector is not None:
                for emb in embeddings:
                    stored_vector = np.array(list(map(float, emb.vector.split(","))))
                    distance = compute_distance(input_vector, stored_vector)

                    if distance < best_distance:
                        best_distance = distance
                        child = db.query(Child).filter(
                            Child.id == emb.child_id,
                            Child.status == "ACTIVE"
                        ).first()

                        if child:
                            best_child = child

                if best_distance < THRESHOLD:
                    break

        frame_count += 1

    cap.release()
    os.remove(tmp_path)

    # 🔹 MATCH FOUND
    if best_child and best_distance < THRESHOLD:
        alert = Alert(
            child_id=best_child.id,
            child_name=best_child.name,
            source_type="VIDEO",
            match_found=True,
            distance=str(best_distance)
        )
        db.add(alert)
        db.commit()

        confidence = round(max(0, 100 - best_distance), 2)

        area = ZONE_MAPPING["VIDEO"]

        return {
            "success": True,
            "message": "Match found in video",
            "data": {
                "child_id": best_child.id,
                "child_name": best_child.name,
                "confidence_score": confidence,
                "area": area
            }
        }

    # 🔹 NO MATCH
    alert = Alert(
        child_id=None,
        child_name=None,
        source_type="VIDEO",
        match_found=False,
        distance=str(best_distance)
    )
    db.add(alert)
    db.commit()

    return {
        "success": True,
        "message": "No match found in video",
        "data": None
    }
