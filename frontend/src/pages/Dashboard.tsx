import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import axios from "axios";
import AlertToast from "../components/AlertToast";
import LiveMap from "../components/LiveMap";
import StatsChart from "../components/StatsChart";

interface Stats {
  total_children: number;
  active_cases: number;
  total_alerts: number;
  monitoring_active: boolean;
}

export default function Dashboard() {
  const name = localStorage.getItem("name") || "User";
  const token = localStorage.getItem("token");

  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [matchLocation, setMatchLocation] = useState<{
    lat: number;
    lng: number;
    childName: string;
  } | null>(null);
  const [criticalFlash, setCriticalFlash] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio("/alert.mp3");
  }, []);

  const playAlertSound = async () => {
    try {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        await audioRef.current.play();
      }
    } catch {
      console.warn("Audio autoplay blocked.");
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/stats/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(res.data);
      setError(null);
    } catch {
      setError("Unable to fetch system stats.");
    }
  };

  const checkNewAlerts = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/alerts/", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.length > 0) {
        const newest = res.data[0];

        // Load previously announced alerts
        const announced: string[] = JSON.parse(
          localStorage.getItem("announcedAlerts") || "[]"
        );

        if (!announced.includes(newest.id) && newest.match_found) {
          // Store this alert as announced
          announced.push(newest.id);
          localStorage.setItem(
            "announcedAlerts",
            JSON.stringify(announced)
          );

          setToastMessage(`MATCH FOUND: ${newest.child_name}`);
          setTimeout(() => setToastMessage(null), 5000);

          setCriticalFlash(true);
          setTimeout(() => setCriticalFlash(false), 4000);

          playAlertSound();

          setMatchLocation({
            lat: 18.4575,
            lng: 73.8297,
            childName: newest.child_name,
          });
        }
      }
    } catch {
      console.error("Error checking alerts");
    }
  };

  useEffect(() => {
    fetchStats();
    checkNewAlerts();

    const interval = setInterval(() => {
      fetchStats();
      checkNewAlerts();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  if (error) {
    return (
      <div className="p-8 text-red-400">
        {error}
        <button
          onClick={fetchStats}
          className="ml-4 px-4 py-2 bg-red-600 rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-8 text-white animate-pulse">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="p-8 min-h-screen text-white relative">

      <AnimatePresence>
        {criticalFlash && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-red-600 z-40 pointer-events-none"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toastMessage && <AlertToast message={toastMessage} />}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="text-4xl font-bold mb-2">
          Welcome back, {name}
        </h1>
        <p className="text-slate-400">
          Live operational system metrics.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

        <motion.div
          whileHover={{ scale: 1.05 }}
          className={`rounded-2xl p-6 shadow-xl border ${
            stats.active_cases > 0
              ? "bg-red-500/20 border-red-400"
              : "bg-white/10 border-white/20"
          }`}
        >
          <h3 className="text-sm mb-2 text-slate-300">Active Cases</h3>
          <p className="text-4xl font-bold text-red-400">
            {stats.active_cases}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-white/10 border border-white/20 rounded-2xl p-6 shadow-xl"
        >
          <h3 className="text-sm mb-2 text-slate-300">
            Total Registered
          </h3>
          <p className="text-3xl font-bold">
            {stats.total_children}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-white/10 border border-white/20 rounded-2xl p-6 shadow-xl"
        >
          <h3 className="text-sm mb-2 text-slate-300">
            Total Alerts
          </h3>
          <p className="text-3xl font-bold">
            {stats.total_alerts}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className={`rounded-2xl p-6 shadow-xl border ${
            stats.monitoring_active
              ? "bg-green-500/20 border-green-400"
              : "bg-gray-500/20 border-gray-400"
          }`}
        >
          <h3 className="text-sm mb-2 text-slate-300">
            Monitoring Status
          </h3>
          <p
            className={`text-2xl font-bold ${
              stats.monitoring_active
                ? "text-green-400"
                : "text-gray-400"
            }`}
          >
            {stats.monitoring_active ? "Active" : "Stopped"}
          </p>
        </motion.div>
      </div>

      <StatsChart stats={stats} />

      {matchLocation && (
        <div className="mt-10">
          <LiveMap
            lat={matchLocation.lat}
            lng={matchLocation.lng}
            childName={matchLocation.childName}
          />
        </div>
      )}
    </div>
  );
}
