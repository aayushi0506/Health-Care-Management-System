import { useState } from "react";
import { Menu, X } from "lucide-react";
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
  const [open, setOpen] = useState(false); // mobile menu drawer

  const handleLogout = () => {
    sessionStorage.clear();
    setUser(null);
    navigate("/");
  };

  return (
    <div className="flex flex-col md:flex-row h-[100dvh]">
      {/* Top bar: phones and small tablets only */}
      <header className="md:hidden shrink-0 h-14 bg-[#0A0E27] text-white flex items-center gap-3 px-4">
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="p-1 -ml-1">
          <Menu size={26} />
        </button>
        <img src={logo} alt="" className="w-8 h-8 rounded-full bg-white p-0.5" />
        <span className="font-semibold truncate">Harmony Medical Centre</span>
      </header>

      {open && <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-64 shrink-0 bg-[#0A0E27] text-white p-6 flex flex-col justify-between overflow-y-auto transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div>
          <div className="flex items-center justify-between mb-8 md:mb-10">
            <div className="flex items-center gap-3">
              <img src={logo} alt="Harmony Logo" className="w-14 h-14 md:w-16 md:h-16 p-1 rounded-full shadow" />
              <h2 className="text-lg font-bold">Harmony Medical Centre</h2>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="md:hidden p-1">
              <X size={24} />
            </button>
          </div>

          {MENUS[role].map(([to, label, end]) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block py-2 mb-2 hover:text-cyan-400 transition ${isActive ? "text-cyan-400 font-semibold" : ""}`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>

        <button onClick={handleLogout} className="bg-red-600 py-2 rounded hover:bg-red-700 transition mt-8">
          Logout
        </button>
      </aside>

      <main className="flex-1 min-h-0 p-4 sm:p-6 md:p-10 bg-gray-100 overflow-auto">
        <Outlet />
      </main>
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
