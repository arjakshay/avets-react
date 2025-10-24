import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Input from "../components/Input";
import forgotImage from "../assets/forgot-password.png";
import api from "../api/api";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    userId: "",
    emailId: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // Clear messages when user starts typing
    if (successMsg || errorMsg) {
      setSuccessMsg("");
      setErrorMsg("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");
    
    try {
      await api.post("/forgot-password", form);
      setSuccessMsg("Password reset link has been sent to your email. Please check your inbox.");
    } catch (err) {
      const message = err.response?.data || "Request failed. Please try again.";
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row">
        {/* Left side - Illustration */}
        <div className="md:w-2/5 bg-gradient-to-br from-blue-500 to-indigo-600 p-8 flex flex-col justify-center items-center text-white">
          <div className="w-full max-w-xs mb-8">
            <img src={forgotImage} alt="Forgot Password Visual" className="w-full drop-shadow-md" />
          </div>
          <h3 className="text-2xl font-bold mb-4 text-center">Reset Your Password</h3>
          <p className="text-blue-100 text-center">
            No worries, we'll help you get back into your account in no time
          </p>
        </div>
        
        {/* Right side - Form */}
        <div className="md:w-3/5 p-8 md:p-10">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Forgot Password?</h1>
            <p className="text-gray-500 mt-2">
              Enter your user ID and email to receive a password reset link
            </p>
          </div>
          
          <form className="space-y-5 mt-8" onSubmit={handleSubmit}>
            <Input
              type="text"
              name="userId"
              placeholder="User ID"
              value={form.userId}
              onChange={handleChange}
              icon={
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              }
              required
            />
            
            <Input
              type="email"
              name="emailId"
              placeholder="Email Address"
              value={form.emailId}
              onChange={handleChange}
              icon={
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              }
              required
            />
            
            <button
              type="submit"
              className={`w-full py-3 px-4 rounded-lg text-white font-medium transition-all ${
                isLoading 
                  ? "bg-gray-400 cursor-not-allowed" 
                  : "bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-700 hover:to-blue-600 shadow-md hover:shadow-lg"
              }`}
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sending...
                </div>
              ) : "Send Reset Link"}
            </button>
            
            {errorMsg && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 1 001.414 1.414L10 11.414l1.293 1.293a1 1 1 001.414-1.414L11.414 10l1.293-1.293a1 1 1 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{errorMsg}</p>
                  </div>
                </div>
              </div>
            )}
            
            {successMsg && (
              <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-md">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-green-700">{successMsg}</p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="text-center text-sm text-gray-600">
              Remember your password?{" "}
              <Link to="/login" className="text-indigo-600 font-medium hover:text-indigo-500">
                Back to Login
              </Link>
            </div>
          </form>
          
          <div className="mt-8 bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">What to expect</h3>
                <p className="text-xs text-blue-600 mt-1">
                  You'll receive an email with instructions to reset your password. The link will expire in 1 hour for security reasons.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}