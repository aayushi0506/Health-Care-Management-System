import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import logo from "../assets/logo.png";

function Login({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) {
      return setError("Please enter email and password");
    }

    setError("");
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/login",
        { email, password }
      );

      // ✅ STORE REQUIRED DATA
      localStorage.setItem("role", res.data.role.toLowerCase());
      localStorage.setItem("email", res.data.email);
      localStorage.setItem("name", res.data.name);

      if (setUser) {
        setUser({
          role: res.data.role.toLowerCase(),
          email: res.data.email,
          name: res.data.name,
        });
      }

      alert(`Welcome back, ${res.data.name}! 🎉`);

      // ✅ Role-based navigation
      if (res.data.role.toLowerCase() === "doctor") {
        navigate("/doctor");
      } else {
        navigate("/patient");
      }

    } catch (err) {
      console.error("Login Error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700">
      <div className="bg-white p-10 rounded-3xl shadow-2xl w-96 text-center">

        <div className="flex justify-center mb-4">
          <img src={logo} alt="Logo" className="w-24" />
        </div>

        <h2 className="text-3xl font-bold mb-1 text-[#0A0E27]">
          Harmony Medical Centre
        </h2>
        <p className="text-gray-500 mb-6 text-sm">
          Secure Healthcare Portal
        </p>

        {error && (
          <div className="bg-red-100 text-red-600 p-2 rounded-lg mb-4 text-sm font-medium">
            {error}
          </div>
        )}

        <input
          type="email"
          placeholder="Email Address"
          className="w-full border border-gray-300 p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full border border-gray-300 p-3 rounded-lg mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-[#0A0E27] text-white py-3 rounded-lg font-bold hover:bg-blue-900 transition duration-300 shadow-lg disabled:bg-gray-400"
        >
          {loading ? "Verifying..." : "Login"}
        </button>

        <p className="mt-6 text-sm text-gray-600">
          Don’t have an account?{" "}
          <Link
            to="/register"
            className="text-blue-600 font-semibold hover:underline"
          >
            Register here
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Login;