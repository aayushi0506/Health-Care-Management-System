import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { errorMessage } from "../api";
import logo from "../assets/logo.png";
import PasswordInput from "../components/PasswordInput";
import { SPECIALIZATIONS } from "../specializations";

function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "", specialization: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    const { name, email, password, role, specialization } = form;
    if ([name, email, password, role].some((v) => !v.trim())) return setError("Please fill all fields");
    if (role === "doctor" && !specialization) return setError("Please select your specialization");
    if (form.password.length < 8) return setError("Password must be at least 8 characters");

    setLoading(true);
    try {
      await api.post("/auth/register", {
        name,
        email,
        password,
        role,
        ...(role === "doctor" ? { specialization } : {}),
      });
      setSuccess("Registration successful! Redirecting to login...");
      setTimeout(() => navigate("/"), 1200);
    } catch (err) {
      setError(errorMessage(err, "Error registering user"));
    } finally {
      setLoading(false);
    }
  };

  const input = "w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-8">
      <form onSubmit={handleRegister} className="bg-white p-6 sm:p-10 rounded-2xl shadow-xl w-full max-w-sm text-center">
        <img src={logo} alt="Logo" className="w-20 mx-auto mb-4" />
        <h2 className="text-3xl font-bold mb-6">Register Account</h2>

        {error && <div className="bg-red-100 text-red-600 p-2 rounded-lg mb-4 text-sm">{error}</div>}
        {success && <div className="bg-green-100 text-green-700 p-2 rounded-lg mb-4 text-sm">{success}</div>}

        <div className="space-y-4">
          <input type="text" placeholder="Full Name" value={form.name} className={input} onChange={update("name")} />
          <input type="email" placeholder="Email" autoComplete="email" value={form.email} className={input} onChange={update("email")} />
          <PasswordInput placeholder="Password (min 8 characters)" autoComplete="new-password" value={form.password} className={input} onChange={update("password")} />
          <select className={input} value={form.role} onChange={update("role")}>
            <option value="">Select Role</option>
            <option value="doctor">Doctor</option>
            <option value="patient">Patient</option>
          </select>
          {form.role === "doctor" && (
            <select className={input} value={form.specialization} onChange={update("specialization")}>
              <option value="">What kind of doctor are you?</option>
              {SPECIALIZATIONS.map((sp) => (
                <option key={sp} value={sp}>{sp}</option>
              ))}
            </select>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0A0E27] text-white py-3 rounded-lg font-bold hover:bg-slate-800 transition-colors shadow-lg disabled:bg-gray-400"
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </div>

        <p className="mt-6 text-sm text-gray-600">
          Already have an account?{" "}
          <Link to="/" className="text-blue-600 font-medium hover:underline">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
