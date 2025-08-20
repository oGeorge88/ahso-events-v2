import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { 
  FiUser, 
  FiMail, 
  FiLock, 
  FiShield, 
  FiEye, 
  FiEyeOff, 
  FiArrowLeft,
  FiUserPlus,
  FiCheck,
  FiAlertTriangle,
  FiInfo
} from "react-icons/fi";

export default function CreateAdmin() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    superPasscode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasscode, setShowPasscode] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isFormValid, setIsFormValid] = useState(false);

  // Clear messages after timeout
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  // Validate form
  useEffect(() => {
    const isValid = formData.name.trim() && 
                   formData.email.trim() && 
                   formData.password.trim() && 
                   formData.superPasscode.trim() &&
                   Object.keys(fieldErrors).length === 0;
    setIsFormValid(isValid);
  }, [formData, fieldErrors]);

  const validateField = (name, value) => {
    const errors = { ...fieldErrors };

    switch (name) {
      case 'name':
        if (!value.trim()) {
          errors.name = 'Name is required';
        } else if (value.trim().length < 2) {
          errors.name = 'Name must be at least 2 characters';
        } else {
          delete errors.name;
        }
        break;
      
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value.trim()) {
          errors.email = 'Email is required';
        } else if (!emailRegex.test(value)) {
          errors.email = 'Please enter a valid email address';
        } else {
          delete errors.email;
        }
        break;
      
      case 'password':
        if (!value) {
          errors.password = 'Password is required';
        } else if (value.length < 6) {
          errors.password = 'Password must be at least 6 characters';
        } else {
          delete errors.password;
        }
        break;
      
      case 'superPasscode':
        if (!value) {
          errors.superPasscode = 'Super Admin Passcode is required';
        } else {
          delete errors.superPasscode;
        }
        break;
    }

    setFieldErrors(errors);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    validateField(name, value);
    // Clear general error when user starts typing
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Final validation
    Object.keys(formData).forEach(key => {
      validateField(key, formData[key]);
    });

    if (!isFormValid) {
      setError("Please fix all form errors before submitting.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/admin/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to create admin");

      setSuccess("Admin created successfully! Redirecting...");
      
      // Reset form
      setFormData({
        name: "",
        email: "",
        password: "",
        superPasscode: "",
      });
      setFieldErrors({});

      // Redirect after a short delay to show success message
      setTimeout(() => {
        router.push("/admin/manage");
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getInputClassName = (fieldName) => {
    const baseClasses = "w-full pl-12 pr-4 py-3 border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 bg-white text-gray-900 placeholder-gray-500 dark:bg-[#2a2a2a] dark:text-white dark:placeholder-gray-400";
    
    if (fieldErrors[fieldName]) {
      return `${baseClasses} border-red-300 focus:border-red-500 focus:ring-red-200`;
    } else if (formData[fieldName] && !fieldErrors[fieldName]) {
      return `${baseClasses} border-green-300 focus:border-green-500 focus:ring-green-200`;
    } else {
      return `${baseClasses} border-gray-300 focus:border-blue-500 focus:ring-blue-200 dark:border-gray-600`;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-blue-50 dark:from-[#0d0d0d] dark:to-[#1a1a2e] text-black dark:text-white">
      <Header />

      <main className="flex-grow flex flex-col items-center justify-center p-4 py-12">
        <div className="w-full max-w-lg">
          {/* Header Section */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full mb-4">
              <FiUserPlus className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Create New Administrator
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Add a new admin to help manage the All Hallows Seminary Events platform
            </p>
          </div>

          {/* Back Button */}
          <button
            onClick={() => router.push("/admin/manage")}
            className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors mb-6"
          >
            <FiArrowLeft className="w-4 h-4" />
            Back to Admin Management
          </button>

          {/* Form Card */}
          <div className="bg-white dark:bg-[#1c1c1c] rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 p-8">
            {/* Success Message */}
            {success && (
              <div className="mb-6 p-4 bg-green-100 dark:bg-green-900 border border-green-200 dark:border-green-700 rounded-lg">
                <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
                  <FiCheck className="w-5 h-5" />
                  {success}
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-100 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg">
                <div className="flex items-center gap-2 text-red-800 dark:text-red-200">
                  <FiAlertTriangle className="w-5 h-5" />
                  {error}
                </div>
              </div>
            )}

            {/* Info Box */}
            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg">
              <div className="flex items-start gap-2 text-blue-800 dark:text-blue-200">
                <FiInfo className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium mb-1">Super Admin Passcode Required</p>
                  <p>You&apos;ll need the super admin passcode to create new administrators. This ensures only authorized personnel can add new admin accounts.</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name Field */}
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={handleChange}
                    className={getInputClassName('name')}
                    required
                    spellCheck={false}
                  />
                  {formData.name && !fieldErrors.name && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <FiCheck className="h-5 w-5 text-green-500" />
                    </div>
                  )}
                </div>
                {fieldErrors.name && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{fieldErrors.name}</p>
                )}
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiMail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="admin@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={getInputClassName('email')}
                    required
                    spellCheck={false}
                  />
                  {formData.email && !fieldErrors.email && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      <FiCheck className="h-5 w-5 text-green-500" />
                    </div>
                  )}
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{fieldErrors.email}</p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiLock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Enter secure password"
                    value={formData.password}
                    onChange={handleChange}
                    className={getInputClassName('password')}
                    required
                    spellCheck={false}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <FiEyeOff className="h-5 w-5" /> : <FiEye className="h-5 w-5" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{fieldErrors.password}</p>
                )}
                {formData.password && !fieldErrors.password && (
                  <p className="mt-1 text-sm text-green-600 dark:text-green-400">Password strength: Good</p>
                )}
              </div>

              {/* Super Passcode Field */}
              <div>
                <label htmlFor="superPasscode" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Super Admin Passcode
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiShield className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type={showPasscode ? "text" : "password"}
                    id="superPasscode"
                    name="superPasscode"
                    placeholder="Enter super admin passcode"
                    value={formData.superPasscode}
                    onChange={handleChange}
                    className={getInputClassName('superPasscode')}
                    required
                    spellCheck={false}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode(!showPasscode)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPasscode ? <FiEyeOff className="h-5 w-5" /> : <FiEye className="h-5 w-5" />}
                  </button>
                </div>
                {fieldErrors.superPasscode && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{fieldErrors.superPasscode}</p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => router.push("/admin/manage")}
                  className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  disabled={loading || !isFormValid}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Creating Admin...
                    </>
                  ) : (
                    <>
                      <FiUserPlus className="w-5 h-5" />
                      Create Administrator
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Form Progress Indicator */}
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Form Completion</span>
                <span className={`font-semibold ${isFormValid ? 'text-green-600' : 'text-gray-500'}`}>
                  {Object.values(formData).filter(value => value.trim()).length}/4 fields completed
                </span>
              </div>
              <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${(Object.values(formData).filter(value => value.trim()).length / 4) * 100}%`
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
