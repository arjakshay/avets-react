import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Input from "../components/Input";
import setPasswordImage from "../assets/set-password.png";
import api from "../api/api";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = new URLSearchParams(location.search).get("token");

  const [form, setForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await api.post(`/reset-password?token=${token}`, form);
      setMessage("✅ Password reset successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      setError(err.response?.data || "Failed to reset password");
    }
  };

  if (!token) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-500 font-medium">Invalid or missing reset token.</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 p-4">
        <div className="flex justify-center items-center">
          <img src={setPasswordImage} alt="Reset Password Visual" className="w-80" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold mb-4">Reset Password</h2>
          <p className="text-sm text-gray-500 mb-6">
            Enter your new password below. The reset token is automatically taken from your email link.
          </p>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <Input
              type="password"
              name="newPassword"
              placeholder="New Password"
              value={form.newPassword}
              onChange={handleChange}
            />
            <Input
              type="password"
              name="confirmPassword"
              placeholder="Confirm New Password"
              value={form.confirmPassword}
              onChange={handleChange}
            />

            {error && <p className="text-red-500 text-sm">{error}</p>}
            {message && <p className="text-green-600 text-sm">{message}</p>}

            <button type="submit" className="bg-green-500 w-full text-white py-2 rounded-md">
              Reset Password
            </button>
            <p className="text-sm text-center">
              Back to{" "}
              <Link to="/login" className="text-red-500">
                Login
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
