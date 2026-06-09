import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";

export default function Monitor() {
  const token = localStorage.getItem("token");

  const [active, setActive] = useState(false);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchStatus = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/monitor/status");
      setActive(res.data.monitoring_active);
    } catch (err) {
      console.error("Status error");
    }
  };

  const fetchAlerts = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/alerts/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAlerts(res.data.slice(0, 5));
    } catch (err) {
      console.error("Alert fetch error");
    }
  };

  const startMonitoring = async () => {
    setLoading(true);
    await axios.post(
      "http://127.0.0.1:8000/monitor/start",
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setActive(true);
    setLoading(false);
  };

  const stopMonitoring = async () => {
    setLoading(true);
    await axios.post(
      "http://127.0.0.1:8000/monitor/stop",
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setActive(false);
    setLoading(false);
  };

  useEffect(() => {
    fetchStatus();
    fetchAlerts();

    const interval = setInterval(() => {
      fetchStatus();
      fetchAlerts();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-8 min-h-screen text-white">
      <h1 className="text-3xl font-bold mb-8">Live Monitoring Control</h1>

      {/* Status Panel */}
      <div className="grid md:grid-cols-3 gap-6 mb-10">
        <motion.div
          animate={{ scale: active ? [1, 1.05, 1] : 1 }}
          transition={{ repeat: active ? Infinity : 0, duration: 2 }}
          className={`rounded-2xl p-6 border ${
            active
              ? "bg-green-600/20 border-green-500"
              : "bg-red-600/20 border-red-500"
          }`}
        >
          <h2 className="text-lg font-semibold mb-2">
            System Status
          </h2>
          <p className="text-2xl font-bold">
            {active ? "ACTIVE" : "STOPPED"}
          </p>
        </motion.div>

        <div className="rounded-2xl p-6 bg-white/10 border border-white/20">
          <h2 className="text-lg font-semibold mb-4">
            Controls
          </h2>

          <div className="flex gap-4">
            <button
              onClick={startMonitoring}
              disabled={active || loading}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-xl font-semibold disabled:opacity-50"
            >
              Start
            </button>

            <button
              onClick={stopMonitoring}
              disabled={!active || loading}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-xl font-semibold disabled:opacity-50"
            >
              Stop
            </button>
          </div>
        </div>

        <div className="rounded-2xl p-6 bg-white/10 border border-white/20">
          <h2 className="text-lg font-semibold mb-2">
            Recent Events
          </h2>
          <p className="text-3xl font-bold">
            {alerts.length}
          </p>
        </div>
      </div>

      {/* Live Feed Placeholder */}
      <div className="rounded-2xl bg-black border border-white/20 h-80 flex items-center justify-center mb-10">
        <p className="text-slate-400 text-lg">
          CCTV Feed Simulation
        </p>
      </div>

      {/* Alert Log */}
      <div>
        <h2 className="text-2xl font-semibold mb-6">
          Live Alert Log
        </h2>

        <div className="space-y-4">
          {alerts.map((alert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`p-4 rounded-xl border ${
                alert.match_found
                  ? "bg-red-600/20 border-red-500"
                  : "bg-slate-700/30 border-slate-600"
              }`}
            >
              <div className="flex justify-between">
                <span>
                  {alert.match_found
                    ? `MATCH: ${alert.child_name}`
                    : "No match detected"}
                </span>

                <span className="text-sm text-slate-400">
                  {alert.source_type}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
