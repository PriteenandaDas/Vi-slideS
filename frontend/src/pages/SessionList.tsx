import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { AppContent } from "../context/AppContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export default function SessionList() {
  const [sessions, setSessions] = useState<any[]>([]);
  const navigate = useNavigate();
  const { backendUrl } = useContext(AppContent);

  // 🔹 Fetch teacher sessions
  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await axios.get(
          `${backendUrl}/api/session/teacher-sessions`,
          { withCredentials: true }
        );

        if (res.data.success) {
          setSessions(res.data.sessions);
        } else {
          toast.error(res.data.message);
        }
      } catch {
        toast.error("Failed to load sessions");
      }
    };
    fetchSessions();
  }, [backendUrl]);

  // 🔹 Start session by ID
  const handleStart = async (id: string) => {
    try {
      const res = await axios.post(
        `${backendUrl}/api/session/start/${id}`,
        {},
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.success("Session started!");
        navigate(`/session/${id}`); // navigate to session page
      } else {
        toast.error(res.data.message);
      }
    } catch {
      toast.error("Failed to start session");
    }
  };

  // 🔹 View session by code
  const handleViewByCode = async (code: string) => {
    try {
      const res = await axios.get(
        `${backendUrl}/api/session/sessions/${code}`,
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.info(`Viewing session: ${res.data.session.topic}`);
        navigate(`/session/${code}`); // navigate using code
      } else {
        toast.error(res.data.message);
      }
    } catch {
      toast.error("Failed to fetch session by code");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h2 className="text-2xl font-bold mb-6">Your Sessions</h2>
      <div className="grid gap-6 md:grid-cols-2">
        {sessions.map((session) => (
          <div key={session._id} className="bg-white p-6 rounded-xl shadow">
            <h3 className="font-semibold text-lg">{session.topic}</h3>
            <p className="text-sm text-gray-600 mb-2">{session.description}</p>
            <p className="text-xs text-gray-500">Code: {session.code}</p>

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => handleStart(session._id)}
                className="bg-gradient-to-r from-blue-300 to-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-blue-400 hover:to-blue-700 transition"
              >
                Start Session
              </button>

              <button
                onClick={() => handleViewByCode(session.code)}
                className="border border-blue-500 text-blue-600 px-4 py-2 rounded-lg font-semibold hover:bg-blue-50 transition"
              >
                View by Code
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
