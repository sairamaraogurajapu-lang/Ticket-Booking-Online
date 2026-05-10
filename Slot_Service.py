from datetime import time

def generate_slots():
    slots = []
    for hour in range(9, 18):  # 9 AM to 6 PM
        slots.append(time(hour, 0))
    return slots