from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
import os

from .database import engine, Base, SessionLocal
from .models import child, embedding, alert
from .models.user import User
from .routes.children import router as children_router
from .routes.alerts import router as alerts_router
from .routes.stats import router as stats_router
from .routes.recognition import router as recognition_router
from .routes.video import router as video_router
from .routes.auth import router as auth_router
from .routes.users import router as users_router
from .routes.monitor import router as monitor_router
from .core.dependencies import require_role
from .core.security import hash_password

app = FastAPI(title="Lost Child Detection System")

# ------------------- CORS -------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------- Uploads Folder -------------------

os.makedirs("app/uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="app/uploads"), name="uploads")

# ------------------- Database -------------------

Base.metadata.create_all(bind=engine)

# ------------------- Default Admin Seeder -------------------

def create_default_admin():
    db: Session = SessionLocal()
    try:
        existing_admin = db.query(User).filter(User.role == "ADMIN").first()

        if not existing_admin:
            print("Creating default admin...")

            admin = User(
                name="Super Admin",
                email="admin@example.com",
                password_hash=hash_password("admin123"),
                role="ADMIN"
            )

            db.add(admin)
            db.commit()

            print("Default admin created.")
        else:
            print("Admin already exists.")

    finally:
        db.close()

@app.on_event("startup")
def startup_event():
    create_default_admin()

# ------------------- Routers -------------------

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(children_router)
app.include_router(recognition_router)
app.include_router(alerts_router)
app.include_router(monitor_router)
app.include_router(video_router)
app.include_router(stats_router)

# ------------------- Test Routes -------------------

@app.get("/")
def root():
    return {"message": "Lost Child Detection Backend Running"}

@app.get("/admin-only")
def admin_only(user=Depends(require_role(["ADMIN"]))):
    return {"message": f"Welcome Admin {user.name}"}
