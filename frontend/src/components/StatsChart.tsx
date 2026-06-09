import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { motion } from "framer-motion";

interface Stats {
  total_children: number;
  active_cases: number;
  total_alerts: number;
  monitoring_active: boolean;
}

interface Props {
  stats: Stats;
}

export default function StatsChart({ stats }: Props) {
  const data = [
    { name: "Registered", value: stats.total_children, color: "#3b82f6" },
    { name: "Active", value: stats.active_cases, color: "#ef4444" },
    { name: "Alerts", value: stats.total_alerts, color: "#22c55e" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl mt-10 border border-white/10 shadow-2xl"
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-white">
          System Analytics
        </h2>

        <span
          className={`px-3 py-1 rounded-full text-sm ${
            stats.monitoring_active
              ? "bg-green-600/20 text-green-400"
              : "bg-gray-600/20 text-gray-400"
          }`}
        >
          {stats.monitoring_active ? "Monitoring Active" : "Monitoring Stopped"}
        </span>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <XAxis dataKey="name" stroke="#cbd5e1" />
          <YAxis stroke="#cbd5e1" />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1e293b",
              border: "none",
              borderRadius: "12px",
            }}
            labelStyle={{ color: "#fff" }}
          />
          <Bar dataKey="value" radius={[10, 10, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
