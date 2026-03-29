import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import axios from "axios";
import { AppContent } from "../context/AppContext";
import { toast } from "react-toastify";
import {
  User,
  LogOut,
  MailCheck,
  List,
  Plus,
} from "lucide-react";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { backendUrl, setIsLoggedin, setUserData } =
    useContext(AppContent);

  // 🔴 Logout
  const handleLogout = async () => {
    try {
      const res = await axios.post(
        `${backendUrl}/api/auth/logout`,
        {},
        { withCredentials: true }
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
        <h1 className="text-xl font-bold text-blue-600">
          Vi-SlideS
        </h1>

        {/* Nav Links */}
        <div className="flex gap-6 items-center">
          
          <button
            onClick={() => navigate("/join-session")}
            className="flex items-center gap-2 hover:text-blue-600"
          >
            <Plus size={18} /> Join Session
          </button>

          <button
            onClick={() => navigate("/session-list")}
            className="flex items-center gap-2 hover:text-blue-600"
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
                onClick={() => navigate("/verify-email")}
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
        <div className="grid md:grid-cols-2 gap-8 items-center bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-8 rounded-2xl shadow-lg">
          
          <div>
            <h1 className="text-3xl font-bold mb-4">
              Welcome to Vi-SlideS 🚀
            </h1>
            <p className="mb-6">
              Ask questions, get AI-powered answers, and make your classroom interactive.
            </p>

            <div className="flex gap-4">
              <button
                onClick={() => navigate("/join-session")}
                className="bg-white text-blue-600 px-5 py-2 rounded-lg font-semibold"
              >
                Join Session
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
            src="https://d2cbg94ubxgsnp.cloudfront.net/Pictures/2000xAny/3/8/7/504387_shutterstock_16d76998306_487275.jpg"
            alt="student"
            className="w-full max-h-72 object-contain"
          />
        </div>

        {/* FEATURES */}
        <div className="mt-10">
          <h2 className="text-2xl font-bold mb-6">
            What You Can Do ✨
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="bg-white p-6 rounded-xl shadow">
              <h3 className="font-semibold">Ask Questions</h3>
              <p className="text-sm text-gray-600">
                Submit doubts in real-time.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow">
              <h3 className="font-semibold">AI Assistance</h3>
              <p className="text-sm text-gray-600">
                Get instant answers from AI.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow">
              <h3 className="font-semibold">Track Learning</h3>
              <p className="text-sm text-gray-600">
                Monitor your questions and responses.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow">
              <h3 className="font-semibold">Smart Sessions</h3>
              <p className="text-sm text-gray-600">
                Join sessions with unique codes.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* 🔷 FOOTER */}
      <footer className="bg-white text-center py-4 shadow-inner">
        <p className="text-gray-600 text-sm">
          © 2026 Vi-SlideS • Learn Smarter 🚀
        </p>
      </footer>
    </div>
  );
}