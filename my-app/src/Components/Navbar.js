import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function Navbar() {
  const { token, role, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      {role !== "admin" && <Link to="/">Home</Link>}
      {role !== "admin" && <Link to="/my">My Tickets</Link>}
      {role === "admin" && <Link to="/admin">Admin</Link>}
      {token ? (
        <button className="nav-logout-btn" onClick={handleLogout}>Logout</button>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  );
}

export default Navbar;
