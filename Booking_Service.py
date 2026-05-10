from sqlalchemy.orm import Session
from Models import Booking


# ✅ Check slot availability (improved logic)
def is_slot_available(db: Session, date, time):
    existing = db.query(Booking).filter(
        Booking.date == date,
        Booking.time == time,
        Booking.status != "cancelled"   # allows reuse only if cancelled
    ).first()

    return existing is None


# ✅ Create booking
def create_booking(db: Session, user_id, date, time):
    new_booking = Booking(
        user_id=user_id,
        date=date,
        time=time,
        status="confirmed"
    )

    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)

    return new_booking


# ✅ Get booking by ID
def get_booking(db: Session, booking_id: int):
    return db.query(Booking).filter(Booking.id == booking_id).first()


# ✅ Cancel booking
def cancel_booking(db: Session, booking: Booking):
    if booking.status == "cancelled":
        return {
            "msg": "Ticket already cancelled",
            "booking_id": booking.id
        }

    booking.status = "cancelled"
    db.commit()
    db.refresh(booking)

    return {
        "msg": "Ticket cancelled successfully",
        "booking_id": booking.id
    }