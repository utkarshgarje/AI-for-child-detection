import { useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import LiveMap from "../components/LiveMap";

type TabType = "IMAGE" | "VIDEO";

export default function Analyze() {
  const token = localStorage.getItem("token");

  const [tab, setTab] = useState<TabType>("IMAGE");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please upload a file.");
      return;
    }

    setError(null);
    setResult(null);
    setLoading(true);

    const formData = new FormData();
    formData.append(tab === "IMAGE" ? "image" : "video", file);
    formData.append("source_type", tab);

    try {
      const endpoint =
        tab === "IMAGE"
          ? "http://127.0.0.1:8000/recognize/"
          : "http://127.0.0.1:8000/analyze/video";

      const res = await axios.post(endpoint, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setResult(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 min-h-screen text-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 shadow-xl"
      >
        <h1 className="text-3xl font-bold mb-6">
          Analyze Media
        </h1>

        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          {["IMAGE", "VIDEO"].map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t as TabType);
                setFile(null);
                setPreview(null);
                setResult(null);
              }}
              className={`px-4 py-2 rounded-lg ${
                tab === t
                  ? "bg-blue-600"
                  : "bg-white/10 border border-white/20"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Upload */}
        <input
          type="file"
          accept={tab === "IMAGE" ? "image/*" : "video/*"}
          onChange={(e) => {
            const selected = e.target.files?.[0];
            if (selected) {
              setFile(selected);
              setPreview(URL.createObjectURL(selected));
            }
          }}
        />

        {/* Preview */}
        {preview && (
          <div className="mt-4">
            {tab === "IMAGE" ? (
              <img
                src={preview}
                className="rounded-xl w-64 border border-white/20"
              />
            ) : (
              <video
                src={preview}
                controls
                className="rounded-xl w-64 border border-white/20"
              />
            )}
          </div>
        )}

        {error && (
          <div className="mt-4 text-red-400 font-medium">
            {error}
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="mt-6 bg-green-600 hover:bg-green-700 px-6 py-3 rounded-lg font-semibold transition"
        >
          {loading ? "Processing..." : "Analyze"}
        </button>

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-8 bg-white/10 border border-white/20 rounded-2xl p-6"
            >
              {result.match ? (
                <>
                  <h2 className="text-2xl font-bold text-green-400 mb-2">
                    Match Found
                  </h2>

                  <p>
                    Child Name:{" "}
                    <span className="font-semibold">
                      {result.child_name}
                    </span>
                  </p>

                  <p>
                    Confidence:{" "}
                    <span className="font-semibold">
                      {Math.round(result.confidence_score)}%
                    </span>
                  </p>

                  {/* Confidence Bar */}
                  <div className="mt-3 w-full bg-white/20 rounded-full h-3">
                    <div
                      className="bg-green-500 h-3 rounded-full"
                      style={{
                        width: `${result.confidence_score}%`,
                      }}
                    />
                  </div>

                  {result.location && (
                    <div className="mt-6">
                      <LiveMap
                        lat={result.location.lat}
                        lng={result.location.lng}
                      />
                    </div>
                  )}
                </>
              ) : (
                <h2 className="text-2xl font-bold text-red-400">
                  No Match Found
                </h2>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
