import React from "react";
import { Link } from "react-router-dom";

const Sidebar = () => {
  return (
    <div className="h-screen w-64 bg-blue-600 text-white p-5">
      <h2 className="text-xl font-bold mb-6">Doctor Panel</h2>

      <ul className="space-y-4">
        <li><Link to="/doctor-dashboard">Dashboard</Link></li>
        <li><Link to="/appointments">Appointments</Link></li>
        <li><Link to="/">Logout</Link></li>
      </ul>
    </div>
  );
};

export default Sidebar;