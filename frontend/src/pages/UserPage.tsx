import { useEffect, useState } from "react";
import axios from "axios";

interface UserData {
  name: string;
  role: string;
}

export default function UserPage() {
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get("/getUserData", { withCredentials: true });
        if (res.data.success) {
          setUser(res.data.userData);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchUser();
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="bg-white p-8 rounded-lg shadow-lg text-center">
        {user ? (
          <>
            <h2 className="text-2xl font-bold text-purple-700">
              Welcome, {user.name}!
            </h2>
            <p className="mt-2 text-gray-600">Role: {user.role}</p>
          </>
        ) : (
          <p className="text-gray-600">Loading user data...</p>
        )}
      </div>
    </div>
  );
}
