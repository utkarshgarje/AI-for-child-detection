import { motion } from "framer-motion";

interface Props {
  message: string;
}

export default function AlertToast({ message }: Props) {
  const isMatch = message.toUpperCase().includes("MATCH");

  return (
    <motion.div
      initial={{ opacity: 0, y: -60, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -40 }}
      transition={{ duration: 0.3 }}
      className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-2xl shadow-2xl border backdrop-blur-xl ${
        isMatch
          ? "bg-green-600/90 border-green-400 shadow-green-500/40"
          : "bg-red-600/90 border-red-400 shadow-red-500/40"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="text-2xl">
          {isMatch ? "🟢" : "🔴"}
        </div>

        <div>
          <h3 className="font-semibold text-white text-sm uppercase tracking-wide">
            System Alert
          </h3>
          <p className="text-white text-base">
            {message}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
