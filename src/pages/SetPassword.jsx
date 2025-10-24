import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Input from "../components/Input";
import setPasswordImage from "../assets/set-password.png"; // your visual
import api from "../api/api";

export default function SetPassword() {
  const navigate = useNavigate();
  const [token, setToken] = useState(""); // token from email link or copied manually
  const [form, setForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      alert("Passwords do not match.");
      return;
    }
    try {
      await api.post(`/reset-password?token=${token}`, form);
      alert("Password reset successful.");
      navigate("/login");
    } catch (err) {
      alert(err.response?.data || "Reset failed.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 p-4">
        <div className="flex justify-center items-center">
          <img src={setPasswordImage} alt="Reset Password Visual" className="w-80" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold mb-4">Reset Password</h2>
          <p className="text-sm text-gray-500 mb-6">
            Enter your new password below and the verification token.
          </p>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <Input
              type="text"
              name="token"
              placeholder="Reset Token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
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
            <button
              type="submit"
              className="bg-green-500 w-full text-white py-2 rounded-md"
            >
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
