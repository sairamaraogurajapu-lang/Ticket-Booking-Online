from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import Models as models
import Schemes as schemas
import Auth as auth
from Dependencies import get_db

router = APIRouter()

MAX_PASSWORD_BYTES = 72


@router.post("/register")
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):

    if db.query(models.User).filter(models.User.username == user.username).first():
        raise HTTPException(status_code=400, detail="Username already exists")

    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already exists")

    # 🔴 Prevent bcrypt crash
    if len(user.password.encode("utf-8")) > MAX_PASSWORD_BYTES:
        raise HTTPException(
            status_code=400,
            detail="Password too long (max 72 bytes)"
        )

    try:
        hashed = auth.hash_password(user.password)

        new_user = models.User(
            username=user.username,
            email=user.email,
            password=hashed
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return {"msg": "User created successfully"}

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/login")
def login(user: schemas.UserLogin, db: Session = Depends(get_db)):

    db_user = db.query(models.User).filter(
        models.User.username == user.username
    ).first()

    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    if not auth.verify_password(user.password, db_user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = auth.create_access_token({"id": db_user.id, "role": db_user.role})

    return {
        "access_token": token,
        "token_type": "bearer"
    }