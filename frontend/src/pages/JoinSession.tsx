import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export default function JoinSession() {
  const [sessionCode, setSessionCode] = useState("");

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/session/join", { code: sessionCode }, { withCredentials: true });
      if (res.data.success) {
        toast.success("Joined session successfully!");
        // You can redirect to session page here, e.g. navigate(`/session/${sessionCode}`)
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error("Failed to join session");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 via-indigo-300 to-violet-400">
      <div className="bg-black text-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold mb-2 text-center">Join Session</h2>
        <p className="text-gray-400 mb-6 text-center">Enter your session code below</p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="sessionCode"
            placeholder="Session Code"
            value={sessionCode}
            onChange={(e) => setSessionCode(e.target.value)}
            className="w-full p-3 mb-6 rounded bg-gray-900 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
            required
          />

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-300 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-blue-400 hover:to-blue-700 transition"
          >
            Join
          </button>
        </form>
      </div>
    </div>
  );
}
