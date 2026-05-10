import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "./context/AuthContext";
import Navbar from "./Components/Navbar";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import Home from "./Pages/Home";
import MyAppointments from "./Pages/MyAppointment";
import AdminDashboard from "./Pages/AdminDashbord";
import "./App.css";

function Layout() {
  const { token, role } = useContext(AuthContext);
  const location = useLocation();

  const isAuthPage =
    location.pathname === "/login" ||
    location.pathname === "/register";

  const isAdminPage = location.pathname === "/admin";

  return (
    <>
      {token && !isAuthPage && !isAdminPage && <Navbar />}
      <Routes>
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/"   element={token && role === "user"  ? <Home />           : <Navigate to="/login" />} />
        <Route path="/my" element={token && role === "user"  ? <MyAppointments /> : <Navigate to="/login" />} />
        <Route path="/admin" element={token && role === "admin" ? <AdminDashboard /> : <Navigate to="/login" />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

export default App;
