import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState(""); // ✅ Added
  const [role, setRole] = useState("");
  const navigate = useNavigate();

  const handleRegister = async () => {
    // ✅ Validation check
    if (!name || !email || !password || !role) {
      return alert("Please fill all fields");
    }

    try {
      const response = await axios.post("http://localhost:5000/api/register", {
        name,
        email,
        password, // ✅ Sending password
        role,
      });

      alert(response.data.message || "Registration successful! ✅");

      // Clear fields
      setName("");
      setEmail("");
      setPassword("");
      setRole("");

      navigate("/"); // Redirect to login
    } catch (err) {
      console.error("Registration Error:", err.response?.data || err.message);
      const errorMessage =
        err.response?.data?.message || "Error registering user";
      alert(errorMessage);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-r from-blue-600 to-cyan-500">
      <div className="bg-white p-10 rounded-2xl shadow-xl w-96 text-center">
        <img src={logo} alt="Logo" className="w-20 mx-auto mb-4" />
        <h2 className="text-3xl font-bold mb-6">Register Account</h2>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            onChange={(e) => setEmail(e.target.value)}
          />

          {/* ✅ PASSWORD FIELD ADDED */}
          <input
            type="password"
            placeholder="Password"
            value={password}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            onChange={(e) => setPassword(e.target.value)}
          />

          <select
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            onChange={(e) => setRole(e.target.value)}
            value={role}
          >
            <option value="">Select Role</option>
            <option value="doctor">Doctor</option>
            <option value="patient">Patient</option>
          </select>

          <button
            onClick={handleRegister}
            className="w-full bg-[#0A0E27] text-white py-3 rounded-lg font-bold hover:bg-slate-800 transition-colors shadow-lg active:scale-95"
          >
            Register
          </button>
        </div>

        <p
          onClick={() => navigate("/")}
          className="mt-6 text-blue-600 cursor-pointer hover:underline text-sm font-medium"
        >
          Already have an account? Login
        </p>
      </div>
    </div>
  );
}

export default Register;