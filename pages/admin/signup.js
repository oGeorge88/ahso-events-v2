import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Image from "next/image";
import { Eye, EyeOff, Lock, Mail, User, Shield, UserPlus } from "lucide-react";

const DEFAULT_PASSCODE = "adminispowerful";

export default function AdminSignup() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passcode, setPasscode] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const router = useRouter();

  // Auto-focus username input on component mount
  useEffect(() => {
    const usernameInput = document.getElementById('username-input');
    if (usernameInput) {
      usernameInput.focus();
    }
  }, []);

  // Clear error when user starts typing
  useEffect(() => {
    if (error && (username || email || password || passcode)) {
      setError("");
    }
  }, [username, email, password, passcode, error]);

  // Calculate password strength
  useEffect(() => {
    const calculateStrength = (password) => {
      let strength = 0;
      if (password.length >= 8) strength += 1;
      if (/[a-z]/.test(password)) strength += 1;
      if (/[A-Z]/.test(password)) strength += 1;
      if (/\d/.test(password)) strength += 1;
      if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 1;
      return strength;
    };
    setPasswordStrength(calculateStrength(password));
  }, [password]);

  // Form validation
  const isFormValid = 
    username.trim() && 
    email.trim() && 
    email.includes('@') && 
    password.trim() && 
    confirmPassword.trim() && 
    password === confirmPassword &&
    passcode.trim() &&
    passwordStrength >= 3;

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    // Comprehensive form validation
    if (!isFormValid) {
      setError("Please fill in all fields correctly");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (passwordStrength < 3) {
      setError("Password is too weak. Please use a stronger password");
      return;
    }

    if (passcode !== DEFAULT_PASSCODE) {
      setError("Invalid admin passcode. Please contact the system administrator");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/admin/signup", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim().toLowerCase(),
          password,
          passcode, // ✅ Include passcode for API validation
          role: "admin", // Always creates regular admin
        }),
      });

      // Parse the response data first, regardless of status
      const data = await res.json();

      if (res.ok) {
        // Success case
        if (data.success) {
          // Success feedback before redirect
          setError("");
          
          // Show success message
          const successMessage = `✅ ${data.message || 'Admin account created successfully!'}`;
          setError(successMessage);
          
          // Clear form
          setUsername("");
          setEmail("");
          setPassword("");
          setConfirmPassword("");
          setPasscode("");
          
          // Smooth redirect with a slight delay for better UX
          setTimeout(() => {
            router.push("/admin/login");
          }, 2000);
        } else {
          setError(data.message || "Signup failed. Please try again");
        }
      } else {
        // Handle error cases (409, 400, 403, etc.)
        if (res.status === 409) {
          // Conflict - email or username already exists
          setError(data.message || "An administrator with this email or username already exists");
        } else if (res.status === 403) {
          // Forbidden - invalid passcode or super admin exists
          setError(data.message || "Access forbidden. Please check your credentials");
        } else if (res.status === 400) {
          // Bad request - validation errors
          setError(data.message || "Please check your input and try again");
        } else {
          // Other errors
          setError(data.message || `Server error (${res.status}). Please try again`);
        }
      }
    } catch (err) {
      console.error("Signup error:", err);
      setError("Network error. Please check your connection and try again");
    } finally {
      setLoading(false);
    }
  };

  // Password strength indicator
  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 1) return "bg-red-500";
    if (passwordStrength <= 2) return "bg-yellow-500";
    if (passwordStrength <= 3) return "bg-blue-500";
    return "bg-green-500";
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength <= 1) return "Weak";
    if (passwordStrength <= 2) return "Fair";
    if (passwordStrength <= 3) return "Good";
    return "Strong";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#240046] via-[#3c096c] to-[#5a189a] px-4 py-8 relative">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 drop-shadow-lg">
            All Hallows Seminary
          </h1>
          <p className="text-lg text-white/80 font-medium">Onitsha</p>
        </div>

        {/* Signup Card */}
        <div className="bg-white/95 backdrop-blur-sm p-8 rounded-2xl shadow-2xl border border-white/20">
          {/* Logo and Title */}
          <div className="text-center mb-8">
            <div className="relative mb-4">
              <Image
                src="/logo.png"
                alt="All Hallows Seminary Logo"
                width={80}
                height={80}
                className="mx-auto drop-shadow-lg"
                priority
              />
            </div>
            <div className="flex items-center justify-center gap-2 mb-2">
              <UserPlus className="w-6 h-6 text-[#240046]" />
              <h2 className="text-2xl font-bold text-[#240046]">
                Admin Registration
              </h2>
            </div>
            <p className="text-gray-600 text-sm">
              Create your administrative account
            </p>
          </div>

          {/* Error/Success Message */}
          {error && (
            <div className={`mb-6 p-3 border-l-4 rounded-r-lg ${
              error.startsWith('✅') 
                ? 'bg-green-50 border-green-500' 
                : 'bg-red-50 border-red-500'
            }`}>
              <p className={`text-sm font-medium ${
                error.startsWith('✅') 
                  ? 'text-green-700' 
                  : 'text-red-700'
              }`}>
                {error}
              </p>
            </div>
          )}

          {/* Signup Form */}
          <form onSubmit={handleSignup} className="space-y-6" noValidate>

            {/* Username Field */}
            <div className="space-y-2">
              <label htmlFor="username-input" className="block text-sm font-medium text-gray-700">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="username-input"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5a189a] focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <label htmlFor="email-input" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email-input"
                  type="email"
                  placeholder="admin@allhallowsseminary.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5a189a] focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label htmlFor="password-input" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password-input"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5a189a] focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={loading}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors duration-200 disabled:cursor-not-allowed"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              
              {/* Password Strength Indicator */}
              {password && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-600">Password strength:</span>
                    <span className={`text-xs font-medium ${
                      passwordStrength <= 1 ? 'text-red-600' :
                      passwordStrength <= 2 ? 'text-yellow-600' :
                      passwordStrength <= 3 ? 'text-blue-600' : 'text-green-600'
                    }`}>
                      {getPasswordStrengthText()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${getPasswordStrengthColor()}`}
                      style={{ width: `${(passwordStrength / 5) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-2">
              <label htmlFor="confirm-password-input" className="block text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="confirm-password-input"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5a189a] focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  disabled={loading}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors duration-200 disabled:cursor-not-allowed"
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {confirmPassword && password !== confirmPassword && (
                <p className="text-red-600 text-xs mt-1">Passwords do not match</p>
              )}
            </div>

            {/* Admin Passcode Field */}
            <div className="space-y-2">
              <label htmlFor="passcode-input" className="block text-sm font-medium text-gray-700">
                Admin Passcode
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Shield className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="passcode-input"
                  type={showPasscode ? "text" : "password"}
                  placeholder="Enter admin passcode"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5a189a] focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((prev) => !prev)}
                  disabled={loading}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors duration-200 disabled:cursor-not-allowed"
                  aria-label={showPasscode ? "Hide passcode" : "Show passcode"}
                >
                  {showPasscode ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Contact the system administrator for the admin passcode
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !isFormValid}
              className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-all duration-200 transform ${
                loading || !isFormValid
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-[#240046] to-[#5a189a] hover:from-[#3c096c] hover:to-[#7b2cbf] hover:scale-[1.02] shadow-lg hover:shadow-xl"
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Creating Account...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  Create Admin Account
                </div>
              )}
            </button>
          </form>

          {/* Action Links */}
          <div className="mt-8 space-y-4">
            {/* Login Link */}
            <div className="text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{" "}
                <button
                  onClick={() => router.push("/admin/login")}
                  disabled={loading}
                  className="text-[#5a189a] font-medium hover:text-[#7b2cbf] hover:underline transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Sign In Here
                </button>
              </p>
            </div>

            {/* Back to Home */}
            <button
              type="button"
              onClick={() => router.push("/home")}
              disabled={loading}
              className="w-full py-2.5 px-4 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              ← Back to Home
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-white/60 text-sm">
            © 2025 All Hallows Seminary, Onitsha. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
