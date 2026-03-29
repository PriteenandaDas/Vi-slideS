import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import axios from "axios";
import { AppContent } from "../context/AppContext";
import { toast } from "react-toastify";
import { User, LogOut, MailCheck, List, PlusCircle } from "lucide-react";

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const { backendUrl, setIsLoggedin, setUserData } = useContext(AppContent);

  // 🔴 Logout
  const handleLogout = async () => {
    try {
      const res = await axios.post(
        `${backendUrl}/api/auth/logout`,
        {},
        { withCredentials: true },
      );

      if (res.data.success) {
        setIsLoggedin(false);
        setUserData(null);
        toast.success("Logged out successfully");
        navigate("/");
      }
    } catch (err) {
      toast.error("Logout failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* 🔷 NAVBAR */}
      <nav className="bg-white shadow-md px-6 py-4 flex justify-between items-center">
        {/* Logo */}
        <h1 className="text-xl font-bold text-indigo-600">Vi-SlideS Teacher</h1>

        {/* Nav Links */}
        <div className="flex gap-6 items-center">
          <button
            onClick={() => navigate("/create-session")}
            className="flex items-center gap-2 hover:text-indigo-600"
          >
            <PlusCircle size={18} /> Create Session
          </button>

          <button
            onClick={() => navigate("/session-list")}
            className="flex items-center gap-2 hover:text-indigo-600"
          >
            <List size={18} /> Session List
          </button>

          {/* Profile Dropdown */}
          <div className="relative group">
            <button className="p-2 rounded-full hover:bg-gray-200">
              <User />
            </button>

            <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg opacity-0 group-hover:opacity-100 transition">
              <button
                onClick={() => navigate("/profile")}
                className="block w-full text-left px-4 py-2 hover:bg-gray-100"
              >
                View Profile
              </button>
              <button
                onClick={async () => {
                  try {
                    const res = await axios.post(
                      `${backendUrl}/api/auth/send-verify-otp`,
                      {},
                      { withCredentials: true },
                    );
                    if (res.data.success) {
                      toast.success("OTP sent to your email");
                      navigate("/verify-email"); // redirect to verify page
                    } else {
                      toast.error(res.data.message);
                    }
                  } catch (err) {
                    toast.error("Failed to send verification mail");
                  }
                }}
                className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-100"
              >
                <MailCheck size={16} /> Verify Mail
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 w-full px-4 py-2 text-red-500 hover:bg-gray-100"
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 🔷 MAIN SECTION */}
      <main className="p-6 flex-grow">
        {/* HERO */}
        <div className="grid md:grid-cols-2 gap-8 items-center bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-8 rounded-2xl shadow-lg">
          <div>
            <h1 className="text-3xl font-bold mb-4">Welcome Teacher 🚀</h1>
            <p className="mb-6">
              Create interactive sessions, manage your class, and empower
              students with AI-driven learning.
            </p>

            <div className="flex gap-4">
              <button
                onClick={() => navigate("/create-session")}
                className="bg-white text-indigo-600 px-5 py-2 rounded-lg font-semibold"
              >
                Create Session
              </button>

              <button
                onClick={() => navigate("/session-list")}
                className="border border-white px-5 py-2 rounded-lg"
              >
                View Sessions
              </button>
            </div>
          </div>

          <img
            src="https://img.freepik.com/free-vector/teacher-concept-illustration_114360-2166.jpg"
            alt="teacher"
            className="w-full max-h-72 object-contain"
          />
        </div>

        {/* FEATURES */}
        <div className="mt-10">
          <h2 className="text-2xl font-bold mb-6">What You Can Do ✨</h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl shadow">
              <h3 className="font-semibold">Create Sessions</h3>
              <p className="text-sm text-gray-600">
                Launch interactive sessions with unique codes.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow">
              <h3 className="font-semibold">Manage Students</h3>
              <p className="text-sm text-gray-600">
                Track participation and engagement.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow">
              <h3 className="font-semibold">AI Assistance</h3>
              <p className="text-sm text-gray-600">
                Provide instant answers and explanations.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow">
              <h3 className="font-semibold">Analyze Sessions</h3>
              <p className="text-sm text-gray-600">
                Review session data and improve teaching.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* 🔷 FOOTER */}
      <footer className="bg-white text-center py-4 shadow-inner">
        <p className="text-gray-600 text-sm">
          © 2026 Vi-SlideS • Empower Learning 🚀
        </p>
      </footer>
    </div>
  );
}
