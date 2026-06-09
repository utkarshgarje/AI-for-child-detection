from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Form
from sqlalchemy.orm import Session
import numpy as np
import random

from ..database import SessionLocal
from ..models.embedding import Embedding
from ..models.child import Child
from ..models.alert import Alert
from ..core.dependencies import require_role
from ..services.face_service import extract_face_vector, compute_distance

router = APIRouter(prefix="/recognize", tags=["Recognition"])

THRESHOLD = 25

# 🔥 CCTV ZONES (Round-Robin Simulation)
CCTV_ZONES = [
    {"name": "Narhe Chowk", "lat": 18.4637, "lng": 73.8234},
    {"name": "Katraj Chowk", "lat": 18.4454, "lng": 73.8586},
    {"name": "Sinhgad Road Junction", "lat": 18.4802, "lng": 73.8218},
    {"name": "Vadgaon Budruk", "lat": 18.4659, "lng": 73.8283},
]

zone_index = 0  # Global counter for round-robin


def get_next_zone():
    global zone_index
    zone = CCTV_ZONES[zone_index]
    zone_index = (zone_index + 1) % len(CCTV_ZONES)
    return zone


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/")
async def recognize_face(
    image: UploadFile = File(...),
    source_type: str = Form("IMAGE"),
    db: Session = Depends(get_db),
    current_user=Depends(require_role(["ADMIN", "OFFICER", "PARENT"]))
):
    image_bytes = await image.read()

    input_vector = extract_face_vector(image_bytes)

    if input_vector is None:
        raise HTTPException(status_code=400, detail="No face detected in image")

    embeddings = db.query(Embedding).all()

    if not embeddings:
        raise HTTPException(status_code=404, detail="No registered faces in system")

    best_match = None
    best_distance = float("inf")

    for emb in embeddings:
        stored_vector = np.array(list(map(float, emb.vector.split(","))))
        distance = compute_distance(input_vector, stored_vector)

        if distance < best_distance:
            best_distance = distance
            best_match = emb

    # 🔥 MATCH FOUND
    if best_distance < THRESHOLD:
        child = db.query(Child).filter(
            Child.id == best_match.child_id,
            Child.status == "ACTIVE"
        ).first()

        if child:
            zone = get_next_zone()

            alert = Alert(
                child_id=child.id,
                child_name=child.name,
                source_type=source_type,
                match_found=True,
                distance=str(best_distance),
                location_name=zone["name"],
                latitude=zone["lat"],
                longitude=zone["lng"]
            )

            db.add(alert)
            db.commit()

            confidence = max(0, 100 - best_distance)

            return {
                "match": True,
                "child_id": child.id,
                "child_name": child.name,
                "distance": best_distance,
                "confidence_score": confidence,
                "location": zone
            }

    # 🔥 NO MATCH
    alert = Alert(
        child_id=None,
        child_name=None,
        source_type=source_type,
        match_found=False,
        distance=str(best_distance),
        location_name=None,
        latitude=None,
        longitude=None
    )

    db.add(alert)
    db.commit()

    return {
        "match": False,
        "distance": best_distance
    }
