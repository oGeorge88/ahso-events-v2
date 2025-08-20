"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Image from "next/image";
import { Eye, EyeOff, Lock, Mail, Shield } from "lucide-react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const router = useRouter();

  // Auto-focus email input on component mount
  useEffect(() => {
    const emailInput = document.getElementById('email-input');
    if (emailInput) {
      emailInput.focus();
    }
  }, []);

  // Clear error when user starts typing
  useEffect(() => {
    if (error && (email || password)) {
      setError("");
    }
  }, [email, password, error]);

  // Form validation
  const isFormValid = email.trim() && password.trim() && email.includes('@');

  const handleLogin = async (e) => {
    e.preventDefault();
    
    // Validate form before submission
    if (!isFormValid) {
      setError("Please enter a valid email and password");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({ 
          email: email.trim().toLowerCase(), 
          password,
          rememberMe 
        }),
      });

      // Parse the response data first, regardless of status
      const data = await res.json();

      if (res.ok) {
        // Success case
        if (data.success) {
          // Check if user has required role (admin or superadmin)
          const userRole = data.data?.role || data.role;
          
          if (userRole === "superadmin" || userRole === "admin") {
            // Store authentication data
            localStorage.setItem("admin_role", userRole);
            localStorage.setItem("admin_email", email.trim().toLowerCase());
            localStorage.setItem("admin_name", data.data?.name || data.name || "");
            
            if (rememberMe) {
              localStorage.setItem("remember_admin", "true");
            }

            // Success feedback before redirect
            setError("");
            
            // Smooth redirect with a slight delay for better UX
            setTimeout(() => {
              router.push("/admin/dashboard");
            }, 500);
          } else {
            setError("Insufficient permissions. Only administrators can access this portal.");
          }
        } else {
          setError(data.message || "Login failed. Please try again.");
        }
      } else {
        // Handle error cases (401, 400, 403, etc.)
        if (res.status === 401) {
          // Unauthorized - invalid credentials
          setError(data.message || "Invalid email or password. Please check your credentials.");
        } else if (res.status === 400) {
          // Bad request - validation errors
          setError(data.message || "Please check your input and try again.");
        } else if (res.status === 403) {
          // Forbidden - account issues
          setError(data.message || "Account access restricted. Contact system administrator.");
        } else if (res.status === 500) {
          // Server error
          setError(data.message || "Server error. Please try again later.");
        } else {
          // Other errors
          setError(data.message || `Authentication error (${res.status}). Please try again.`);
        }
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#240046] via-[#3c096c] to-[#5a189a] px-4 py-8 relative">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 drop-shadow-lg">
            All Hallows Seminary
          </h1>
          <p className="text-lg text-white/80 font-medium">Onitsha</p>
        </div>

        {/* Login Card */}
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
              <Shield className="w-6 h-6 text-[#240046]" />
              <h2 className="text-2xl font-bold text-[#240046]">
                Admin Portal
              </h2>
            </div>
            <p className="text-gray-600 text-sm">
              Administrator and Super Admin Access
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

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-6" noValidate>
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
                  placeholder="Enter your secure password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5a189a] focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed"
                  autoComplete="current-password"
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
            </div>

            {/* Remember Me */}
            <div className="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={loading}
                className="h-4 w-4 text-[#5a189a] focus:ring-[#5a189a] border-gray-300 rounded disabled:cursor-not-allowed"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                Remember me for 30 days
              </label>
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
                  Authenticating...
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <Shield className="w-4 h-4" />
                  Sign In Securely
                </div>
              )}
            </button>
          </form>

          {/* Action Links */}
          <div className="mt-8 space-y-4">
            {/* Signup Link */}
            <div className="text-center">
              <p className="text-sm text-gray-600">
                Need an account?{" "}
                <button
                  onClick={() => router.push("/admin/signup")}
                  disabled={loading}
                  className="text-[#5a189a] font-medium hover:text-[#7b2cbf] hover:underline transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Request Access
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
