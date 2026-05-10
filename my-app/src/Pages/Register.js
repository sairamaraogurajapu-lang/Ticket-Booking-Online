import { useState } from "react";
import API from "../api/axios";
import { useNavigate, Link } from "react-router-dom";

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    try {
      await API.post("/register", form);
      navigate("/login");
    } catch (err) {
      const msg = err.response?.data?.detail;
      if (Array.isArray(msg)) {
        setError(msg.map((e) => e.msg).join(", "));
      } else {
        setError(msg || "Registration failed. Please try again.");
      }
    }
  };

  return (
    <div className="page-container">
      <h2>Register</h2>
      {error && <p className="error-msg">{error}</p>}
      <div className="form-group">
        <input placeholder="Username" onChange={(e) => setForm({ ...form, username: e.target.value })} />
        <input placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" placeholder="Password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
      </div>
      <button className="btn-primary" onClick={handleSubmit}>Register</button>
      <p className="register-link">Already have an account? <Link to="/login">Login here</Link></p>
    </div>
  );
}

export default Register;
