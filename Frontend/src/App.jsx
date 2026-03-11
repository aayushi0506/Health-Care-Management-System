import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { useEffect, useState } from "react";

import DoctorPrescriptions from "./pages/DoctorPrescriptions";
import PatientPrescriptions from "./pages/PatientPrescriptions";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DoctorDashboard from "./pages/DoctorDashboard";
import PatientDashboard from "./pages/PatientDashboard";

import logo from "./assets/logo.png";

/* =======================
   LAYOUT COMPONENT
======================= */

function Layout({ role, setUser }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    navigate("/");
  };

  return (
    <div className="flex h-screen">
      {/* SIDEBAR */}
      <div className="w-64 bg-[#0A0E27] text-white p-6 flex flex-col justify-between">
        <div>
          {/* Logo + Name */}
          <div className="flex items-center gap-3 mb-10">
            <img
              src={logo}
              alt="Harmony Logo"
              className="w-16 h-16 p-1 rounded-full shadow"
            />
            <h2 className="text-lg font-bold">
              Harmony Medical Centre
            </h2>
          </div>

          {/* DOCTOR MENU */}
          {role === "doctor" && (
            <>
              <Link to="/doctor" className="block mb-4 hover:text-cyan-400 transition">
                Dashboard
              </Link>
              <Link to="/doctor/appointments" className="block mb-4 hover:text-cyan-400 transition">
                My Appointments
              </Link>
              <Link to="/doctor/patients" className="block mb-4 hover:text-cyan-400 transition">
                Patients
              </Link>
              <Link to="/doctor/prescriptions" className="block mb-4 hover:text-cyan-400 transition">
                Prescriptions
              </Link>
              <Link to="/doctor/records" className="block mb-4 hover:text-cyan-400 transition">
                Medical Records
              </Link>
            </>
          )}

          {/* PATIENT MENU */}
          {role === "patient" && (
            <>
              <Link to="/patient" className="block mb-4 hover:text-cyan-400 transition">
                Dashboard
              </Link>
              <Link to="/patient/prescriptions" className="block mb-4 hover:text-cyan-400 transition">
                My Prescriptions
              </Link>
              <Link to="/patient/records" className="block mb-4 hover:text-cyan-400 transition">
                My Medical Records
              </Link>
            </>
          )}
        </div>

        {/* LOGOUT */}
        <button
          onClick={handleLogout}
          className="bg-red-600 py-2 rounded hover:bg-red-700 transition"
        >
          Logout
        </button>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 p-10 bg-gray-100 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}

/* =======================
   ROUTES
======================= */

function AppRoutes() {
  const [user, setUser] = useState(null);

  // Auto login on refresh
  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token && role) {
      setUser({ role });
    }
  }, []);

  return (
    <Routes>
      {/* LOGIN */}
      <Route
        path="/"
        element={
          user ? (
            <Navigate to={`/${user.role}`} />
          ) : (
            <Login setUser={setUser} />
          )
        }
      />

      {/* REGISTER */}
      <Route path="/register" element={<Register />} />

      {/* DOCTOR ROUTES */}
      <Route
        path="/doctor"
        element={
          user?.role === "doctor" ? (
            <Layout role="doctor" setUser={setUser} />
          ) : (
            <Navigate to="/" />
          )
        }
      >
        <Route index element={<DoctorDashboard />} />
        <Route path="appointments" element={<h1>My Appointments</h1>} />
        <Route path="patients" element={<h1>Patients List</h1>} />
        {/* ✅ FIXED */}
        <Route path="prescriptions" element={<DoctorPrescriptions />} />
        <Route path="records" element={<h1>All Patients Medical Records</h1>} />
      </Route>

      {/* PATIENT ROUTES */}
      <Route
        path="/patient"
        element={
          user?.role === "patient" ? (
            <Layout role="patient" setUser={setUser} />
          ) : (
            <Navigate to="/" />
          )
        }
      >
        <Route index element={<PatientDashboard />} />
        {/* ✅ FIXED */}
        <Route path="prescriptions" element={<PatientPrescriptions />} />
        <Route path="records" element={<h1>My Medical Records</h1>} />
      </Route>
    </Routes>
  );
}

/* =======================
   MAIN APP
======================= */

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}