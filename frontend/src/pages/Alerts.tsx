import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

interface Alert {
  id: string;
  child_name: string | null;
  match_found: boolean;
  source_type: string;
  distance: string;
  created_at: string;
}

export default function Alerts() {
  const token = localStorage.getItem("token");

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filter, setFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://127.0.0.1:8000/alerts/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAlerts(res.data);
      setError(null);
    } catch {
      setError("Failed to load alerts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredAlerts =
    filter === "ALL"
      ? alerts
      : alerts.filter((a) => a.source_type === filter);

  const timeAgo = (date: string) => {
    const diff = Math.floor(
      (new Date().getTime() - new Date(date).getTime()) / 1000
    );
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const totalMatches = alerts.filter((a) => a.match_found).length;

  return (
    <div className="p-8 min-h-screen text-white">

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-bold mb-2"
      >
        Alert History
      </motion.h1>

      <p className="text-slate-400 mb-6">
        Total: {alerts.length} | Matches: {totalMatches} | No Matches: {alerts.length - totalMatches}
      </p>

      {/* Filter Buttons */}
      <div className="flex gap-3 mb-6 flex-wrap">
        {["ALL", "IMAGE", "VIDEO", "CCTV"].map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-2 rounded-xl border transition ${
              filter === type
                ? "bg-blue-600 border-blue-400"
                : "bg-white/10 border-white/20 hover:bg-white/20"
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Error State */}
      {error && (
        <div className="text-red-400 mb-4">
          {error}
          <button
            onClick={fetchAlerts}
            className="ml-4 px-4 py-2 bg-red-600 rounded-lg"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="animate-pulse text-slate-400">
          Loading alerts...
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredAlerts.length === 0 && (
        <div className="text-slate-400 mt-10 text-center">
          No alerts found for selected filter.
        </div>
      )}

      <div className="space-y-4 mt-4">
        <AnimatePresence>
          {filteredAlerts.map((alert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              whileHover={{ scale: 1.02 }}
              className={`rounded-2xl p-6 border backdrop-blur-xl transition ${
                alert.match_found
                  ? "bg-green-600/20 border-green-400"
                  : "bg-red-600/20 border-red-400"
              }`}
            >
              <div className="flex justify-between items-center">

                <div>
                  <h2 className="text-lg font-semibold mb-1">
                    {alert.match_found
                      ? `Match Found: ${alert.child_name}`
                      : "No Match Detected"}
                  </h2>

                  <div className="flex gap-3 flex-wrap text-sm text-slate-300">
                    <span className="px-3 py-1 bg-white/10 rounded-full">
                      Source: {alert.source_type}
                    </span>
                    <span className="px-3 py-1 bg-white/10 rounded-full">
                      Distance: {parseFloat(alert.distance).toFixed(3)}
                    </span>
                  </div>
                </div>

                <div className="text-sm text-slate-300">
                  {timeAgo(alert.created_at)}
                </div>

              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
