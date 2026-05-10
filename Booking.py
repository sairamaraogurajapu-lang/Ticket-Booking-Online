from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from Schemes import BookingCreate, BookingResponse
import Booking_Service as booking_service
from Dependencies import get_db, get_current_user

router = APIRouter()


@router.post("/book", response_model=BookingResponse)
def book_ticket(
    booking: BookingCreate,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    if not booking_service.is_slot_available(db, booking.date, booking.time):
        raise HTTPException(status_code=400, detail="Slot already booked. Please choose another time.")
    return booking_service.create_booking(db, user.id, booking.date, booking.time)


@router.get("/my-bookings", response_model=List[BookingResponse])
def my_bookings(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    return user.bookings


@router.delete("/cancel/{booking_id}")
def cancel_ticket(
    booking_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    booking = booking_service.get_booking(db, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Ticket not found")
    if booking.user_id != user.id:
        raise HTTPException(status_code=403, detail="Not authorized to cancel this ticket")
    if booking.status == "cancelled":
        raise HTTPException(status_code=400, detail="Ticket already cancelled")
    return booking_service.cancel_booking(db, booking)
