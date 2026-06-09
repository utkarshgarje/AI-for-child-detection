import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

interface Child {
  id: string;
  name: string;
  age: number;
  gender: string;
  guardian_name: string;
  guardian_contact: string;
  last_seen_area: string;
  last_seen_date: string;
  description: string;
  status: string;
  photo_path?: string;
}

export default function Manage() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const API = "http://localhost:8000";

  const [children, setChildren] = useState<Child[]>([]);
  const [selected, setSelected] = useState<Child | null>(null);
  const [newPhoto, setNewPhoto] = useState<File | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchChildren = async () => {
    try {
      const res = await axios.get(`${API}/children/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setChildren(res.data);
    } catch {
      setError("Failed to fetch children");
    }
  };

  const deleteChild = async (id: string) => {
    if (!confirm("Delete this record permanently?")) return;

    try {
      await axios.delete(`${API}/children/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchChildren();
    } catch {
      setError("Delete failed");
    }
  };

  const validateForm = () => {
    if (!selected) return false;
    if (!selected.name.trim()) return false;
    if (selected.age < 1 || selected.age > 18) return false;
    if (!["MALE", "FEMALE", "OTHER"].includes(selected.gender))
      return false;
    return true;
  };

  const updateChild = async () => {
    if (!selected) return;
    if (!validateForm()) {
      setError("Invalid form data");
      return;
    }

    setLoading(true);

    try {
      await axios.put(
        `${API}/children/${selected.id}`,
        selected,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await axios.put(
        `${API}/children/${selected.id}/status`,
        selected.status,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (newPhoto) {
        const formData = new FormData();
        formData.append("image", newPhoto);

        await axios.put(
          `${API}/children/${selected.id}/photo`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }

      setShowModal(false);
      setNewPhoto(null);
      fetchChildren();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Update failed");
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchChildren();
  }, []);

  return (
    <div className="p-8 min-h-screen text-white">
      <h1 className="text-3xl font-bold mb-6">
        Manage Child Records
      </h1>

      {error && (
        <div className="bg-red-600 p-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="grid gap-4">
        {children.map((child) => (
          <motion.div
            key={child.id}
            whileHover={{ scale: 1.02 }}
            className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 flex justify-between"
          >
            <div className="flex gap-6">
              {child.photo_path && (
                <img
                  src={`${API}/${child.photo_path}`}
                  className="w-24 h-24 object-cover rounded-xl"
                />
              )}

              <div>
                <h2 className="text-xl font-semibold">
                  {child.name}
                </h2>
                <p className="text-sm text-slate-400">
                  Age: {child.age} | Gender: {child.gender}
                </p>
                <p className="text-sm text-slate-400">
                  Area: {child.last_seen_area}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-3">
              <span
                className={`px-3 py-1 text-xs rounded-full ${
                  child.status === "ACTIVE"
                    ? "bg-green-600"
                    : "bg-red-600"
                }`}
              >
                {child.status}
              </span>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setSelected(child);
                    setShowModal(true);
                  }}
                  className="bg-blue-600 px-3 py-1 rounded"
                >
                  Edit
                </button>

                {role === "ADMIN" && (
                  <button
                    onClick={() => deleteChild(child.id)}
                    className="bg-red-600 px-3 py-1 rounded"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* EDIT MODAL */}
      <AnimatePresence>
        {showModal && selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="bg-slate-900 p-8 rounded-2xl w-[500px] space-y-3"
            >
              <h2 className="text-xl font-bold mb-3">
                Edit Child
              </h2>

              <input
                className="w-full p-2 rounded bg-white/10"
                value={selected.name}
                onChange={(e) =>
                  setSelected({
                    ...selected,
                    name: e.target.value,
                  })
                }
                placeholder="Name"
              />

              <input
                type="number"
                className="w-full p-2 rounded bg-white/10"
                value={selected.age}
                onChange={(e) =>
                  setSelected({
                    ...selected,
                    age: Number(e.target.value),
                  })
                }
                placeholder="Age"
              />

              <select
                className="w-full p-2 rounded bg-white/10"
                value={selected.gender}
                onChange={(e) =>
                  setSelected({
                    ...selected,
                    gender: e.target.value,
                  })
                }
              >
                <option value="MALE">MALE</option>
                <option value="FEMALE">FEMALE</option>
                <option value="OTHER">OTHER</option>
              </select>

              <input
                type="date"
                className="w-full p-2 rounded bg-white/10"
                value={selected.last_seen_date}
                onChange={(e) =>
                  setSelected({
                    ...selected,
                    last_seen_date: e.target.value,
                  })
                }
              />

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setNewPhoto(e.target.files?.[0] || null)
                }
              />

              <textarea
                className="w-full p-2 rounded bg-white/10"
                value={selected.description}
                onChange={(e) =>
                  setSelected({
                    ...selected,
                    description: e.target.value,
                  })
                }
                placeholder="Description"
              />

              <select
                className="w-full p-2 rounded bg-white/10"
                value={selected.status}
                onChange={(e) =>
                  setSelected({
                    ...selected,
                    status: e.target.value,
                  })
                }
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="CLOSED">CLOSED</option>
              </select>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="bg-slate-600 px-4 py-2 rounded"
                >
                  Cancel
                </button>

                <button
                  disabled={loading}
                  onClick={updateChild}
                  className="bg-green-600 px-4 py-2 rounded"
                >
                  {loading ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
