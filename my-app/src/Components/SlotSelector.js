import { useState, useEffect } from "react";

function SlotSelector({ onSelect }) {
  const [date, setDate] = useState("");
  const [minDate, setMinDate] = useState("");
  const slots = ["09:00:00", "10:00:00", "11:00:00", "12:00:00", "13:00:00", "14:00:00", "15:00:00", "16:00:00", "17:00:00"];

  useEffect(() => {
    // Set minimum date to today
    const today = new Date().toISOString().split("T")[0];
    setMinDate(today);
  }, []);

  const handleSlotClick = (slot) => {
    if (!date) {
      alert("Please select a date first.");
      return;
    }

    const now = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(date);

    // Validate date is not in the past
    if (selectedDate < today) {
      alert("Cannot book tickets for past dates. Please select today or a future date.");
      return;
    }

    // If today is selected, validate slot time is not in the past
    if (selectedDate.toDateString() === now.toDateString()) {
      const [slotHour, slotMinute] = slot.split(":").map(Number);
      const slotTime = new Date();
      slotTime.setHours(slotHour, slotMinute, 0, 0);

      if (slotTime <= now) {
        const slotLabel = slot.slice(0, 5);
        const currentTime = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        alert(`Cannot book the ${slotLabel} slot. Current time is ${currentTime}. Please choose a future time slot.`);
        return;
      }
    }

    onSelect(date, slot);
  };

  return (
    <div className="slot-container">
      <input
        type="date"
        min={minDate}
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />
      <div className="slots-grid">
        {slots.map((slot) => (
          <button className="slot-btn" key={slot} onClick={() => handleSlotClick(slot)}>
            {slot.slice(0, 5)}
          </button>
        ))}
      </div>
    </div>
  );
}

export default SlotSelector;
