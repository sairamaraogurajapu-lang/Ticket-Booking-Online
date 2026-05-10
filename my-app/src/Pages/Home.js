import SlotSelector from "../Components/SlotSelector";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  const book = async (date, time) => {
    if (!date) {
      alert("Please select a date first");
      return;
    }

    try {
      const res = await API.post("/book", {
        date: date,
        time: time,
      });

      alert("Ticket booked successfully ✅");
      console.log(res.data);

    } catch (err) {
      console.log(err.response?.data);

      if (err.response?.status === 401) {
        alert("Please login first.");
        navigate("/login");

      } else if (err.response?.status === 400) {
        alert("This slot is already booked. Please choose another.");

      } else if (err.response?.status === 422) {
        alert("Invalid date or time format. Please try again.");

      } else {
        alert(err.response?.data?.detail || "Booking failed. Please try again.");
      }
    }
  };

  return (
    <div className="page-container">
      <h2>Book a Ticket</h2>
      <SlotSelector onSelect={book} />
    </div>
  );
}

export default Home;