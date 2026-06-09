from sqlalchemy import Column, String, ForeignKey
import uuid
from ..database import Base


class Embedding(Base):
    __tablename__ = "embeddings"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    child_id = Column(String, ForeignKey("children.id"))
    vector = Column(String)  # Store as comma-separated string
