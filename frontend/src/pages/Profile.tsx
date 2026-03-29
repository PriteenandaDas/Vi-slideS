import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { AppContent } from "../context/AppContext";
import { toast } from "react-toastify";
import { Mail, BadgeCheck } from "lucide-react";

export default function Profile() {
  const { backendUrl } = useContext(AppContent);

  const [user, setUser] = useState<any>(null);

  // 🔥 Fetch Profile
  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/auth/profile`, {
        withCredentials: true,
      });

      if (res.data.success) {
        setUser(res.data.user);
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error("Failed to load profile");
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (!user) {
    return <div className="text-center mt-10">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* 🔷 PROFILE CARD */}
      <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-2xl p-6">
        {/* Top Section */}
        <div className="flex items-center gap-6">
          {/* Avatar */}
          <div className="bg-blue-500 text-white w-20 h-20 flex items-center justify-center rounded-full text-3xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>

          {/* Info */}
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              {user.name}
              {user.isAccountVerified && (
                <BadgeCheck className="text-green-500" size={20} />
              )}
            </h2>

            <p className="text-gray-600 flex items-center gap-2">
              <Mail size={16} /> {user.email}
            </p>

            <p className="text-sm text-gray-500 mt-1">
              Role:{" "}
              <span className="font-semibold capitalize">{user.role}</span>
            </p>
          </div>
        </div>

        {/* Divider */}
        <hr className="my-6" />

        {/* Extra Info Section */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-1">Account Status</h3>
            <p className="text-sm text-gray-600">
              {user.isAccountVerified ? "Verified ✅" : "Not Verified ❌"}
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-1">User Role</h3>
            <p className="text-sm text-gray-600 capitalize">{user.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
