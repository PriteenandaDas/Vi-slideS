import { useState, useContext } from "react";
import type { ChangeEvent } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { AppContent } from "../context/AppContext";
import { toast } from "react-toastify";
import { FiEye, FiEyeOff } from "react-icons/fi";

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  role: "student" | "teacher";
}

export default function Register() {
  const { backendUrl, setIsLoggedin, setUserData } = useContext(AppContent);

  const [formData, setFormData] = useState<RegisterForm>({
    name: "",
    email: "",
    password: "",
    role: "student", // ✅ default role
  });

  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  // ✅ Validation
  const validate = () => {
    let newErrors: typeof errors = {};

    if (formData.name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);

    // 🔥 Show first error via toast
    if (newErrors.name) toast.error(newErrors.name);
    else if (newErrors.email) toast.error(newErrors.email);
    else if (newErrors.password) toast.error(newErrors.password);

    return Object.keys(newErrors).length === 0;
  };

  // ✅ Input handler
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    setErrors({ ...errors, [name]: "" });
  };

  // ✅ Role handler
  const handleRoleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setFormData({
      ...formData,
      role: e.target.value as "student" | "teacher",
    });
  };

  // ✅ Register handler (NO form event)
  const handleRegister = async () => {
    if (!validate()) return;

    setLoading(true);

    try {
      const res = await axios.post(
        `${backendUrl}/api/auth/register`,
        formData,
        { withCredentials: true },
      );

      if (res.data.success) {
        toast.success("Account created 🎉");

        setIsLoggedin(true);
        setUserData(res.data.user);

        navigate("/verify-email");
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
        <h2 className="text-3xl font-bold mb-2 text-center">Register</h2>
        <p className="text-gray-400 mb-6 text-center">Create your account</p>

        {/* Name */}
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          className="w-full p-3 mb-1 rounded bg-gray-900 border border-gray-700"
          onChange={handleChange}
        />
        {errors.name && (
          <p className="text-red-400 text-sm mb-2">{errors.name}</p>
        )}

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
        {/* Role Dropdown */}
        <div className="mt-3 mb-2">
          <p className="text-sm text-gray-400 mb-1">Select Role</p>

          <select
            name="role"
            value={formData.role}
            onChange={handleRoleChange}
            className="w-full p-3 rounded bg-gray-900 border border-gray-700 text-white"
          >
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>
        </div>

        {/* Button */}
        <button
          onClick={handleRegister}
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-300 to-blue-600 text-white py-3 rounded-lg font-semibold mt-4 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Register"}
        </button>

        {/* Links */}
        <p className="mt-4 text-center text-gray-400">
          Already have an account?{" "}
          <Link to="/" className="text-blue-300 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
