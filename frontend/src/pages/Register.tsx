import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";

export default function Register() {
  const token = localStorage.getItem("token");

  const [form, setForm] = useState({
    name: "",
    gender: "MALE",
    age: "",
    guardian_name: "",
    guardian_contact: "",
    last_seen_area: "",
    last_seen_date: "",
    description: "",
  });

  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validateForm = () => {
    if (!/^[A-Za-z ]+$/.test(form.name)) {
      return "Child name must contain only alphabets";
    }

    if (!/^[A-Za-z ]+$/.test(form.guardian_name)) {
      return "Guardian name must contain only alphabets";
    }

    if (!/^\d{10}$/.test(form.guardian_contact)) {
      return "Guardian contact must be exactly 10 digits";
    }

    if (!image) {
      return "Please upload an image";
    }

    return null;
  };

  const handleSubmit = async () => {
    setError(null);
    setMessage(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) =>
      formData.append(key, value)
    );
    formData.append("image", image as Blob);

    try {
      await axios.post("http://127.0.0.1:8000/children/", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMessage("Child registered successfully.");
      setForm({
        name: "",
        gender: "MALE",
        age: "",
        guardian_name: "",
        guardian_contact: "",
        last_seen_area: "",
        last_seen_date: "",
        description: "",
      });
      setImage(null);
      setPreview(null);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 min-h-screen text-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 shadow-xl"
      >
        <h1 className="text-3xl font-bold mb-6">
          Register Missing Child
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <input
            placeholder="Child Name"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            className="p-3 rounded-lg bg-white/10 border border-white/20"
          />

          <select
            value={form.gender}
            onChange={(e) =>
              setForm({ ...form, gender: e.target.value })
            }
            className="p-3 rounded-lg bg-white/10 border border-white/20"
          >
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>

          <input
            type="number"
            placeholder="Age"
            value={form.age}
            onChange={(e) =>
              setForm({ ...form, age: e.target.value })
            }
            className="p-3 rounded-lg bg-white/10 border border-white/20"
          />

          <input
            placeholder="Guardian Name"
            value={form.guardian_name}
            onChange={(e) =>
              setForm({ ...form, guardian_name: e.target.value })
            }
            className="p-3 rounded-lg bg-white/10 border border-white/20"
          />

          <input
            placeholder="Guardian Contact (10 digits)"
            value={form.guardian_contact}
            onChange={(e) =>
              setForm({ ...form, guardian_contact: e.target.value })
            }
            className="p-3 rounded-lg bg-white/10 border border-white/20"
          />

          <input
            placeholder="Last Seen Area"
            value={form.last_seen_area}
            onChange={(e) =>
              setForm({ ...form, last_seen_area: e.target.value })
            }
            className="p-3 rounded-lg bg-white/10 border border-white/20"
          />

          <input
            type="date"
            value={form.last_seen_date}
            onChange={(e) =>
              setForm({ ...form, last_seen_date: e.target.value })
            }
            className="p-3 rounded-lg bg-white/10 border border-white/20"
          />

        </div>

        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
          className="w-full mt-4 p-3 rounded-lg bg-white/10 border border-white/20"
        />

        <div className="mt-4">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setImage(file);
                setPreview(URL.createObjectURL(file));
              }
            }}
            className="text-sm"
          />

          {preview && (
            <img
              src={preview}
              alt="Preview"
              className="mt-4 rounded-xl w-40 h-40 object-cover border border-white/20"
            />
          )}
        </div>

        {error && (
          <div className="mt-4 text-red-400 font-medium">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-4 text-green-400 font-medium">
            {message}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="mt-6 w-full bg-green-600 hover:bg-green-700 p-3 rounded-lg font-semibold transition"
        >
          {loading ? "Registering..." : "Register Child"}
        </button>
      </motion.div>
    </div>
  );
}
