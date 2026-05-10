import API from "../api/axios";

function BookingCard({ booking, onCancel }) {
  const handleCancel = async () => {
    if (!window.confirm("Cancel this ticket?")) return;
    try {
      await API.delete(`/cancel/${booking.id}`);
      onCancel(booking.id);
    } catch (err) {
      alert(err.response?.data?.detail || "Cancellation failed.");
    }
  };

  return (
    <div className="booking-card">
      <div>
        <p>📅 Date: {booking.date}</p>
        <p>🕐 Time: {booking.time}</p>
        <p>
          Status:{" "}
          <span className={`status-badge status-${booking.status}`}>
            {booking.status}
          </span>
        </p>
      </div>
      {booking.status === "confirmed" && (
        <button className="btn-cancel" onClick={handleCancel}>
          Cancel Ticket
        </button>
      )}
    </div>
  );
}

export default BookingCard;
