import { useState, useEffect, useContext } from "react";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const { login, token, role } = useContext(AuthContext);
  const navigate = useNavigate();
  const [tab, setTab] = useState("user"); // "user" | "admin"
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // If already logged in redirect to correct page
  useEffect(() => {
    if (token && role === "admin") navigate("/admin", { replace: true });
    else if (token && role === "user")  navigate("/",      { replace: true });
  }, [token, role, navigate]);

  // Reset form and error when switching tabs
  const switchTab = (t) => {
    setTab(t);
    setError("");
    setForm({ username: t === "admin" ? "admin" : "", password: t === "admin" ? "admin123" : "" });
  };

  const handleSubmit = async () => {
    setError("");
    if (!form.username || !form.password) {
      setError("Please enter username and password.");
      return;
    }
    setLoading(true);
    try {
      if (tab === "user") {
        const res = await API.post("/login", form);
        login(res.data.access_token);
        window.location.href = "/";
      } else {
        const res = await API.post(
          "/admin/login",
          new URLSearchParams({ username: form.username, password: form.password }),
          { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
        );
        login(res.data.access_token);
        window.location.href = "/admin";
      }
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.detail;
      if (status === 401) setError("Invalid username or password.");
      else if (status === 403) setError("This account does not have admin privileges.");
      else if (status === 404) setError("User not found.");
      else setError(msg || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h2>{tab === "user" ? "User Login" : "Admin Login"}</h2>

      {/* Tab Toggle */}
      <div className="login-tabs">
        <button
          className={`tab-btn ${tab === "user" ? "tab-active" : ""}`}
          onClick={() => switchTab("user")}
        >
          👤 User
        </button>
        <button
          className={`tab-btn ${tab === "admin" ? "tab-active" : ""}`}
          onClick={() => switchTab("admin")}
        >
          🔐 Admin
        </button>
      </div>

      {error && <p className="error-msg">{error}</p>}

      <div className="form-group">
        <input
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
      </div>

      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? "Logging in..." : tab === "user" ? "Login" : "Login as Admin"}
      </button>

      {tab === "user" && (
        <p className="register-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      )}
    </div>
  );
}

export default Login;
