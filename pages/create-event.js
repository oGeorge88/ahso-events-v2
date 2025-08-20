import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Image from "next/image";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Calendar, 
  Clock, 
  Upload, 
  Image as ImageIcon, 
  Video, 
  X, 
  ArrowLeft, 
  LogOut,
  AlertCircle,
  CheckCircle,
  FileText,
  Tag,
  MapPin,
  Info,
  Check
} from "lucide-react";
import "react-toastify/dist/ReactToastify.css";

// Constants
const MAX_DESCRIPTION_WORDS = 200;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/avi', 'video/mov'];
const ALL_ACCEPTED_TYPES = [...ACCEPTED_IMAGE_TYPES, ...ACCEPTED_VIDEO_TYPES];

/**
 * Professional Event Creation Form
 * Enhanced with date ranges, time ranges, and advanced file upload validation
 * Includes word count limits, professional UI/UX, and comprehensive error handling
 */

export default function CreateEvent() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
    category: "",
    imageURL: "",
    location: "",
  });

  const [adminPasscode, setAdminPasscode] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showUploadOptions, setShowUploadOptions] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadType, setUploadType] = useState(""); // 'image' or 'video'
  const [wordCount, setWordCount] = useState(0);
  const [fileError, setFileError] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const fileInputRef = useRef(null);

  // Helper functions - wrapped in useCallback to prevent useEffect warnings
  const redirectToLogin = useCallback(() => {
    if (isRedirecting) return; // Prevent duplicate redirects
    setIsRedirecting(true);
    
    // Add a small delay to prevent race conditions
    setTimeout(() => {
      router.replace(`/create-login?redirect=${router.pathname}`);
    }, 100);
  }, [router, isRedirecting]);

  const countWords = useCallback((text) => {
    return text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  }, []);

  const formatFileSize = useCallback((bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }, []);

  const validateFile = useCallback((file) => {
    setFileError("");
    
    if (!file) return false;

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      setFileError(`File size too large. Maximum allowed: ${formatFileSize(MAX_FILE_SIZE)}`);
      return false;
    }

    // Check file type
    if (!ALL_ACCEPTED_TYPES.includes(file.type)) {
      setFileError("Unsupported file type. Please select a valid image or video file.");
      return false;
    }

    return true;
  }, [formatFileSize]);

  const isImageFile = useCallback((file) => {
    return ACCEPTED_IMAGE_TYPES.includes(file.type);
  }, []);

  const isVideoFile = useCallback((file) => {
    return ACCEPTED_VIDEO_TYPES.includes(file.type);
  }, []);

  // Date validation helper
  const isValidDateRange = useCallback(() => {
    if (!formData.startDate || !formData.endDate) return true; // Allow empty dates
    return new Date(formData.startDate) <= new Date(formData.endDate);
  }, [formData.startDate, formData.endDate]);

  // Time validation helper
  const isValidTimeRange = useCallback(() => {
    if (!formData.startTime || !formData.endTime) return true; // Allow empty times
    if (formData.startDate !== formData.endDate) return true; // Different days, time order doesn't matter
    return formData.startTime <= formData.endTime;
  }, [formData.startTime, formData.endTime, formData.startDate, formData.endDate]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient || isRedirecting) return;

    const auth = localStorage.getItem("create_event_auth");
    const authTime = localStorage.getItem("create_event_auth_time");

    if (auth !== "true" || !authTime) {
      redirectToLogin();
      return;
    }

    const now = Date.now();
    const sessionAge = now - parseInt(authTime);
    const maxAge = 30 * 60 * 1000; // 30 mins

    if (sessionAge > maxAge) {
      localStorage.removeItem("create_event_auth");
      localStorage.removeItem("create_event_auth_time");
      redirectToLogin();
      return;
    }

    setAuthChecked(true);
  }, [isClient, redirectToLogin, isRedirecting]);

  // Update word count when description changes
  useEffect(() => {
    setWordCount(countWords(formData.description));
  }, [formData.description, countWords]);

  useEffect(() => {
    if (!authChecked) return;

    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories");
        const data = await res.json();
        if (res.ok && Array.isArray(data.data) && data.data.length > 0) {
          setCategories(data.data);
        } else {
          setDefaultCategories();
        }
      } catch {
        setDefaultCategories();
      }
    };

    const setDefaultCategories = () => {
      setCategories([
        { id: "1", name: "Seminar" },
        { id: "2", name: "Workshop" },
        { id: "3", name: "Social" },
        { id: "4", name: "Religious" },
        { id: "5", name: "Academic" },
      ]);
    };

    fetchCategories();
  }, [authChecked]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear errors when user starts typing
    if (error) setError("");
    if (fileError) setFileError("");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsValidating(true);
    setFileError("");

    if (!validateFile(file)) {
      setIsValidating(false);
      setUploadedFile(null);
      setUploadType("");
      return;
    }

    setUploadedFile(file);
    
    if (isImageFile(file)) {
      setUploadType("image");
      const reader = new FileReader();
      reader.onload = () => {
        setFormData((prev) => ({ ...prev, imageURL: reader.result }));
        setIsValidating(false);
      };
      reader.readAsDataURL(file);
    } else if (isVideoFile(file)) {
      setUploadType("video");
      // For videos, we'll store the file object and handle it differently
      setFormData((prev) => ({ ...prev, imageURL: "" })); // Clear image URL for videos
      setIsValidating(false);
    }
  };

  const removeUploadedFile = () => {
    setUploadedFile(null);
    setUploadType("");
    setFormData((prev) => ({ ...prev, imageURL: "" }));
    setFileError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUrlChange = (e) => {
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, imageURL: value }));
    // If user enters URL, clear uploaded file
    if (value && uploadedFile) {
      removeUploadedFile();
    }
  };

  const handleCategorySelect = (catName) => {
    setFormData((prev) => ({ ...prev, category: catName }));
  };

  const convertDateFormat = (isoDate) => {
    const [year, month, day] = isoDate.split("-");
    return `${day}/${month}/${year}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    // Validation checks
    if (adminPasscode !== "adminispowerful") {
      setError("Invalid admin passcode.");
      return;
    }

    if (wordCount > MAX_DESCRIPTION_WORDS) {
      setError(`Description exceeds maximum word limit of ${MAX_DESCRIPTION_WORDS} words.`);
      return;
    }

    if (!isValidDateRange()) {
      setError("End date cannot be before start date.");
      return;
    }

    if (!isValidTimeRange()) {
      setError("End time cannot be before start time on the same day.");
      return;
    }

    setLoading(true);

    try {
      // Map our form data to the API's expected format
      const submitData = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        imageURL: formData.imageURL || ""
      };

      // Format date for API (use startDate, or endDate if no startDate)
      const eventDate = formData.startDate || formData.endDate;
      if (eventDate) {
        submitData.date = convertDateFormat(eventDate);
      } else {
        setError("Please provide at least a start date for the event.");
        setLoading(false);
        return;
      }

      // Format time for API (use startTime, or endTime if no startTime)
      const eventTime = formData.startTime || formData.endTime;
      if (eventTime) {
        submitData.time = eventTime;
      } else {
        setError("Please provide at least a start time for the event.");
        setLoading(false);
        return;
      }

      // Add additional metadata for future use (these won't be processed by current API)
      if (formData.endDate && formData.endDate !== formData.startDate) {
        submitData.isMultiDay = true;
        submitData.endDate = convertDateFormat(formData.endDate);
      }
      
      if (formData.endTime && formData.endTime !== formData.startTime) {
        submitData.hasEndTime = true;
        submitData.endTime = formData.endTime;
      }

      if (formData.location) {
        submitData.location = formData.location;
      }

      // Handle file upload for videos (images are already base64 encoded)
      if (uploadedFile && isVideoFile(uploadedFile)) {
        // For videos, you might want to upload to a file server
        // For now, we'll store the filename as a note
        submitData.videoFile = uploadedFile.name;
        submitData.videoSize = formatFileSize(uploadedFile.size);
        // Add video info to description for now
        submitData.description += `\n\n[Video attachment: ${uploadedFile.name} (${formatFileSize(uploadedFile.size)})]`;
      }

      console.log("Submitting data:", {
        ...submitData,
        imageURL: submitData.imageURL ? `[${submitData.imageURL.length} chars]` : "none"
      }); // Debug log

      const res = await fetch("/api/createEvent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Submission failed");

      toast.success("Event created successfully!");
      setSuccessMessage("🎉 Event created successfully!");

      // Reset form after successful submission
      setFormData({
        name: "",
        description: "",
        startDate: "",
        endDate: "",
        startTime: "",
        endTime: "",
        category: "",
        imageURL: "",
        location: "",
      });
      setAdminPasscode("");
      setShowUploadOptions(false);
      removeUploadedFile();
      setWordCount(0);
    } catch (err) {
      console.error("Submit error:", err); // Debug log
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isClient || isRedirecting) return null;
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Create Event - All Hallows Seminary</title>
        <meta name="description" content="Create a new event for All Hallows Seminary" />
      </Head>
      
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
            <motion.button
              onClick={() => router.push("/")}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mb-4 sm:mb-0"
              whileHover={{ x: -4 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Home
            </motion.button>

            <motion.button
              onClick={() => {
                if (isRedirecting) return; // Prevent duplicate redirects
                setIsRedirecting(true);
                localStorage.removeItem("create_event_auth");
                localStorage.removeItem("create_event_auth_time");
                
                // Add a small delay to prevent race conditions
                setTimeout(() => {
                  router.replace("/create-login");
                }, 100);
              }}
              className="flex items-center text-red-600 hover:text-red-700 transition-colors"
              whileHover={{ scale: 1.02 }}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </motion.button>
          </div>

          {/* Title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Create New Event</h1>
            <p className="text-gray-600">Add a new event to the All Hallows Seminary calendar</p>
          </motion.div>

          {/* Messages */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center"
              >
                <AlertCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0" />
                <p className="text-red-700 font-medium">{error}</p>
              </motion.div>
            )}

            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center"
              >
                <CheckCircle className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                <p className="text-green-700 font-medium">{successMessage}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <motion.form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl shadow-lg p-8 space-y-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {/* Event Title */}
            <div className="space-y-2">
              <label className="flex items-center text-gray-700 font-semibold">
                <FileText className="w-5 h-5 mr-2 text-indigo-600" />
                Event Title *
              </label>
              <input
                name="name"
                placeholder="Enter event title (e.g., 'Seminary Open House')"
                value={formData.name}
                onChange={handleChange}
                className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                required
              />
            </div>

            {/* Event Description with Word Count */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="flex items-center text-gray-700 font-semibold">
                  <FileText className="w-5 h-5 mr-2 text-indigo-600" />
                  Event Description *
                </label>
                <div className={`text-sm font-medium ${
                  wordCount > MAX_DESCRIPTION_WORDS 
                    ? 'text-red-600' 
                    : wordCount > MAX_DESCRIPTION_WORDS * 0.8 
                      ? 'text-yellow-600' 
                      : 'text-gray-500'
                }`}>
                  {wordCount}/{MAX_DESCRIPTION_WORDS} words
                </div>
              </div>
              <textarea
                name="description"
                placeholder="Describe your event in detail..."
                value={formData.description}
                onChange={handleChange}
                className={`w-full p-4 border rounded-lg h-32 resize-none text-gray-900 focus:ring-2 focus:border-transparent transition-all ${
                  wordCount > MAX_DESCRIPTION_WORDS 
                    ? 'border-red-300 focus:ring-red-500' 
                    : 'border-gray-300 focus:ring-indigo-500'
                }`}
                required
              />
              {wordCount > MAX_DESCRIPTION_WORDS && (
                <p className="text-red-600 text-sm flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  Description exceeds the {MAX_DESCRIPTION_WORDS} word limit
                </p>
              )}
            </div>

            {/* Date Range */}
            <div className="space-y-4">
              <label className="flex items-center text-gray-700 font-semibold">
                <Calendar className="w-5 h-5 mr-2 text-indigo-600" />
                Event Dates
              </label>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
                <div className="flex items-start">
                  <Info className="w-4 h-4 text-amber-500 mr-2 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-amber-700">
                    <strong>Note:</strong> The main event date will be the start date. End date information will be stored for future multi-day event support.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm text-gray-600">Start Date *</label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-gray-600">End Date (optional)</label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    min={formData.startDate}
                    className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>
              {!isValidDateRange() && formData.startDate && formData.endDate && (
                <p className="text-red-600 text-sm flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  End date cannot be before start date
                </p>
              )}
            </div>

            {/* Time Range */}
            <div className="space-y-4">
              <label className="flex items-center text-gray-700 font-semibold">
                <Clock className="w-5 h-5 mr-2 text-indigo-600" />
                Event Times
              </label>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
                <div className="flex items-start">
                  <Info className="w-4 h-4 text-amber-500 mr-2 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-amber-700">
                    <strong>Note:</strong> The main event time will be the start time. End time information will be stored for future time range support.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm text-gray-600">Start Time *</label>
                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-gray-600">End Time (optional)</label>
                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
              </div>
              {!isValidTimeRange() && formData.startTime && formData.endTime && formData.startDate === formData.endDate && (
                <p className="text-red-600 text-sm flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  End time cannot be before start time on the same day
                </p>
              )}
            </div>

            {/* Location */}
            <div className="space-y-2">
              <label className="flex items-center text-gray-700 font-semibold">
                <MapPin className="w-5 h-5 mr-2 text-indigo-600" />
                Location
              </label>
              <input
                name="location"
                placeholder="Enter event location (e.g., 'Seminary Chapel')"
                value={formData.location}
                onChange={handleChange}
                className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>

            {/* File Upload Section */}
            <div className="space-y-4">
              <label className="flex items-center text-gray-700 font-semibold">
                <Upload className="w-5 h-5 mr-2 text-indigo-600" />
                Event Media
              </label>
              
              {/* File Upload Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <Info className="w-5 h-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-blue-700">
                    <p className="font-medium mb-1">Supported formats:</p>
                    <p><strong>Images:</strong> JPEG, JPG, PNG, GIF, WebP</p>
                    <p><strong>Videos:</strong> MP4, WebM, OGG, AVI, MOV</p>
                    <p className="mt-2"><strong>Maximum file size:</strong> {formatFileSize(MAX_FILE_SIZE)}</p>
                  </div>
                </div>
              </div>

              {/* Upload Controls */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <motion.button
                    type="button"
                    onClick={() => setShowUploadOptions(!showUploadOptions)}
                    className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center ${
                      uploadedFile || formData.imageURL
                        ? "bg-green-600 text-white hover:bg-green-700"
                        : "bg-indigo-600 text-white hover:bg-indigo-700"
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Upload className="w-5 h-5 mr-2" />
                    {uploadedFile || formData.imageURL ? "Change Media" : "Add Media"}
                  </motion.button>

                  {(uploadedFile || formData.imageURL) && (
                    <motion.button
                      type="button"
                      onClick={removeUploadedFile}
                      className="px-4 py-3 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors flex items-center"
                      whileHover={{ scale: 1.02 }}
                    >
                      <X className="w-4 h-4 mr-2" />
                      Remove
                    </motion.button>
                  )}
                </div>

                {/* File Upload Options */}
                <AnimatePresence>
                  {showUploadOptions && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border border-gray-200 rounded-lg p-6 bg-gray-50"
                    >
                      <div className="space-y-4">
                        {/* File Upload Button */}
                        <motion.button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-indigo-400 hover:bg-indigo-50 transition-all flex flex-col items-center"
                          whileHover={{ scale: 1.01 }}
                          disabled={isValidating}
                        >
                          {isValidating ? (
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                          ) : (
                            <>
                              <div className="flex items-center mb-2">
                                <ImageIcon className="w-6 h-6 text-gray-400 mr-2" />
                                <Video className="w-6 h-6 text-gray-400" />
                              </div>
                              <p className="text-gray-600 font-medium">Upload Image or Video</p>
                              <p className="text-sm text-gray-500 mt-1">Click to select from your device</p>
                            </>
                          )}
                        </motion.button>

                        <input
                          ref={fileInputRef}
                          type="file"
                          accept={ALL_ACCEPTED_TYPES.join(',')}
                          onChange={handleFileUpload}
                          className="hidden"
                        />

                        {/* URL Input */}
                        <div className="relative">
                          <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-300" />
                          </div>
                          <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-gray-50 text-gray-500">or</span>
                          </div>
                        </div>

                        <input
                          type="url"
                          name="imageURL"
                          placeholder="Paste image/video URL here..."
                          value={formData.imageURL}
                          onChange={handleUrlChange}
                          className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* File Error */}
                {fileError && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center"
                  >
                    <AlertCircle className="w-5 h-5 text-red-500 mr-2 flex-shrink-0" />
                    <p className="text-red-700 text-sm">{fileError}</p>
                  </motion.div>
                )}

                {/* File Preview */}
                {(uploadedFile || formData.imageURL) && !fileError && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-gray-200 rounded-lg p-4 bg-white"
                  >
                    <div className="flex items-start space-x-4">
                      {uploadedFile && uploadType === "image" && (
                        <div className="w-24 h-24 relative rounded-lg overflow-hidden flex-shrink-0">
                          <Image
                            src={formData.imageURL}
                            alt="Preview"
                            fill
                            style={{ objectFit: "cover" }}
                          />
                        </div>
                      )}
                      
                      {uploadedFile && uploadType === "video" && (
                        <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Video className="w-8 h-8 text-gray-500" />
                        </div>
                      )}

                      {formData.imageURL && !uploadedFile && (
                        <div className="w-24 h-24 relative rounded-lg overflow-hidden flex-shrink-0">
                          <Image
                            src={formData.imageURL}
                            alt="Preview"
                            fill
                            style={{ objectFit: "cover" }}
                          />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center mb-2">
                          <Check className="w-5 h-5 text-green-500 mr-2" />
                          <p className="text-sm font-medium text-gray-900">
                            {uploadedFile ? uploadedFile.name : "External URL"}
                          </p>
                        </div>
                        {uploadedFile && (
                          <p className="text-sm text-gray-500">
                            {formatFileSize(uploadedFile.size)} • {uploadType}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Category Selection */}
            <div className="space-y-4">
              <label className="flex items-center text-gray-700 font-semibold">
                <Tag className="w-5 h-5 mr-2 text-indigo-600" />
                Event Category *
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {categories.map((cat) => (
                  <motion.button
                    key={cat.id}
                    type="button"
                    className={`px-4 py-3 rounded-lg text-sm font-semibold transition-all border ${
                      formData.category === cat.name
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                        : "bg-white text-gray-700 border-gray-300 hover:border-indigo-300 hover:bg-indigo-50"
                    }`}
                    onClick={() => handleCategorySelect(cat.name)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {cat.name}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Admin Passcode */}
            <div className="space-y-2">
              <label className="flex items-center text-gray-700 font-semibold">
                <AlertCircle className="w-5 h-5 mr-2 text-red-600" />
                Admin Passcode *
              </label>
              <input
                type="password"
                value={adminPasscode}
                onChange={(e) => setAdminPasscode(e.target.value)}
                placeholder="Enter admin passcode to create event"
                className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                required
              />
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              className={`w-full py-4 rounded-lg font-semibold text-lg transition-all flex items-center justify-center ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800"
              } text-white`}
              disabled={loading || wordCount > MAX_DESCRIPTION_WORDS}
              whileHover={!loading ? { scale: 1.01 } : {}}
              whileTap={!loading ? { scale: 0.99 } : {}}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                  Publishing Event...
                </>
              ) : (
                <>
                  <CheckCircle className="w-6 h-6 mr-3" />
                  Publish Event
                </>
              )}
            </motion.button>
          </motion.form>
        </div>
      </div>
    </>
  );
}
