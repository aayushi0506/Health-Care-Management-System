import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { errorMessage } from "../api";
import logo from "../assets/logo.png";
import PasswordInput from "../components/PasswordInput";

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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 px-4 py-8">
      <form onSubmit={handleLogin} className="bg-white p-6 sm:p-10 rounded-3xl shadow-2xl w-full max-w-sm text-center">
        <div className="flex justify-center mb-4">
          <img src={logo} alt="Logo" className="w-24" />
        </div>
        <h2 className="text-3xl font-bold mb-1 text-[#0A0E27]">Harmony Medical Centre</h2>
        <p className="text-gray-500 mb-6 text-sm">Secure Healthcare Portal</p>

        {error && (
          <div className="bg-red-100 text-red-600 p-2 rounded-lg mb-4 text-sm font-medium">{error}</div>
        )}

        <input
          type="email"
          placeholder="Email Address"
          autoComplete="email"
          className="w-full border border-gray-300 p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div className="mb-6">
          <PasswordInput
            placeholder="Password"
            autoComplete="current-password"
            className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#0A0E27] text-white py-3 rounded-lg font-bold hover:bg-blue-900 transition duration-300 shadow-lg disabled:bg-gray-400"
        >
          {loading ? "Verifying..." : "Login"}
        </button>

        <p className="mt-6 text-sm text-gray-600">
          Don’t have an account?{" "}
          <Link to="/register" className="text-blue-600 font-semibold hover:underline">
            Register here
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
