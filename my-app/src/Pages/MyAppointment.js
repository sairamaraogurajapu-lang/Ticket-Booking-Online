import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import BookingCard from "../Components/BookingCard";

function MyAppointments() {
  const [data, setData] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    API.get("/my-bookings")
      .then((res) => setData(res.data))
      .catch((err) => {
        if (err.response?.status === 401 || !localStorage.getItem("token")) {
          navigate("/login");
        } else {
          setError("Failed to load tickets. Please try again.");
        }
      });
  }, [navigate]);

  const handleCancel = (cancelledId) => {
    setData((prev) =>
      prev.map((b) =>
        b.id === cancelledId ? { ...b, status: "cancelled" } : b
      )
    );
  };

  return (
    <div className="appointments-container">
      <h2>My Tickets</h2>
      {error && <p className="error-msg">{error}</p>}
      {!error && data.length === 0 && <p className="empty-msg">No tickets booked yet.</p>}
      {data.map((b) => (
        <BookingCard key={b.id} booking={b} onCancel={handleCancel} />
      ))}
    </div>
  );
}

export default MyAppointments;
