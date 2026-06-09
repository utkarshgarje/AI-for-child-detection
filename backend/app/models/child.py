from sqlalchemy import Column, String, Integer, DateTime, ForeignKey
from sqlalchemy.sql import func
import uuid
from ..database import Base


class Child(Base):
    __tablename__ = "children"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    gender = Column(String, nullable=False)
    age = Column(Integer, nullable=False)
    photo_path = Column(String, nullable=True)

    last_seen_area = Column(String, nullable=False)
    last_seen_date = Column(String, nullable=False)

    description = Column(String, nullable=True)

    guardian_name = Column(String, nullable=False)
    guardian_contact = Column(String, nullable=False)

    status = Column(String, default="ACTIVE")

    registered_by = Column(String, ForeignKey("users.id"))
    parent_id = Column(String, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
