import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Input from "../components/Input";
import signupImage from "../assets/signup.png";
import api from "../api/api";

export default function Signup() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        userId: "",
        emailId: "",
        mobileNumber: "",
        password: "",
        confirmPassword: "",
        roleName: "" // Add roleName field
    });
    const [availableRoles, setAvailableRoles] = useState([]); // Store available roles
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [successMsg, setSuccessMsg] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingRoles, setIsLoadingRoles] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});

    // Fetch available roles on component mount
    useEffect(() => {
        fetchAvailableRoles();
    }, []);

    const fetchAvailableRoles = async () => {
        setIsLoadingRoles(true);
        try {
            const response = await api.get("available-roles");
            setAvailableRoles(response.data);
        } catch (err) {
            console.error("Failed to fetch roles:", err);
            // Set default roles if API call fails
            setAvailableRoles([
                { roleName: "EMPLOYEE", description: "Default employee role" },
                { roleName: "MANAGER", description: "Manager role" },
                { roleName: "ADMIN", description: "Administrator role" }
            ]);
        } finally {
            setIsLoadingRoles(false);
        }
    };

    const validateField = (name, value) => {
        let error = "";

        switch (name) {
            case "userId":
                if (!value.trim()) error = "User ID is required";
                else if (value.length < 3) error = "User ID must be at least 3 characters";
                break;
            case "emailId":
                if (!value.trim()) error = "Email is required";
                else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = "Please enter a valid email";
                break;
            case "mobileNumber":
                if (!value.trim()) error = "Mobile number is required";
                else if (!/^[0-9+\-\s()]{10,15}$/.test(value)) error = "Please enter a valid mobile number";
                break;
            case "password":
                if (!value) error = "Password is required";
                else if (value.length < 8) error = "Password must be at least 8 characters";
                else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) error = "Include uppercase, lowercase and numbers";
                break;
            case "confirmPassword":
                if (!value) error = "Please confirm your password";
                else if (value !== form.password) error = "Passwords do not match";
                break;
            case "roleName":
                if (!value.trim()) error = "Please select a role";
                break;
            default:
                break;
        }

        return error;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });

        // Clear field-specific error when user starts typing
        if (fieldErrors[name]) {
            const errors = { ...fieldErrors };
            delete errors[name];
            setFieldErrors(errors);
        }

        // Real-time password matching validation
        if ((name === "password" || name === "confirmPassword") && form.confirmPassword) {
            if (form.confirmPassword !== value && name === "password") {
                setFieldErrors({ ...fieldErrors, confirmPassword: "Passwords do not match" });
            } else if (form.confirmPassword === form.password && fieldErrors.confirmPassword === "Passwords do not match") {
                const errors = { ...fieldErrors };
                delete errors.confirmPassword;
                setFieldErrors(errors);
            }
        }

        // Clear general error when user makes changes
        if (errorMsg) setErrorMsg("");
    };

    const handleBlur = (e) => {
        const { name, value } = e.target;
        const error = validateField(name, value);

        if (error) {
            setFieldErrors({ ...fieldErrors, [name]: error });
        } else if (fieldErrors[name]) {
            const errors = { ...fieldErrors };
            delete errors[name];
            setFieldErrors(errors);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        
        // Validate all fields before submission
        const errors = {};
        Object.keys(form).forEach(key => {
            const error = validateField(key, form[key]);
            if (error) errors[key] = error;
        });
        
        // Check if passwords match
        if (form.password !== form.confirmPassword) {
            errors.confirmPassword = "Passwords do not match";
        }
        
        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            setErrorMsg("Please fix the errors below");
            return;
        }
        
        setIsLoading(true);
        
        try {
            await api.post("/register", form);
            setSuccessMsg("Registered successfully! Awaiting admin approval. Check your email for updates.");
            setTimeout(() => navigate("/login"), 2500);
        } catch (err) {
            let msg = "Registration failed. Please try again.";
            if (err.response) {
                if (typeof err.response.data === "string") {
                    msg = err.response.data;
                } else if (err.response.data?.message) {
                    msg = err.response.data.message;
                }
            }
            setErrorMsg(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row transform transition-all duration-300 hover:shadow-2xl">
                {/* Left side - Illustration */}
                <div className="md:w-2/5 bg-gradient-to-br from-blue-600 to-indigo-700 p-8 flex flex-col justify-center items-center text-white relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10">
                        <div className="absolute top-10% left-10% w-20 h-20 rounded-full bg-white"></div>
                        <div className="absolute top-60% left-70% w-16 h-16 rounded-full bg-white"></div>
                        <div className="absolute top-30% left-40% w-24 h-24 rounded-full bg-white"></div>
                    </div>

                    <div className="w-full max-w-xs mb-8 relative z-10">
                        <img src={signupImage} alt="Sign Up Visual" className="w-full drop-shadow-md transform hover:scale-105 transition-transform duration-500" />
                    </div>
                    <h3 className="text-2xl font-bold mb-4 text-center relative z-10">Welcome to AVETS</h3>
                    <p className="text-blue-100 text-center max-w-md relative z-10">
                        Join our platform to streamline your veterinary practice management with powerful tools and insights.
                    </p>

                    <div className="mt-8 flex space-x-2 relative z-10">
                        {[1, 2, 3].map((item) => (
                            <div key={item} className="w-2 h-2 rounded-full bg-white opacity-30"></div>
                        ))}
                    </div>
                </div>

                {/* Right side - Signup Form */}
                <div className="md:w-3/5 p-8 md:p-10">
                    <div className="text-center mb-6">
                        <h1 className="text-3xl font-bold text-gray-800">Create Account</h1>
                        <p className="text-gray-500 mt-2">Fill in your details to get started with AVETS</p>
                    </div>

                    <form className="space-y-5 mt-6" onSubmit={handleSubmit} noValidate>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Input
                                    type="text"
                                    name="userId"
                                    placeholder="User ID"
                                    value={form.userId}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={fieldErrors.userId}
                                    icon={
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                    }
                                    required
                                />
                            </div>
                            <div>
                                <Input
                                    type="email"
                                    name="emailId"
                                    placeholder="Email Address"
                                    value={form.emailId}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={fieldErrors.emailId}
                                    icon={
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <Input
                                type="text"
                                name="mobileNumber"
                                placeholder="Mobile Number"
                                value={form.mobileNumber}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={fieldErrors.mobileNumber}
                                icon={
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                }
                                required
                            />
                        </div>

                        {/* Role Selection Field */}
                        <div>
                            <label htmlFor="roleName" className="block text-sm font-medium text-gray-700 mb-2">
                                Select Role *
                            </label>
                            <div className="relative">
                                <select
                                    name="roleName"
                                    value={form.roleName}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors ${
                                        fieldErrors.roleName ? 'border-red-500' : 'border-gray-300'
                                    } ${isLoadingRoles ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    required
                                    disabled={isLoadingRoles}
                                >
                                    <option value="">Select a role</option>
                                    {availableRoles.map((role) => (
                                        <option key={role.roleName} value={role.roleName}>
                                            {role.roleName} - {role.description}
                                        </option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                                {isLoadingRoles && (
                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                        <svg className="animate-spin h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    </div>
                                )}
                            </div>
                            {fieldErrors.roleName && (
                                <p className="mt-1 text-sm text-red-600">{fieldErrors.roleName}</p>
                            )}
                        </div>

                        {/* Password Field with Show/Hide Button */}
                        <div className="relative">
                            <Input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Password"
                                value={form.password}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={fieldErrors.password}
                                required
                                className="pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-indigo-600 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 rounded-full p-1"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                    </svg>
                                )}
                            </button>
                        </div>

                        {/* Password strength indicator */}
                        {form.password && !fieldErrors.password && (
                            <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-xs font-medium text-gray-600 mb-1">Password strength</p>
                                <div className="w-full bg-gray-200 rounded-full h-1.5">
                                    <div
                                        className={`h-1.5 rounded-full ${form.password.length < 8 ? 'bg-red-500 w-1/4' :
                                                !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password) ? 'bg-yellow-500 w-2/4' :
                                                    'bg-green-500 w-full'
                                            }`}
                                    ></div>
                                </div>
                                <p className="text-xs mt-1 text-gray-500">
                                    {form.password.length < 8 ? 'Weak' :
                                        !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password) ? 'Medium' :
                                            'Strong'}
                                </p>
                            </div>
                        )}

                        {/* Confirm Password Field with Show/Hide Button */}
                        <div className="relative">
                            <Input
                                type={showConfirmPassword ? "text" : "password"}
                                name="confirmPassword"
                                placeholder="Confirm Password"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={fieldErrors.confirmPassword}
                                required
                                className="pr-10"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-indigo-600 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 rounded-full p-1"
                                aria-label={showConfirmPassword ? "Hide password confirmation" : "Show password confirmation"}
                            >
                                {showConfirmPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                    </svg>
                                )}
                            </button>
                        </div>

                        {/* Password match indicator */}
                        {form.confirmPassword && !fieldErrors.confirmPassword && form.password === form.confirmPassword && (
                            <div className="bg-green-50 p-2 rounded-lg">
                                <p className="text-xs text-green-600 flex items-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    Passwords match
                                </p>
                            </div>
                        )}

                        {/* Terms and conditions */}
                        <div className="flex items-start">
                            <div className="flex items-center h-5">
                                <input
                                    id="terms"
                                    name="terms"
                                    type="checkbox"
                                    className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                    required
                                />
                            </div>
                            <div className="ml-3 text-sm">
                                <label htmlFor="terms" className="font-medium text-gray-700">I agree to the</label>
                                {' '}
                                <a href="#" className="text-indigo-600 hover:text-indigo-500">Terms and Conditions</a>
                                {' '}
                                <label htmlFor="terms" className="font-medium text-gray-700">and</label>
                                {' '}
                                <a href="#" className="text-indigo-600 hover:text-indigo-500">Privacy Policy</a>
                            </div>
                        </div>

                        {errorMsg && (
                            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md animate-fade-in">
                                <div className="flex">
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

                        <button
                            type="submit"
                            className={`w-full py-3 px-4 rounded-lg text-white font-medium transition-all flex items-center justify-center ${isLoading
                                    ? "bg-gray-400 cursor-not-allowed"
                                    : "bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-700 hover:to-blue-600 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                }`}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Creating Account...
                                </>
                            ) : (
                                <>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                                    </svg>
                                    Create Account
                                </>
                            )}
                        </button>

                        <div className="text-center text-sm text-gray-600 pt-4 border-t border-gray-200">
                            Already have an account?{" "}
                            <Link to="/login" className="text-indigo-600 font-medium hover:text-indigo-500 transition-colors">
                                Login now
                            </Link>
                        </div>
                    </form>

                    {successMsg && (
                        <div className="mt-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-md shadow-sm animate-fade-in">
                            <div className="flex">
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
                </div>
            </div>
        </div>
    );
}