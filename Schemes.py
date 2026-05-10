from pydantic import BaseModel, EmailStr
from datetime import date, time


# ✅ User Schemas
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    username: str
    password: str


# ✅ Booking Create Schema
class BookingCreate(BaseModel):
    date: date
    time: time


# ✅ Booking Response Schema (with user info)
class BookingResponse(BaseModel):
    id: int
    date: date
    time: time
    status: str = "confirmed"

    class Config:
        from_attributes = True