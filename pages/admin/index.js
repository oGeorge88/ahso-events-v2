"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import Image from "next/image";

/**
 * Admin Login Page Component
 * 
 * Provides secure authentication for administrators and super administrators 
 * to access the administrative dashboard of the AHSO Events system.
 * 
 * Features:
 * - Email and password validation
 * - Real-time form validation
 * - Secure authentication flow
 * - Professional UI with accessibility features
 * - Error handling and loading states
 * - Support for both admin and superadmin roles
 */
export default function AdminLoginPage() {
  // Form state management
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  
  // UI state management
  const [uiState, setUiState] = useState({
    showPassword: false,
    error: "",
    loading: false,
    fieldErrors: {}
  });

  const router = useRouter();

  // Auto-clear error messages after 5 seconds
  useEffect(() => {
    if (uiState.error) {
      const timer = setTimeout(() => {
        setUiState(prev => ({ ...prev, error: "" }));
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [uiState.error]);

  /**
   * Validates individual form fields with comprehensive error checking
   * @param {string} name - Field name to validate
   * @param {string} value - Field value to validate
   * @returns {boolean} - True if field is valid
   */
  const validateField = useCallback((name, value) => {
    const newErrors = { ...uiState.fieldErrors };

    switch (name) {
      case "email":
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value.trim()) {
          newErrors.email = "Admin email is required";
        } else if (!emailRegex.test(value)) {
          newErrors.email = "Please enter a valid email address";
        } else {
          delete newErrors.email;
        }
        break;

      case "password":
        if (!value) {
          newErrors.password = "Password is required";
        } else if (value.length < 6) {
          newErrors.password = "Password must be at least 6 characters long";
        } else {
          delete newErrors.password;
        }
        break;

      default:
        break;
    }

    setUiState(prev => ({ ...prev, fieldErrors: newErrors }));
    return !newErrors[name];
  }, [uiState.fieldErrors]);

  /**
   * Handles form input changes with real-time validation
   * @param {string} field - The field being updated
   * @param {string} value - The new value
   */
  const handleInputChange = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    validateField(field, value);
  }, [validateField]);

  /**
   * Handles the admin login authentication process
   * @param {Event} e - Form submission event
   */
  const handleLogin = async (e) => {
    e.preventDefault();
    setUiState(prev => ({ ...prev, error: "" }));

    // Validate all fields before submission
    const isEmailValid = validateField("email", formData.email);
    const isPasswordValid = validateField("password", formData.password);

    if (!isEmailValid || !isPasswordValid) {
      setUiState(prev => ({ 
        ...prev, 
        error: "Please correct the errors below before proceeding." 
      }));
      return;
    }

    setUiState(prev => ({ ...prev, loading: true }));

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({ 
          email: formData.email, 
          password: formData.password 
        }),
      });

      // Parse the response data first, regardless of status
      const data = await response.json();

      if (response.ok) {
        // Success case
        if (data.success) {
          // Check if user has required role (admin or superadmin)
          const userRole = data.data?.role || data.role;
          
          if (userRole === "superadmin" || userRole === "admin") {
            // Store authentication data
            localStorage.setItem("admin_role", userRole);
            localStorage.setItem("admin_email", formData.email);
            localStorage.setItem("admin_name", data.data?.name || data.name || "");
            
            // Success feedback before redirect
            setUiState(prev => ({ ...prev, error: "" }));
            await router.push("/admin/dashboard");
          } else {
            setUiState(prev => ({ 
              ...prev, 
              error: "Insufficient permissions. Only administrators can access this portal." 
            }));
          }
        } else {
          setUiState(prev => ({ 
            ...prev, 
            error: data.message || "Login failed. Please try again." 
          }));
        }
      } else {
        // Handle error cases (401, 400, 403, etc.)
        if (response.status === 401) {
          // Unauthorized - invalid credentials
          setUiState(prev => ({ 
            ...prev, 
            error: data.message || "Invalid email or password. Please check your credentials." 
          }));
        } else if (response.status === 400) {
          // Bad request - validation errors
          setUiState(prev => ({ 
            ...prev, 
            error: data.message || "Please check your input and try again." 
          }));
        } else if (response.status === 403) {
          // Forbidden - account issues
          setUiState(prev => ({ 
            ...prev, 
            error: data.message || "Account access restricted. Contact system administrator." 
          }));
        } else if (response.status === 500) {
          // Server error
          setUiState(prev => ({ 
            ...prev, 
            error: data.message || "Server error. Please try again later." 
          }));
        } else {
          // Other errors
          setUiState(prev => ({ 
            ...prev, 
            error: data.message || `Authentication error (${response.status}). Please try again.` 
          }));
        }
      }
    } catch (err) {
      console.error("Authentication error:", err);
      setUiState(prev => ({ 
        ...prev, 
        error: "Network error. Please check your internet connection and try again." 
      }));
    } finally {
      setUiState(prev => ({ ...prev, loading: false }));
    }
  };

  /**
   * Toggles password visibility for better UX
   */
  const togglePasswordVisibility = useCallback(() => {
    setUiState(prev => ({ ...prev, showPassword: !prev.showPassword }));
  }, []);

  /**
   * Navigates to the specified route
   * @param {string} route - The route to navigate to
   */
  const navigateTo = useCallback((route) => {
    if (!uiState.loading) {
      router.push(route);
    }
  }, [router, uiState.loading]);

  // Dynamic CSS classes for form elements
  const inputClass = `
    w-full px-4 py-3 border-2 border-gray-300 rounded-xl bg-white text-gray-800 
    placeholder-gray-500 focus:outline-none focus:ring-3 focus:ring-purple-300 
    focus:border-purple-500 transition-all duration-200 ease-in-out
    disabled:opacity-50 disabled:cursor-not-allowed
    ${uiState.fieldErrors.email || uiState.fieldErrors.password ? 'border-red-400' : ''}
  `.trim();

  const buttonClass = `
    w-full py-3 rounded-xl text-white font-semibold transition-all duration-200 ease-in-out
    transform hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus:ring-3
    ${uiState.loading
      ? "bg-gray-400 cursor-not-allowed"
      : "bg-gradient-to-r from-purple-800 to-purple-600 hover:from-purple-900 hover:to-purple-700 focus:ring-purple-300 shadow-lg hover:shadow-xl"
    }
  `.trim();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 px-4 py-12 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-black bg-opacity-20"></div>
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-transparent via-purple-500/10 to-transparent"></div>
      
      {/* Header */}
      <div className="relative z-10 text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight drop-shadow-2xl">
          All Hallows Seminary
        </h1>
        <p className="text-xl md:text-2xl text-purple-100 font-light drop-shadow-lg">
          Onitsha
        </p>
        <div className="w-24 h-1 bg-gradient-to-r from-purple-300 to-indigo-300 mx-auto mt-4 rounded-full"></div>
      </div>

      {/* Login Card */}
      <div className="relative z-10 bg-white/95 backdrop-blur-sm p-8 md:p-10 rounded-3xl shadow-2xl w-full max-w-md border border-white/20">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-100 to-purple-50 rounded-2xl mb-4 shadow-inner">
            <Image
              src="/logo.png"
              alt="All Hallows Seminary Logo"
              width={48}
              height={48}
              className="rounded-xl"
              priority
            />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
            Admin Portal
          </h2>
          <p className="text-gray-600 text-sm">
            Administrator and Super Admin Access
          </p>
        </div>

        {/* Error/Success Message */}
        {uiState.error && (
          <div className={`mb-6 p-4 border-l-4 rounded-r-lg ${
            uiState.error.startsWith('✅') 
              ? 'bg-green-50 border-green-400' 
              : 'bg-red-50 border-red-400'
          }`}>
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <span className={`text-lg ${
                  uiState.error.startsWith('✅') ? 'text-green-400' : 'text-red-400'
                }`}>
                  {uiState.error.startsWith('✅') ? '✅' : '⚠️'}
                </span>
              </div>
              <div className="ml-3">
                <p className={`text-sm font-medium ${
                  uiState.error.startsWith('✅') ? 'text-green-700' : 'text-red-700'
                }`}>
                  {uiState.error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-6" noValidate>
          {/* Email Field */}
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
              Admin Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="Enter your administrative email"
              value={formData.email}
              onChange={(e) => handleInputChange("email", e.target.value)}
              required
              disabled={uiState.loading}
              className={inputClass}
              autoComplete="email"
              aria-describedby={uiState.fieldErrors.email ? "email-error" : undefined}
            />
            {uiState.fieldErrors.email && (
              <p id="email-error" className="text-red-500 text-sm flex items-center mt-1">
                <span className="mr-1">❌</span>
                {uiState.fieldErrors.email}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={uiState.showPassword ? "text" : "password"}
                placeholder="Enter your secure password"
                value={formData.password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                required
                disabled={uiState.loading}
                className={`${inputClass} pr-12`}
                autoComplete="current-password"
                aria-describedby={uiState.fieldErrors.password ? "password-error" : undefined}
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                disabled={uiState.loading}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700 transition-colors duration-200 disabled:opacity-50"
                tabIndex={-1}
                aria-label={uiState.showPassword ? "Hide password" : "Show password"}
              >
                <span className="text-lg">
                  {uiState.showPassword ? "🙈" : "👁️"}
                </span>
              </button>
            </div>
            {uiState.fieldErrors.password && (
              <p id="password-error" className="text-red-500 text-sm flex items-center mt-1">
                <span className="mr-1">❌</span>
                {uiState.fieldErrors.password}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={uiState.loading || Object.keys(uiState.fieldErrors).length > 0}
            className={buttonClass}
            aria-describedby="login-status"
          >
            <span className="flex items-center justify-center">
              {uiState.loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Authenticating...
                </>
              ) : (
                <>
                  <span className="mr-2">🔐</span>
                  Access Admin Portal
                </>
              )}
            </span>
          </button>
        </form>

        {/* Additional Actions */}
        <div className="mt-8 space-y-4">
          {/* Sign up link */}
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Need administrative access?{" "}
              <button
                onClick={() => navigateTo("/admin/signup")}
                disabled={uiState.loading}
                className="text-purple-600 font-semibold hover:text-purple-800 hover:underline transition-colors duration-200 disabled:opacity-50"
              >
                Request Admin Account
              </button>
            </p>
          </div>

          {/* Back to Home */}
          <button
            type="button"
            onClick={() => navigateTo("/home")}
            disabled={uiState.loading}
            className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200 ease-in-out font-medium shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="flex items-center justify-center">
              <span className="mr-2">←</span>
              Return to Home Page
            </span>
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 mt-8 text-center">
        <p className="text-purple-200 text-sm">
          © 2025 All Hallows Seminary, Onitsha. All rights reserved.
        </p>
      </div>
    </div>
  );
}
