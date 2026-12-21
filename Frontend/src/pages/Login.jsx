import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { errorMessage } from "../api";
import PasswordInput from "../components/PasswordInput";
import AuthShell from "../components/AuthShell";
import Alert from "../components/Alert";

function Login({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return setError("Please enter email and password");

    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      const { token, user } = data;

      sessionStorage.setItem("token", token);
      sessionStorage.setItem("role", user.role);
      sessionStorage.setItem("email", user.email);
      sessionStorage.setItem("name", user.name);

      setUser({ role: user.role, email: user.email, name: user.name });
      navigate(`/${user.role}`);
    } catch (err) {
      setError(errorMessage(err, "Unable to log in. Is the server running?"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to your account.">
      <form onSubmit={handleLogin} className="space-y-4">
        <Alert>{error}</Alert>
        <input
          type="email"
          placeholder="Email address"
          autoComplete="email"
          className="input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <PasswordInput
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p className="mt-6 text-sm text-ink/70">
        New here?{" "}
        <Link to="/register" className="text-brand font-medium hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export default Login;
