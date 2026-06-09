import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function Landing() {
  const scrollToAbout = () => {
    const section = document.getElementById("about-section");
    section?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 text-white">

      {/* HERO SECTION */}
      <div className="flex items-center justify-center min-h-screen px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl text-center"
        >
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Lost Child Detection System
          </h1>

          <p className="text-lg text-slate-300 mb-6">
            AI-driven facial recognition platform for identifying missing
            children through image, video, and CCTV analysis.
          </p>

          <p className="text-sm text-slate-400 mb-10">
            Powered by FastAPI, React, OpenCV, and dlib-based facial embeddings.
          </p>

          <div className="flex justify-center gap-6 flex-wrap">

            <Link to="/login-admin">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold shadow-lg transition"
              >
                Admin / Officer Login
              </motion.button>
            </Link>

            <Link to="/login-parent">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className="px-8 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-semibold shadow-lg transition"
              >
                Parent Login
              </motion.button>
            </Link>

            <motion.button
              onClick={scrollToAbout}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="px-8 py-3 border border-slate-400 rounded-lg hover:bg-slate-800 transition"
            >
              Learn More
            </motion.button>

          </div>
        </motion.div>
      </div>

      {/* ABOUT SECTION */}
      <div
        id="about-section"
        className="py-24 px-6 bg-slate-950 border-t border-white/10"
      >
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="max-w-5xl mx-auto text-center"
        >
          <h2 className="text-4xl font-bold mb-6">
            System Overview
          </h2>

          <p className="text-slate-400 mb-12 max-w-3xl mx-auto leading-relaxed">
            This system registers missing children, extracts facial embeddings,
            and continuously compares uploaded media against stored vectors.
            When similarity crosses a defined threshold, a real-time alert is
            generated with dashboard notification and map visualization.
          </p>

          <div className="grid md:grid-cols-3 gap-8">

            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/10">
              <h3 className="text-xl font-semibold mb-3">Secure Registration</h3>
              <p className="text-slate-400 text-sm">
                Validated child records with controlled role-based access
                and embedding generation using dlib.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/10">
              <h3 className="text-xl font-semibold mb-3">AI Recognition Engine</h3>
              <p className="text-slate-400 text-sm">
                Face detection via OpenCV and 128-dimensional vector
                comparison using Euclidean distance thresholding.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/10">
              <h3 className="text-xl font-semibold mb-3">Real-Time Alerts</h3>
              <p className="text-slate-400 text-sm">
                Match detection triggers alert logs, sound notifications,
                and live location display for rapid response.
              </p>
            </div>

          </div>

          <div className="mt-16 text-sm text-slate-500">
            Containerized using Docker for consistent and portable deployment.
          </div>

        </motion.div>
      </div>
    </div>
  );
}
