import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const name = localStorage.getItem("name") || "User";

  const menuItems = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Register Child", path: "/register" },
    { name: "Manage Records", path: "/manage" },
    { name: "Analyze Media", path: "/analyze" },
    { name: "Live Monitoring", path: "/monitor" },
    { name: "Alerts History", path: "/alerts" },
  ];

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">

      {/* Sidebar */}
      <motion.div
        animate={{ width: collapsed ? 80 : 250 }}
        className="bg-white/10 backdrop-blur-xl border-r border-white/20 p-5 flex flex-col justify-between transition-all"
      >
        <div>
          <div className="flex justify-between items-center mb-8">
            {!collapsed && (
              <h1 className="text-xl font-bold">
                Lost Child AI
              </h1>
            )}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="text-slate-400 hover:text-white transition"
            >
              ☰
            </button>
          </div>

          <nav className="space-y-3">
            {menuItems.map((item, index) => (
              <NavLink
                key={index}
                to={item.path}
                className={({ isActive }) =>
                  `block px-4 py-2 rounded-lg transition ${
                    isActive
                      ? "bg-indigo-600 shadow-lg"
                      : "hover:bg-white/10"
                  }`
                }
              >
                {!collapsed && item.name}
              </NavLink>
            ))}
          </nav>
        </div>

        <div>
          {!collapsed && (
            <p className="text-sm text-slate-400 mb-3">
              Logged in as:
              <br />
              <span className="text-white font-semibold">
                {name}
              </span>
            </p>
          )}
          <button
            onClick={handleLogout}
            className="w-full py-2 bg-red-600 hover:bg-red-700 rounded-lg transition"
          >
            {collapsed ? "⎋" : "Logout"}
          </button>
        </div>
      </motion.div>

      {/* Content Area */}
      <div className="flex-1 p-6">
        <Outlet />
      </div>
    </div>
  );
}
