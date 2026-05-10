"""
Admin Management Script for Ticket Booking System
Usage:
    python create_admin.py              → create default admin
    python create_admin.py list         → list all users
    python create_admin.py promote <username>  → promote user to admin
    python create_admin.py demote <username>   → demote admin to user
    python create_admin.py delete <username>   → delete a user
"""

import sys
from Database import SessionLocal
from Models import User, Booking
from Auth import hash_password

db = SessionLocal()

DEFAULT_USERNAME = "admin"
DEFAULT_EMAIL    = "admin@ticketapp.com"
DEFAULT_PASSWORD = "admin123"


def create_default_admin():
    existing = db.query(User).filter(User.username == DEFAULT_USERNAME).first()
    if existing:
        if existing.role == "admin":
            print(f"ℹ️  User '{DEFAULT_USERNAME}' is already an admin.")
        else:
            existing.role = "admin"
            db.commit()
            print(f"✅ User '{DEFAULT_USERNAME}' promoted to admin role.")
    else:
        admin_user = User(
            username=DEFAULT_USERNAME,
            email=DEFAULT_EMAIL,
            password=hash_password(DEFAULT_PASSWORD),
            role="admin"
        )
        db.add(admin_user)
        db.commit()
        print(f"✅ Admin created  →  username: '{DEFAULT_USERNAME}'  |  password: '{DEFAULT_PASSWORD}'")


def list_users():
    users = db.query(User).all()
    if not users:
        print("⚠️  No users found in database.")
        return
    print(f"\n{'ID':<5} {'Username':<20} {'Email':<30} {'Role':<10} {'Bookings'}")
    print("-" * 75)
    for u in users:
        bookings = db.query(Booking).filter(Booking.user_id == u.id).count()
        print(f"{u.id:<5} {u.username:<20} {u.email:<30} {u.role:<10} {bookings}")
    print()


def promote_user(username):
    user = db.query(User).filter(User.username == username).first()
    if not user:
        print(f"❌ User '{username}' not found.")
        return
    if user.role == "admin":
        print(f"ℹ️  User '{username}' is already an admin.")
        return
    user.role = "admin"
    db.commit()
    print(f"✅ User '{username}' promoted to admin.")


def demote_user(username):
    user = db.query(User).filter(User.username == username).first()
    if not user:
        print(f"❌ User '{username}' not found.")
        return
    if user.username == DEFAULT_USERNAME:
        print(f"⛔ Cannot demote the default admin account.")
        return
    if user.role != "admin":
        print(f"ℹ️  User '{username}' is not an admin.")
        return
    user.role = "user"
    db.commit()
    print(f"✅ User '{username}' demoted to regular user.")


def delete_user(username):
    user = db.query(User).filter(User.username == username).first()
    if not user:
        print(f"❌ User '{username}' not found.")
        return
    if user.username == DEFAULT_USERNAME:
        print(f"⛔ Cannot delete the default admin account.")
        return
    confirm = input(f"⚠️  Delete user '{username}' and all their bookings? (yes/no): ")
    if confirm.lower() != "yes":
        print("Cancelled.")
        return
    db.query(Booking).filter(Booking.user_id == user.id).delete()
    db.delete(user)
    db.commit()
    print(f"✅ User '{username}' and their bookings deleted.")


def show_help():
    print(__doc__)


# ── Entry point ──────────────────────────────────────────────────────────────
args = sys.argv[1:]

if not args:
    create_default_admin()
elif args[0] == "list":
    list_users()
elif args[0] == "promote" and len(args) == 2:
    promote_user(args[1])
elif args[0] == "demote" and len(args) == 2:
    demote_user(args[1])
elif args[0] == "delete" and len(args) == 2:
    delete_user(args[1])
else:
    show_help()

db.close()
