import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AppContent } from "../context/AppContext";

export default function EmailVerify() {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);

  const navigate = useNavigate();
  const { backendUrl, setUserData } = useContext(AppContent);

  // ⏱ Timer countdown
  useEffect(() => {
    if (timer <= 0) {
      setCanResend(true);
      return;
    }
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const validate = () => {
    if (otp.length !== 6) {
      setError("OTP must be 6 digits");
      return false;
    }
    setError("");
    return true;
  };

  const handleVerify = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await axios.post(
        `${backendUrl}/api/auth/verify-account`,
        { otp },
        { withCredentials: true }
      );

      if (res.data.success) {
        // ✅ Save user data including role
        setUserData(res.data.user);

        toast.success("Email verified successfully");

        const role = res.data.user?.role;
        if (role === "teacher") {
          navigate("/teacher-dashboard");
        } else {
          navigate("/student-dashboard");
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

  const handleResend = async () => {
    try {
      const res = await axios.post(
        `${backendUrl}/api/auth/send-verify-otp`,
        {},
        { withCredentials: true }
      );
      if (res.data.success) {
        toast.info("OTP resent to your email");
        setTimer(300); // reset timer
        setCanResend(false);
      } else {
        toast.error(res.data.message);
      }
    } catch {
      toast.error("Failed to resend OTP");
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 via-indigo-300 to-violet-400">
      <div className="bg-black text-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold mb-2 text-center">Verify Email</h2>
        <p className="text-gray-400 mb-6 text-center">
          Enter OTP sent to your email
        </p>

        <input
          type="text"
          name="otp"
          placeholder="Enter OTP"
          className="w-full p-3 mb-1 rounded bg-gray-900 border border-gray-700"
          value={otp}
          onChange={(e) => {
            setOtp(e.target.value);
            setError("");
          }}
        />

        {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

        <button
          onClick={handleVerify}
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-300 to-blue-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
        >
          {loading ? "Verifying..." : "Verify"}
        </button>

        <div className="mt-3 text-center">
          {!canResend ? (
            <p className="text-gray-400 text-sm">
              Resend available in {formatTime(timer)}
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="text-blue-400 text-sm hover:underline"
            >
              Resend OTP
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
