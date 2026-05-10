from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import date
from Models import Booking, User
from Dependencies import get_db, get_current_user
from Auth import verify_password, create_access_token, hash_password

router = APIRouter(prefix="/admin", tags=["Admin"])


def require_admin(user=Depends(get_current_user)):
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


@router.post("/setup")
def setup_admin(db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.username == "admin").first()
    if existing:
        existing.role = "admin"
        existing.password = hash_password("admin123")
        db.commit()
        return {"message": "Admin account updated."}
    admin_user = User(
        username="admin",
        email="admin@ticketapp.com",
        password=hash_password("admin123"),
        role="admin"
    )
    db.add(admin_user)
    db.commit()
    return {"message": "Admin account created."}


@router.post("/login")
def admin_login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Not an admin account")
    token = create_access_token({"id": user.id, "role": user.role})
    return {"access_token": token, "token_type": "bearer"}


@router.get("/stats")
def get_stats(db: Session = Depends(get_db), user=Depends(require_admin)):
    today = date.today()
    total = db.query(Booking).count()
    today_bookings = db.query(Booking).filter(Booking.date == today).count()
    confirmed = db.query(Booking).filter(Booking.status == "confirmed").count()
    cancelled = db.query(Booking).filter(Booking.status == "cancelled").count()
    total_users = db.query(User).filter(User.role == "user").count()
    return {
        "total_bookings": total,
        "today_bookings": today_bookings,
        "confirmed": confirmed,
        "cancelled": cancelled,
        "total_users": total_users,
    }


@router.get("/all-bookings")
def all_bookings(db: Session = Depends(get_db), user=Depends(require_admin)):
    bookings = db.query(Booking).order_by(Booking.date.desc(), Booking.time.desc()).all()
    return [
        {
            "id": b.id,
            "date": b.date,
            "time": b.time,
            "status": b.status,
            "username": b.user.username,
            "email": b.user.email,
        }
        for b in bookings
    ]


@router.get("/cancellations")
def get_cancellations(db: Session = Depends(get_db), user=Depends(require_admin)):
    bookings = db.query(Booking).filter(Booking.status == "cancelled").order_by(Booking.date.desc()).all()
    return [
        {
            "id": b.id,
            "date": b.date,
            "time": b.time,
            "status": b.status,
            "username": b.user.username,
            "email": b.user.email,
        }
        for b in bookings
    ]


@router.get("/users")
def get_users(db: Session = Depends(get_db), user=Depends(require_admin)):
    users = db.query(User).filter(User.role == "user").all()
    return [
        {
            "id": u.id,
            "username": u.username,
            "email": u.email,
            "total_bookings": len(u.bookings),
            "confirmed": sum(1 for b in u.bookings if b.status == "confirmed"),
            "cancelled": sum(1 for b in u.bookings if b.status == "cancelled"),
        }
        for u in users
    ]


@router.delete("/cancel/{booking_id}")
def cancel_booking(booking_id: int, db: Session = Depends(get_db), user=Depends(require_admin)):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Ticket not found")
    if booking.status == "cancelled":
        raise HTTPException(status_code=400, detail="Ticket already cancelled")
    booking.status = "cancelled"
    db.commit()
    return {"message": "Ticket cancelled successfully"}
