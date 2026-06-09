from .database import SessionLocal
from .models.user import User
from .core.security import hash_password

db = SessionLocal()

admin = User(
    name="Super Admin",
    email="admin@example.com",
    password_hash=hash_password("admin123"),
    role="ADMIN"
)

db.add(admin)
db.commit()
db.close()

print("Admin created successfully")
