import { useState, useEffect, useContext } from "react";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function AdminLogin() {
  const { login, token, role } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "admin",
    password: "admin123",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ If already logged in → go to dashboard
  useEffect(() => {
    if (token && role === "admin") {
      navigate("/admin", { replace: true });
    }
  }, [token, role, navigate]);

  const handleSubmit = async () => {
    setError("");

    if (!form.username || !form.password) {
      setError("Please enter username and password.");
      return;
    }

    setLoading(true);

    try {
      const res = await API.post(
        "/admin/login",
        new URLSearchParams({
          username: form.username,
          password: form.password,
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      const token = res.data.access_token;

      // ✅ Save token + role
      login(token, "admin");

      // ✅ Correct navigation (IMPORTANT)
      navigate("/admin", { replace: true });

    } catch (err) {
      const status = err.response?.status;

      if (status === 401) {
        setError("Invalid username or password.");
      } else if (status === 403) {
        setError("Not an admin account.");
      } else {
        setError("Login failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h2>Admin Login</h2>

      {error && <p className="error-msg">{error}</p>}

      <input
        placeholder="Username"
        value={form.username}
        onChange={(e) =>
          setForm({ ...form, username: e.target.value })
        }
      />

      <input
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={(e) =>
          setForm({ ...form, password: e.target.value })
        }
      />

      <button onClick={handleSubmit} disabled={loading}>
        {loading ? "Logging in..." : "Login"}
      </button>
    </div>
  );
}

export default AdminLogin;