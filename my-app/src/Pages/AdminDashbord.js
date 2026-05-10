import { useEffect, useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";
import { AuthContext } from "../context/AuthContext";

function AdminDashboard() {
  const { token, role, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [cancellations, setCancellations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");

  // Not admin → show login prompt
  if (!token || role !== "admin") {
    return (
      <div className="admin-login-prompt">
        <div className="prompt-card">
          <div className="prompt-icon">🔐</div>
          <h2>Admin Access Required</h2>
          <p>You need to login with admin credentials to view this page.</p>
          <div className="credentials-hint">
            <p><strong>Username:</strong> admin</p>
            <p><strong>Password:</strong> admin123</p>
          </div>
          <Link to="/admin-login">
            <button className="btn-primary">Login as Admin</button>
          </Link>
        </div>
      </div>
    );
  }

  const handleAdminLogout = () => {
    logout();
    navigate("/admin-login");
  };

  const loadTab = async (tab) => {
    setActiveTab(tab);
    setLoading(true);
    try {
      if (tab === "dashboard") {
        const [statsRes, bookingsRes] = await Promise.all([
          API.get("/admin/stats"),
          API.get("/admin/all-bookings"),
        ]);
        setStats(statsRes.data);
        setBookings(bookingsRes.data);
      } else if (tab === "bookings") {
        const res = await API.get("/admin/all-bookings");
        setBookings(res.data);
      } else if (tab === "users") {
        const res = await API.get("/admin/users");
        setUsers(res.data);
      } else if (tab === "cancellations") {
        const res = await API.get("/admin/cancellations");
        setCancellations(res.data);
      }
    } catch (err) {
      if (err.response?.status === 401) navigate("/admin-login");
    } finally {
      setLoading(false);
    }
  };

  // Load dashboard on mount
  useEffect(() => { loadTab("dashboard"); }, []); // eslint-disable-line

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this ticket?")) return;
    try {
      await API.delete(`/admin/cancel/${id}`);
      setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status: "cancelled" } : b));
      setCancellations((prev) => prev.map((b) => b.id === id ? { ...b, status: "cancelled" } : b));
    } catch (err) {
      alert(err.response?.data?.detail || "Cancellation failed.");
    }
  };

  const filteredBookings = bookings.filter((b) =>
    b.username?.toLowerCase().includes(filter.toLowerCase()) ||
    b.email?.toLowerCase().includes(filter.toLowerCase()) ||
    b.date?.includes(filter)
  );

  return (
    <div className="admin-layout">

      {/* ── Sidebar ── */}
      <aside className="admin-sidebar">
        <div className="sidebar-brand">🎟️ Admin Panel</div>
        <nav className="sidebar-nav">
          {[
            { key: "dashboard",     icon: "📊", label: "Dashboard"         },
            { key: "bookings",      icon: "🎫", label: "Booking Records"   },
            { key: "users",         icon: "👥", label: "User Management"   },
            { key: "cancellations", icon: "❌", label: "Cancellations"     },
          ].map((item) => (
            <button
              key={item.key}
              className={`sidebar-btn ${activeTab === item.key ? "active" : ""}`}
              onClick={() => loadTab(item.key)}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>
        <button className="sidebar-logout" onClick={handleAdminLogout}>🚪 Logout</button>
      </aside>

      {/* ── Main Content ── */}
      <main className="admin-main">

        {loading && <p className="empty-msg">Loading...</p>}

        {/* ── DASHBOARD ── */}
        {!loading && activeTab === "dashboard" && (
          <>
            <h2 className="admin-page-title">Dashboard Overview</h2>

            <div className="admin-stats">
              <div className="stat-card">
                <span className="stat-number">{stats?.total_bookings ?? 0}</span>
                <span className="stat-label">Total Bookings</span>
              </div>
              <div className="stat-card" style={{ background: "#fff8e1" }}>
                <span className="stat-number" style={{ color: "#f57f17" }}>{stats?.today_bookings ?? 0}</span>
                <span className="stat-label">Bookings Today</span>
              </div>
              <div className="stat-card stat-confirmed">
                <span className="stat-number">{stats?.confirmed ?? 0}</span>
                <span className="stat-label">Confirmed</span>
              </div>
              <div className="stat-card stat-cancelled">
                <span className="stat-number">{stats?.cancelled ?? 0}</span>
                <span className="stat-label">Cancellations</span>
              </div>
              <div className="stat-card" style={{ background: "#ede7f6" }}>
                <span className="stat-number" style={{ color: "#6a1b9a" }}>{stats?.total_users ?? 0}</span>
                <span className="stat-label">Registered Users</span>
              </div>
            </div>

            <h3 className="section-subtitle">Recent Bookings</h3>
            <BookingTable data={bookings.slice(0, 5)} onCancel={handleCancel} />
          </>
        )}

        {/* ── BOOKING RECORDS ── */}
        {!loading && activeTab === "bookings" && (
          <>
            <h2 className="admin-page-title">Booking Records</h2>
            <input
              className="admin-search"
              placeholder="🔍 Filter by username, email or date..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            <BookingTable data={filteredBookings} onCancel={handleCancel} />
          </>
        )}

        {/* ── USER MANAGEMENT ── */}
        {!loading && activeTab === "users" && (
          <>
            <h2 className="admin-page-title">User Management</h2>
            {users.length === 0 ? (
              <p className="empty-msg">No registered users found.</p>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Total Bookings</th>
                    <th>Confirmed</th>
                    <th>Cancelled</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={u.id}>
                      <td>{i + 1}</td>
                      <td>👤 {u.username}</td>
                      <td>{u.email}</td>
                      <td>{u.total_bookings}</td>
                      <td><span className="status-badge status-confirmed">{u.confirmed}</span></td>
                      <td><span className="status-badge status-cancelled">{u.cancelled}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}

        {/* ── CANCELLATIONS ── */}
        {!loading && activeTab === "cancellations" && (
          <>
            <h2 className="admin-page-title">Cancellation Records</h2>
            {cancellations.length === 0 ? (
              <p className="empty-msg">No cancellations found.</p>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {cancellations.map((b, i) => (
                    <tr key={b.id}>
                      <td>{i + 1}</td>
                      <td>👤 {b.username}</td>
                      <td>{b.email}</td>
                      <td>📅 {b.date}</td>
                      <td>🕐 {b.time?.slice(0, 5)}</td>
                      <td><span className="status-badge status-cancelled">{b.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}

      </main>
    </div>
  );
}

// Reusable booking table component
function BookingTable({ data, onCancel }) {
  if (data.length === 0) return <p className="empty-msg">No tickets found.</p>;
  return (
    <table className="admin-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Username</th>
          <th>Email</th>
          <th>Date</th>
          <th>Time</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        {data.map((b, i) => (
          <tr key={b.id}>
            <td>{i + 1}</td>
            <td>👤 {b.username}</td>
            <td>{b.email}</td>
            <td>📅 {b.date}</td>
            <td>🕐 {b.time?.slice(0, 5)}</td>
            <td>
              <span className={`status-badge status-${b.status}`}>{b.status}</span>
            </td>
            <td>
              {b.status === "confirmed" ? (
                <button className="btn-cancel" onClick={() => onCancel(b.id)}>Cancel</button>
              ) : (
                <span className="cancelled-text">—</span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default AdminDashboard;
