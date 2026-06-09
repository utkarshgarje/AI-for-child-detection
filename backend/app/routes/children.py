from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Body
from sqlalchemy.orm import Session
from typing import Optional
from pydantic import BaseModel, validator
from datetime import datetime

from ..database import SessionLocal
from ..models.child import Child
from ..models.user import User
from ..models.embedding import Embedding
from ..core.dependencies import require_role
from ..services.face_service import extract_face_vector
from ..core.sanitizer import (
    validate_name,
    validate_phone,
    validate_age,
    sanitize_text,
)

router = APIRouter(prefix="/children", tags=["Children"])


# -------------------- DB Dependency --------------------

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# -------------------- Enums --------------------

VALID_GENDERS = ["MALE", "FEMALE", "OTHER"]
VALID_STATUS = ["ACTIVE", "CLOSED"]


# -------------------- Partial Update Model --------------------

class ChildUpdate(BaseModel):
    name: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[int] = None
    last_seen_area: Optional[str] = None
    last_seen_date: Optional[str] = None
    guardian_name: Optional[str] = None
    guardian_contact: Optional[str] = None
    description: Optional[str] = None

    @validator("name", "guardian_name")
    def validate_names(cls, v):
        if v is not None:
            return validate_name(v)
        return v

    @validator("guardian_contact")
    def validate_contact(cls, v):
        if v is not None:
            return validate_phone(v)
        return v

    @validator("age")
    def validate_child_age(cls, v):
        if v is not None:
            return validate_age(v)
        return v

    @validator("gender")
    def validate_gender(cls, v):
        if v is not None:
            v = sanitize_text(v).upper()
            if v not in VALID_GENDERS:
                raise ValueError("Invalid gender")
            return v
        return v

    @validator("last_seen_date")
    def validate_date(cls, v):
        if v is not None:
            try:
                datetime.strptime(v, "%Y-%m-%d")
            except:
                raise ValueError("Invalid date format (YYYY-MM-DD required)")
        return v

    @validator("last_seen_area", "description")
    def sanitize_fields(cls, v):
        if v is not None:
            return sanitize_text(v)
        return v


# -------------------- Register Child --------------------

@router.post("/")
async def register_child(
    name: str = Form(...),
    gender: str = Form(...),
    age: int = Form(...),
    last_seen_area: str = Form(...),
    last_seen_date: str = Form(...),
    guardian_name: str = Form(...),
    guardian_contact: str = Form(...),
    description: Optional[str] = Form(None),
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["ADMIN", "OFFICER", "PARENT"]))
):
    try:
        name = validate_name(name)
        guardian_name = validate_name(guardian_name)
        guardian_contact = validate_phone(guardian_contact)
        age = validate_age(age)

        gender = sanitize_text(gender).upper()
        if gender not in VALID_GENDERS:
            raise ValueError("Invalid gender")

        last_seen_area = sanitize_text(last_seen_area)

        datetime.strptime(last_seen_date, "%Y-%m-%d")

        description = sanitize_text(description) if description else None

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    image_bytes = await image.read()
    vector = extract_face_vector(image_bytes)

    if vector is None:
        raise HTTPException(status_code=400, detail="No face detected in image")

    parent_id = current_user.id if current_user.role == "PARENT" else None

    new_child = Child(
        name=name,
        gender=gender,
        age=age,
        last_seen_area=last_seen_area,
        last_seen_date=last_seen_date,
        description=description,
        guardian_name=guardian_name,
        guardian_contact=guardian_contact,
        registered_by=current_user.id,
        parent_id=parent_id,
        status="ACTIVE"
    )

    db.add(new_child)
    db.commit()
    db.refresh(new_child)

    vector_str = ",".join(map(str, vector.tolist()))

    embedding = Embedding(
        child_id=new_child.id,
        vector=vector_str
    )

    db.add(embedding)
    db.commit()

    return {
        "message": "Child registered successfully",
        "child_id": new_child.id
    }


# -------------------- List Children --------------------

@router.get("/")
def list_children(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["ADMIN", "OFFICER", "PARENT"]))
):
    if current_user.role == "PARENT":
        return db.query(Child).filter(Child.parent_id == current_user.id).all()
    return db.query(Child).all()


# -------------------- Update Child --------------------

@router.put("/{child_id}")
def edit_child(
    child_id: str,
    updated_data: ChildUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["ADMIN", "OFFICER", "PARENT"]))
):
    child = db.query(Child).filter(Child.id == child_id).first()

    if not child:
        raise HTTPException(status_code=404, detail="Child not found")

    # Parent can only edit their own child
    if current_user.role == "PARENT" and child.parent_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    for key, value in updated_data.dict(exclude_unset=True).items():
        setattr(child, key, value)

    db.commit()
    db.refresh(child)

    return {
        "message": "Child updated successfully",
        "child_id": child.id
    }


# -------------------- Update Photo --------------------

@router.put("/{child_id}/photo")
async def update_child_photo(
    child_id: str,
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["ADMIN", "OFFICER", "PARENT"]))
):
    child = db.query(Child).filter(Child.id == child_id).first()

    if not child:
        raise HTTPException(status_code=404, detail="Child not found")

    if current_user.role == "PARENT" and child.parent_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    image_bytes = await image.read()
    vector = extract_face_vector(image_bytes)

    if vector is None:
        raise HTTPException(status_code=400, detail="No face detected in image")

    embedding = db.query(Embedding).filter(Embedding.child_id == child.id).first()

    if embedding:
        embedding.vector = ",".join(map(str, vector.tolist()))
    else:
        embedding = Embedding(
            child_id=child.id,
            vector=",".join(map(str, vector.tolist()))
        )
        db.add(embedding)

    db.commit()

    return {"message": "Photo updated and embedding regenerated"}


# -------------------- Update Case Status --------------------

@router.put("/{child_id}/status")
def update_case_status(
    child_id: str,
    status: str = Body(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["ADMIN", "OFFICER"]))
):
    status = sanitize_text(status).upper()

    if status not in VALID_STATUS:
        raise HTTPException(status_code=400, detail="Invalid status")

    child = db.query(Child).filter(Child.id == child_id).first()

    if not child:
        raise HTTPException(status_code=404, detail="Child not found")

    child.status = status
    db.commit()

    return {
        "message": "Case status updated",
        "child_id": child.id,
        "new_status": child.status
    }


# -------------------- Delete Child --------------------

@router.delete("/{child_id}")
def delete_child(
    child_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["ADMIN"]))
):
    child = db.query(Child).filter(Child.id == child_id).first()

    if not child:
        raise HTTPException(status_code=404, detail="Child not found")

    db.query(Embedding).filter(Embedding.child_id == child.id).delete()

    db.delete(child)
    db.commit()

    return {"message": "Child record deleted successfully"}
