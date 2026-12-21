import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { errorMessage } from "../api";
import PasswordInput from "../components/PasswordInput";
import AuthShell from "../components/AuthShell";
import Alert from "../components/Alert";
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
      setSuccess("Account created. Taking you to login...");
      setTimeout(() => navigate("/"), 1200);
    } catch (err) {
      setError(errorMessage(err, "Error registering user"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute.">
      <form onSubmit={handleRegister} className="space-y-4">
        <Alert>{error}</Alert>
        <Alert kind="success">{success}</Alert>
        <input type="text" placeholder="Full name" value={form.name} className="input" onChange={update("name")} />
        <input type="email" placeholder="Email" autoComplete="email" value={form.email} className="input" onChange={update("email")} />
        <PasswordInput
          placeholder="Password (min 8 characters)"
          autoComplete="new-password"
          value={form.password}
          onChange={update("password")}
        />
        <select className="input" value={form.role} onChange={update("role")}>
          <option value="">I am a...</option>
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
        </select>
        {form.role === "doctor" && (
          <select className="input" value={form.specialization} onChange={update("specialization")}>
            <option value="">What kind of doctor are you?</option>
            {SPECIALIZATIONS.map((sp) => (
              <option key={sp} value={sp}>{sp}</option>
            ))}
          </select>
        )}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-sm text-ink/70">
        Already have an account?{" "}
        <Link to="/" className="text-brand font-medium hover:underline">Log in</Link>
      </p>
    </AuthShell>
  );
}

export default Register;
