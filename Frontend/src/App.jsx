import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import DoctorDashboard from "./pages/DoctorDashboard";
import DoctorPrescriptions from "./pages/DoctorPrescriptions";
import PatientDashboard from "./pages/PatientDashboard";
import PatientPrescriptions from "./pages/PatientPrescriptions";
import Appointments from "./pages/Appointments";
import Records from "./pages/Records";
import Medicines from "./pages/Medicines";
import DoctorPatients from "./pages/DoctorPatients";
import logo from "./assets/logo.png";

const MENUS = {
  doctor: [
    ["/doctor", "Dashboard", true],
    ["/doctor/appointments", "Appointments"],
    ["/doctor/patients", "Patients"],
    ["/doctor/prescriptions", "Prescriptions"],
    ["/doctor/records", "Medical Records"],
    ["/doctor/medicines", "Medicines"],
  ],
  patient: [
    ["/patient", "Dashboard", true],
    ["/patient/appointments", "Appointments"],
    ["/patient/prescriptions", "My Prescriptions"],
    ["/patient/records", "My Medical Records"],
    ["/patient/medicines", "Find Medicines"],
  ],
};

function Layout({ role, setUser }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.clear();
    setUser(null);
    navigate("/");
  };

  return (
    <div className="flex h-screen">
      <div className="w-64 shrink-0 bg-[#0A0E27] text-white p-6 flex flex-col justify-between overflow-y-auto">
        <div>
          <div className="flex items-center gap-3 mb-10">
            <img src={logo} alt="Harmony Logo" className="w-16 h-16 p-1 rounded-full shadow" />
            <h2 className="text-lg font-bold">Harmony Medical Centre</h2>
          </div>

          {MENUS[role].map(([to, label, end]) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `block mb-4 hover:text-cyan-400 transition ${isActive ? "text-cyan-400 font-semibold" : ""}`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>

        <button onClick={handleLogout} className="bg-red-600 py-2 rounded hover:bg-red-700 transition">
          Logout
        </button>
      </div>

      <div className="flex-1 p-10 bg-gray-100 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}

function readSession() {
  const token = sessionStorage.getItem("token");
  const role = sessionStorage.getItem("role");
  return token && (role === "doctor" || role === "patient")
    ? { role, name: sessionStorage.getItem("name"), email: sessionStorage.getItem("email") }
    : null;
}

function AppRoutes() {
  const [user, setUser] = useState(readSession);

  const guard = (role, children) =>
    user?.role === role ? children : <Navigate to="/" replace />;

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={`/${user.role}`} replace /> : <Login setUser={setUser} />} />
      <Route path="/register" element={user ? <Navigate to={`/${user.role}`} replace /> : <Register />} />

      <Route path="/doctor" element={guard("doctor", <Layout role="doctor" setUser={setUser} />)}>
        <Route index element={<DoctorDashboard />} />
        <Route path="appointments" element={<Appointments role="doctor" />} />
        <Route path="patients" element={<DoctorPatients />} />
        <Route path="prescriptions" element={<DoctorPrescriptions />} />
        <Route path="records" element={<Records role="doctor" />} />
        <Route path="medicines" element={<Medicines role="doctor" />} />
      </Route>

      <Route path="/patient" element={guard("patient", <Layout role="patient" setUser={setUser} />)}>
        <Route index element={<PatientDashboard />} />
        <Route path="appointments" element={<Appointments role="patient" />} />
        <Route path="prescriptions" element={<PatientPrescriptions />} />
        <Route path="records" element={<Records role="patient" />} />
        <Route path="medicines" element={<Medicines role="patient" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
