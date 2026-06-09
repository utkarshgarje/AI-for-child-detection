from sqlalchemy import Column, String, DateTime, Boolean, Float
from sqlalchemy.sql import func
import uuid
from ..database import Base


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    
    child_id = Column(String, nullable=True)
    child_name = Column(String, nullable=True)

    source_type = Column(String)  # IMAGE / VIDEO / CCTV
    match_found = Column(Boolean)

    distance = Column(String)

    # 🔥 New Location Fields
    location_name = Column(String, nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
