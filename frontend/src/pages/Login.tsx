import { useState, useContext } from "react";
import type { ChangeEvent } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { AppContent } from "../context/AppContext";
import { toast } from "react-toastify";
import { FiEye, FiEyeOff } from "react-icons/fi";

interface LoginForm {
  email: string;
  password: string;
}

export default function Login() {
  const { backendUrl, setIsLoggedin, setUserData } = useContext(AppContent);

  const [formData, setFormData] = useState<LoginForm>({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  // ✅ Validation
  const validate = () => {
    let newErrors: typeof errors = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);

    // 🔥 Toast for first error
    if (newErrors.email) toast.error(newErrors.email);
    else if (newErrors.password) toast.error(newErrors.password);

    return Object.keys(newErrors).length === 0;
  };

  // ✅ Input handler
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  // ✅ Login
  const handleLogin = async () => {
    if (!validate()) return;

    setLoading(true);

    try {
      const res = await axios.post(`${backendUrl}/api/auth/login`, formData, {
        withCredentials: true,
      });

      if (res.data.success) {
        toast.success("Login successful 🎉");

        setIsLoggedin(true);
        setUserData(res.data.user);

        const role = res.data.user?.role;

        if (role === "teacher") {
          navigate("/teacher-dashboard");
        } else if (role === "student") {
          navigate("/student-dashboard");
        } else {
          toast.error("Invalid user role");
        }
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || err.message);
      } else {
        toast.error("Unexpected error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 via-indigo-300 to-violet-400">
      <div className="bg-black text-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold mb-2 text-center">Login</h2>
        <p className="text-gray-400 mb-6 text-center">Access your account</p>

        {/* Email */}
        <input
          type="email"
          name="email"
          placeholder="Email id"
          className="w-full p-3 mb-1 rounded bg-gray-900 border border-gray-700"
          onChange={handleChange}
        />
        {errors.email && (
          <p className="text-red-400 text-sm mb-2">{errors.email}</p>
        )}

        {/* Password */}
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            className="w-full p-3 pr-12 mb-1 rounded bg-gray-900 border border-gray-700"
            onChange={handleChange}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-3 text-gray-400 hover:text-white"
          >
            {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
          </button>
        </div>
        {/* Button */}
        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-300 to-blue-600 text-white py-3 rounded-lg font-semibold mt-4 disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {/* Links */}
        <p className="mt-4 text-center text-gray-400">
          Don’t have an account?{" "}
          <Link to="/register" className="text-blue-300 hover:underline">
            Register
          </Link>
        </p>

        <p className="mt-2 text-center">
          <Link
            to="/reset-password"
            className="text-blue-400 text-sm hover:underline"
          >
            Forgot Password?
          </Link>
        </p>
      </div>
    </div>
  );
}
