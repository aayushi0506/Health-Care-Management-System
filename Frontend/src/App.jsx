import { useState } from "react";
import {
  Menu,
  X,
  LayoutDashboard,
  CalendarDays,
  Users,
  Pill,
  FileText,
  ClipboardList,
  Clock,
  UserRound,
  LogOut,
} from "lucide-react";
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
import Profile from "./pages/Profile";
import Schedule from "./pages/Schedule";
import logo from "./assets/logo.png";

const MENUS = {
  doctor: [
    ["/doctor", "Dashboard", LayoutDashboard, true],
    ["/doctor/appointments", "Appointments", CalendarDays],
    ["/doctor/patients", "Patients", Users],
    ["/doctor/prescriptions", "Prescriptions", FileText],
    ["/doctor/records", "Medical Records", ClipboardList],
    ["/doctor/medicines", "Medicines", Pill],
    ["/doctor/schedule", "My Schedule", Clock],
    ["/doctor/profile", "Profile", UserRound],
  ],
  patient: [
    ["/patient", "Dashboard", LayoutDashboard, true],
    ["/patient/appointments", "Appointments", CalendarDays],
    ["/patient/prescriptions", "My Prescriptions", FileText],
    ["/patient/records", "My Medical Records", ClipboardList],
    ["/patient/medicines", "Find Medicines", Pill],
    ["/patient/profile", "Profile", UserRound],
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
      <header className="md:hidden shrink-0 h-16 bg-ink text-white flex items-center gap-3 px-4">
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="p-1 -ml-1">
          <Menu size={26} />
        </button>
        <img src={logo} alt="" className="w-11 h-11 rounded-full bg-white p-0.5" />
        <span className="font-semibold text-xl truncate">Harmony Medical Centre</span>
      </header>

      {open && <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-64 shrink-0 bg-ink text-white p-6 flex flex-col justify-between overflow-y-auto transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div>
          <div className="flex items-start justify-between mb-8 md:mb-10">
            <div className="flex flex-col gap-3">
              <img src={logo} alt="Harmony Logo" className="w-16 h-16 p-1 rounded-full bg-white shrink-0" />
              <h2 className="text-2xl font-semibold leading-tight">Harmony Medical Centre</h2>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="md:hidden p-1">
              <X size={24} />
            </button>
          </div>

          {MENUS[role].map((item) => {
            const [to, label, Icon, end] = item;
            return (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 mb-1 rounded-lg transition ${
                  isActive ? "bg-white/15 text-white font-medium" : "text-white/70 hover:bg-white/10"
                }`
              }
            >
              <Icon size={18} /> {label}
            </NavLink>
            );
          })}
        </div>

        <div className="mt-8 border-t border-white/15 pt-4">
          <p className="px-3 text-sm font-medium truncate">{role === "doctor" ? "Dr. " : ""}{sessionStorage.getItem("name")}</p>
          <p className="px-3 text-xs text-white/50 capitalize mb-2">{role}</p>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/70 hover:bg-white/10 transition"
          >
            <LogOut size={18} /> Log out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-h-0 p-4 sm:p-6 md:p-10 bg-canvas overflow-auto">
        <Outlet context={{ setUser }} />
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
        <Route path="schedule" element={<Schedule />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="/patient" element={guard("patient", <Layout role="patient" setUser={setUser} />)}>
        <Route index element={<PatientDashboard />} />
        <Route path="appointments" element={<Appointments role="patient" />} />
        <Route path="prescriptions" element={<PatientPrescriptions />} />
        <Route path="records" element={<Records role="patient" />} />
        <Route path="medicines" element={<Medicines role="patient" />} />
        <Route path="profile" element={<Profile />} />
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
