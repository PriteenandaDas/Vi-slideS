import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useParams, useNavigate } from "react-router-dom";

export default function SessionPage() {
  const { id } = useParams();
  const [session, setSession] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await axios.get(`/api/session/${id}`, { withCredentials: true });
        if (res.data.success) {
          setSession(res.data.session);
          setStudents(res.data.students);
        } else {
          toast.error(res.data.message);
        }
      } catch {
        toast.error("Failed to load session");
      }
    };
    fetchSession();
  }, [id]);

  const handleEnd = async () => {
    try {
      const res = await axios.post(`/api/session/end/${id}`, {}, { withCredentials: true });
      if (res.data.success) {
        toast.success("Session ended!");
        navigate("/session-list");
      } else {
        toast.error(res.data.message);
      }
    } catch {
      toast.error("Failed to end session");
    }
  };

  if (!session) return <div className="text-center mt-10">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6 grid md:grid-cols-3 gap-6">
      {/* Left: Teacher + Black Screen */}
      <div className="md:col-span-2 bg-black rounded-xl shadow-lg flex flex-col items-center justify-center text-white p-6">
        <h2 className="text-2xl font-bold mb-4">{session.topic}</h2>
        <p className="text-gray-400 mb-6">Teacher: {session.teacherName}</p>
        <div className="flex-grow w-full bg-gray-900 rounded-lg flex items-center justify-center">
          <span className="text-gray-500">[Presentation / Interaction Area]</span>
        </div>
        <button
          onClick={handleEnd}
          className="mt-6 bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 transition"
        >
          End Session
        </button>
      </div>

      {/* Right: Student List */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="font-semibold mb-4">Students Joined</h3>
        <ul className="space-y-2">
          {students.map((student) => (
            <li key={student._id} className="text-sm text-gray-700">
              {student.name} ({student.email})
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
