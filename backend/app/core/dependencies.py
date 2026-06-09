from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session
from typing import Optional

from ..database import SessionLocal
from ..models.user import User
from .security import SECRET_KEY, ALGORITHM


# 🔥 auto_error=False allows optional authentication
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(
    token: Optional[str] = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    if token is None:
        return None  # 🔥 Allow unauthenticated access when optional

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

    user = db.query(User).filter(User.id == user_id).first()

    if user is None:
        raise HTTPException(status_code=401, detail="User not found")

    return user


def require_role(required_roles: list, optional: bool = False):
    def role_checker(
        current_user: Optional[User] = Depends(get_current_user)
    ):
        if current_user is None:
            if optional:
                return None
            raise HTTPException(status_code=401, detail="Not authenticated")

        if current_user.role not in required_roles:
            raise HTTPException(status_code=403, detail="Access forbidden")

        return current_user

    return role_checker
