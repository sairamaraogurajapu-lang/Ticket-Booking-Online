import sqlite3

conn = sqlite3.connect("./Appointment.db")
cursor = conn.cursor()

# Check if status column already exists
cursor.execute("PRAGMA table_info(bookings)")
columns = [col[1] for col in cursor.fetchall()]

if "status" not in columns:
    cursor.execute("ALTER TABLE bookings ADD COLUMN status TEXT NOT NULL DEFAULT 'confirmed'")
    conn.commit()
    print("✅ Migration done: 'status' column added to bookings table.")
else:
    print("ℹ️ Column 'status' already exists. No changes made.")

conn.close()
