from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from Database import Base, engine
import User, Booking, Admin

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(User.router)
app.include_router(Booking.router)
app.include_router(Admin.router)

@app.get("/")
def home():
    return {"message": "Ticket Booking API Running"}
