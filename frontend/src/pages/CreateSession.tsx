import { useState } from "react";
import axios from "axios";
import { useContext } from "react";
import { AppContent } from "../context/AppContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export default function CreateSession() {
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const navigate = useNavigate();
  const { backendUrl } = useContext(AppContent);

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const res = await axios.post(
         `${backendUrl}/api/session/create`,
        { topic, description },
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success("Session created successfully!");
        // 🔥 Redirect to session list or session details
        navigate("/session-list");
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error("Failed to create session");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 via-indigo-300 to-violet-400">
      <div className="bg-black text-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold mb-2 text-center">Create Session</h2>
        <p className="text-gray-400 mb-6 text-center">
          Enter session details below
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="topic"
            placeholder="Session Topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full p-3 mb-4 rounded bg-gray-900 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
            required
          />

          <textarea
            name="description"
            placeholder="Session Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-3 mb-6 rounded bg-gray-900 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
            rows={4}
            required
          />

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-300 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-blue-400 hover:to-blue-700 transition"
          >
            Create Session
          </button>
        </form>
      </div>
    </div>
  );
}
