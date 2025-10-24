import { Link } from "react-router-dom";
import Input from "../components/Input";
import verifyImage from "../assets/verify-code.png"; // Replace with your actual image

export default function VerifyCode() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 p-4">
        <div className="flex justify-center items-center">
          <img src={verifyImage} alt="Verify Code Visual" className="w-80" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold mb-4">Verify Code</h2>
          <p className="text-sm text-gray-500 mb-6">Enter the verification code sent to your email</p>
          <form className="space-y-4">
            <Input type="text" placeholder="Enter verification code" />
            <button className="bg-blue-500 w-full text-white py-2 rounded-md">Verify</button>
            <p className="text-sm text-center">
              Didn’t receive code? <button className="text-red-500 underline">Resend</button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
