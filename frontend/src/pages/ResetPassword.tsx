import { useState } from "react";
import type { ChangeEvent } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

interface ResetForm {
  email: string;
  otp: string;
  newPassword: string;
}

export default function ResetPassword() {
  const [formData, setFormData] = useState<ResetForm>({
    email: "",
    otp: "",
    newPassword: "",
  });

  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const validate = () => {
    let newErrors: any = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email)) {
      newErrors.email = "Invalid email";
    }

    if (formData.otp.length !== 6) {
      newErrors.otp = "OTP must be 6 digits";
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{6,}$/;

    if (!passwordRegex.test(formData.newPassword)) {
      newErrors.newPassword =
        "Password must contain uppercase, lowercase, number & special character";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);

    try {
      const res = await axios.post(
        "/api/auth/resetPassword",
        formData,
        { withCredentials: true }
      );

      if (res.data.success) {
        alert("Password reset successful");
        navigate("/");
      } else {
        alert(res.data.message);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.message || err.message);
      } else {
        alert("Unexpected error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 via-indigo-300 to-violet-400">
      <div className="bg-black text-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold mb-2 text-center">
          Reset Password
        </h2>
        <p className="text-gray-400 mb-6 text-center">
          Enter details to reset
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email id"
            className="w-full p-3 mb-1 rounded bg-gray-900 border border-gray-700"
            onChange={handleChange}
          />
          {errors.email && <p className="text-red-400 text-sm">{errors.email}</p>}

          <input
            type="text"
            name="otp"
            placeholder="Enter OTP"
            className="w-full p-3 mt-3 mb-1 rounded bg-gray-900 border border-gray-700"
            onChange={handleChange}
          />
          {errors.otp && <p className="text-red-400 text-sm">{errors.otp}</p>}

          <input
            type="password"
            name="newPassword"
            placeholder="New Password"
            className="w-full p-3 mt-3 mb-1 rounded bg-gray-900 border border-gray-700"
            onChange={handleChange}
          />
          {errors.newPassword && (
            <p className="text-red-400 text-sm">{errors.newPassword}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 bg-gradient-to-r from-blue-300 to-blue-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}