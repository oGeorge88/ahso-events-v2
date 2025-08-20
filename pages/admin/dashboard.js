import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Image from "next/image";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Users, 
  Calendar, 
  Clock, 
  Upload, 
  Image as ImageIcon, 
  Video, 
  X, 
  Check, 
  AlertCircle, 
  FileText, 
  MapPin, 
  Tag, 
  Info,
  Eye,
  EyeOff,
  Settings,
  LogOut,
  Sparkles,
  Search,
  Filter
} from "lucide-react";
import EventCard from "@/components/EventCard";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "react-toastify/dist/ReactToastify.css";

// Constants for enhanced form validation
const MAX_DESCRIPTION_WORDS = 200;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/avi', 'video/mov'];
const ALL_ACCEPTED_TYPES = [...ACCEPTED_IMAGE_TYPES, ...ACCEPTED_VIDEO_TYPES];

export default function AdminDashboard() {
  // Event-related states
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  const [adminPasscode, setAdminPasscode] = useState("");
  const [showUploadOptions, setShowUploadOptions] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadType, setUploadType] = useState(""); // 'image' or 'video'
  const [wordCount, setWordCount] = useState(0);
  const [fileError, setFileError] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const fileInputRef = useRef(null);
  const [currentEvent, setCurrentEvent] = useState({
    _id: "",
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

  // Admin-related states
  const [adminList, setAdminList] = useState([]);
  const [showAdminList, setShowAdminList] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isAdminEditing, setIsAdminEditing] = useState(false);
  const [adminFormLoading, setAdminFormLoading] = useState(false);
  const [adminFormError, setAdminFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [currentAdmin, setCurrentAdmin] = useState({
    _id: "",
    name: "",
    email: "",
    password: "",
    role: "admin",
  });

  const router = useRouter();

  // Helper functions - wrapped in useCallback to prevent useEffect warnings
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
    if (!currentEvent.startDate || !currentEvent.endDate) return true;
    return new Date(currentEvent.startDate) <= new Date(currentEvent.endDate);
  }, [currentEvent.startDate, currentEvent.endDate]);

  // Time validation helper
  const isValidTimeRange = useCallback(() => {
    if (!currentEvent.startTime || !currentEvent.endTime) return true;
    if (currentEvent.startDate !== currentEvent.endDate) return true;
    return currentEvent.startTime <= currentEvent.endTime;
  }, [currentEvent.startTime, currentEvent.endTime, currentEvent.startDate, currentEvent.endDate]);

  // Filter events based on search and category
  useEffect(() => {
    let filtered = events;
    
    if (searchTerm) {
      filtered = filtered.filter(event => 
        event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedCategory) {
      filtered = filtered.filter(event => event.category === selectedCategory);
    }
    
    setFilteredEvents(filtered);
  }, [events, searchTerm, selectedCategory]);

  // Update word count when description changes
  useEffect(() => {
    setWordCount(countWords(currentEvent.description));
  }, [currentEvent.description, countWords]);

  // Fetch events from API with cache busting
  const fetchEvents = useCallback(async (bustCache = false) => {
    try {
      const url = bustCache ? `/api/eventsAll?_t=${Date.now()}` : "/api/eventsAll";
      const res = await axios.get(url);
      if (res.data.success && Array.isArray(res.data.data)) {
        setEvents(res.data.data);
        console.log('Events refreshed:', res.data.data.length, 'events loaded');
      } else {
        console.error('Invalid events response:', res.data);
        throw new Error(res.data.message || "Invalid events data received");
      }
    } catch (err) {
      console.error("Error fetching events:", err);
      toast.error("Failed to fetch events. Please refresh the page.");
    }
  }, []);

  // Fetch admins from API
  const fetchAdmins = useCallback(async () => {
    try {
      const res = await axios.get("/api/admin/manage");
      if (res.data.success) {
        setAdminList(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching admins:", err);
      toast.error("Failed to fetch admins");
    }
  }, []);

  // Fetch categories for events
  const fetchCategories = useCallback(async () => {
    const defaultCategories = [
      { id: "1", name: "Seminar" },
      { id: "2", name: "Workshop" },
      { id: "3", name: "Social" },
      { id: "4", name: "Religious" },
      { id: "5", name: "Academic" },
    ];
    
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      setCategories(data.data || defaultCategories);
    } catch {
      setCategories(defaultCategories);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
    fetchCategories();
    fetchAdmins();
  }, [fetchEvents, fetchCategories, fetchAdmins]);

  // EVENT MODAL HANDLERS

  const openCreateModal = () => {
    setIsEditing(false);
    setCurrentEvent({
      _id: "",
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
    setError("");
    setFileError("");
    setUploadedFile(null);
    setUploadType("");
    setWordCount(0);
    setShowUploadOptions(false);
    setIsModalOpen(true);
  };

  const openEditModal = (event) => {
    setIsEditing(true);
    
    // Handle legacy date format
    let startDate = "";
    let endDate = "";
    if (event.date) {
      const eventDate = new Date(event.date);
      if (!isNaN(eventDate.getTime())) {
        startDate = eventDate.toISOString().slice(0, 10);
        endDate = event.endDate ? new Date(event.endDate).toISOString().slice(0, 10) : "";
      }
    }

    setCurrentEvent({
      ...event,
      startDate: startDate,
      endDate: endDate,
      startTime: event.time || event.startTime || "",
      endTime: event.endTime || "",
      location: event.location || "",
    });
    setAdminPasscode("");
    setError("");
    setFileError("");
    setUploadedFile(null);
    setUploadType("");
    setShowUploadOptions(false);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (!loading) {
      setIsModalOpen(false);
      setError("");
      setFileError("");
      setUploadedFile(null);
      setUploadType("");
      setShowUploadOptions(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCurrentEvent((prev) => ({ ...prev, [name]: value }));
    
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
        setCurrentEvent((prev) => ({ ...prev, imageURL: reader.result }));
        setIsValidating(false);
      };
      reader.readAsDataURL(file);
    } else if (isVideoFile(file)) {
      setUploadType("video");
      setCurrentEvent((prev) => ({ ...prev, imageURL: "" }));
      setIsValidating(false);
    }
  };

  const removeUploadedFile = () => {
    setUploadedFile(null);
    setUploadType("");
    setCurrentEvent((prev) => ({ ...prev, imageURL: "" }));
    setFileError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUrlChange = (e) => {
    const { value } = e.target;
    setCurrentEvent((prev) => ({ ...prev, imageURL: value }));
    if (value && uploadedFile) {
      removeUploadedFile();
    }
  };

  const handleCategorySelect = (catName) => {
    setCurrentEvent((prev) => ({ ...prev, category: catName }));
  };

  const handleDelete = async (id) => {
    const passcode = prompt("Enter admin passcode to delete this event:");
    if (!passcode) return;
    
    if (passcode !== "adminispowerful") {
      alert("Invalid admin passcode.");
      return;
    }

    if (!confirm("Are you sure you want to delete this event?")) return;

    setLoading(true);
    try {
      const response = await axios.delete(`/api/admin/events/${id}`, {
        data: { passcode: passcode }
      });
      
      if (response.data.success) {
        toast.success("Event deleted successfully!");
        
        // Clear any existing searches/filters to refresh the view
        setSearchTerm("");
        setSelectedCategory("");
        
        // Force refresh events with cache busting
        await fetchEvents(true);
      } else {
        throw new Error(response.data.message || "Deletion failed");
      }
    } catch (err) {
      console.error("Error deleting event:", err);
      const errorMessage = err.response?.data?.message || "Failed to delete event. Please try again.";
      alert(`Error: ${errorMessage}`);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation checks
    if (adminPasscode !== "adminispowerful") {
      setError("Invalid admin passcode.");
      return;
    }

    if (!currentEvent.name.trim()) {
      setError("Event name is required.");
      return;
    }

    if (!currentEvent.startDate) {
      setError("Start date is required.");
      return;
    }

    if (!currentEvent.startTime) {
      setError("Start time is required.");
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
      // Convert date format for legacy API compatibility
      const convertDateFormat = (isoDate) => {
        const [year, month, day] = isoDate.split("-");
        return `${day}/${month}/${year}`;
      };

      // Prepare data for API
      const submitData = {
        name: currentEvent.name,
        description: currentEvent.description,
        category: currentEvent.category,
        imageURL: currentEvent.imageURL || "",
        location: currentEvent.location || "",
        // Primary date/time for legacy compatibility
        date: convertDateFormat(currentEvent.startDate),
        time: currentEvent.startTime,
        // Enhanced fields for future use
        startDate: convertDateFormat(currentEvent.startDate),
        endDate: currentEvent.endDate ? convertDateFormat(currentEvent.endDate) : "",
        startTime: currentEvent.startTime,
        endTime: currentEvent.endTime || "",
        isMultiDay: currentEvent.endDate && currentEvent.endDate !== currentEvent.startDate,
        hasEndTime: currentEvent.endTime && currentEvent.endTime !== currentEvent.startTime,
      };

      // Handle file upload for videos
      if (uploadedFile && isVideoFile(uploadedFile)) {
        submitData.videoFile = uploadedFile.name;
        submitData.videoSize = formatFileSize(uploadedFile.size);
        submitData.description += `\n\n[Video attachment: ${uploadedFile.name} (${formatFileSize(uploadedFile.size)})]`;
      }

      if (isEditing) {
        const response = await axios.put(`/api/admin/events/${currentEvent._id}`, {
          ...submitData,
          passcode: adminPasscode
        });
        
        if (response.data.success) {
          toast.success("Event updated successfully!");
          
          // Clear any existing searches/filters to show the updated event
          setSearchTerm("");
          setSelectedCategory("");
          
          // Force refresh events with cache busting
          await fetchEvents(true);
          
          // Close modal after successful update
          closeModal();
        } else {
          throw new Error(response.data.message || "Update failed");
        }
      } else {
        const response = await axios.post("/api/admin/events", submitData);
        
        if (response.data.success) {
          toast.success("Event created successfully!");
          
          // Clear any existing searches/filters to show the new event
          setSearchTerm("");
          setSelectedCategory("");
          
          // Force refresh events with cache busting
          await fetchEvents(true);
          
          // Close modal after successful creation
          closeModal();
        } else {
          throw new Error(response.data.message || "Creation failed");
        }
      }
    } catch (err) {
      console.error("Error saving event:", err);
      const errorMessage = err.response?.data?.message || "Failed to save event. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // ADMIN MODAL HANDLERS

  const openCreateAdminModal = () => {
    setIsAdminEditing(false);
    setCurrentAdmin({
      _id: "",
      name: "",       // Added name here
      email: "",
      password: "",
      role: "admin",
    });
    setAdminFormError("");
    setIsAdminModalOpen(true);
  };

  const openEditAdminModal = (admin) => {
    setIsAdminEditing(true);
    setCurrentAdmin({
      _id: admin._id,
      name: admin.name || "",  // Added name here
      email: admin.email,
      password: "", // blank password field means no change
      role: admin.role || "admin",
    });
    setAdminFormError("");
    setIsAdminModalOpen(true);
  };

  const closeAdminModal = () => {
    if (!adminFormLoading) setIsAdminModalOpen(false);
  };

  const handleAdminChange = (e) => {
    const { name, value } = e.target;
    setCurrentAdmin((prev) => ({ ...prev, [name]: value }));
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();

    if (!currentAdmin.name.trim()) {
      setAdminFormError("Name is required.");
      return;
    }

    if (!currentAdmin.email.trim()) {
      setAdminFormError("Email is required.");
      return;
    }
    if (!isAdminEditing && !currentAdmin.password.trim()) {
      setAdminFormError("Password is required for new admin.");
      return;
    }

    setAdminFormLoading(true);
    setAdminFormError("");

    try {
      if (isAdminEditing) {
        await axios.put(`/api/admin/manage?id=${currentAdmin._id}`, currentAdmin);
      } else {
        await axios.post("/api/admin/manage", currentAdmin);
      }
      await fetchAdmins();
      closeAdminModal();
    } catch (err) {
      console.error("Admin save error:", err);
      setAdminFormError("Failed to save admin. Please try again.");
    } finally {
      setAdminFormLoading(false);
    }
  };

  const handleDeleteAdmin = async (id) => {
    if (!confirm("Are you sure you want to delete this admin?")) return;

    try {
      const response = await axios.delete(`/api/admin/manage?id=${id}`);
      await fetchAdmins();
      toast.success("Admin deleted successfully!");
    } catch (err) {
      console.error("Failed to delete admin:", err);
      
      // Handle specific 403 error for Super Admin protection
      if (err.response?.status === 403) {
        const errorMessage = err.response?.data?.message || "Cannot delete Super Admin directly. Change their role first.";
        toast.error(errorMessage);
        alert(`Error: ${errorMessage}`);
      } else {
        const errorMessage = err.response?.data?.message || "Could not delete admin.";
        toast.error(errorMessage);
        alert(`Error: ${errorMessage}`);
      }
    }
  };

  return (
    <>
      <Head>
        <title>Admin Dashboard - All Hallows Seminary</title>
        <meta name="description" content="Manage events and administrators for All Hallows Seminary" />
      </Head>
      
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <Header />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-indigo-600 rounded-xl shadow-lg">
                  <Settings className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                  <p className="text-gray-600 mt-1">Manage events and administrators</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <motion.button
                  onClick={openCreateModal}
                  className="flex items-center px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create Event
                </motion.button>
                
                <motion.button
                  onClick={openCreateAdminModal}
                  className="flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow-md transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Users className="w-5 h-5 mr-2" />
                  Add Admin
                </motion.button>
                
                <motion.button
                  onClick={() => setShowAdminList(!showAdminList)}
                  className="flex items-center px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg shadow-md transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {showAdminList ? <EyeOff className="w-5 h-5 mr-2" /> : <Eye className="w-5 h-5 mr-2" />}
                  {showAdminList ? "Hide Admins" : "Manage Admins"}
                </motion.button>
                
                <motion.button
                  onClick={() => router.push("/home")}
                  className="flex items-center px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg shadow-md transition-all duration-200"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <LogOut className="w-5 h-5 mr-2" />
                  Exit Dashboard
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Search and Filter Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl shadow-lg p-6 mb-8"
          >
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search events by name, description, or category..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
              
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="pl-10 pr-8 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all min-w-[200px]"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>
            
            {(searchTerm || selectedCategory) && (
              <div className="mt-4 flex items-center justify-between">
                <p className="text-gray-600">
                  Showing {filteredEvents.length} of {events.length} events
                </p>
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("");
                  }}
                  className="text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  Clear filters
                </button>
              </div>
            )}
          </motion.div>

          {/* Events Grid */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                <Calendar className="w-6 h-6 mr-2 text-indigo-600" />
                Events ({filteredEvents.length})
              </h2>
            </div>

            {filteredEvents.length === 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-500 mb-2">
                  {events.length === 0 ? "No events found" : "No events match your search"}
                </h3>
                <p className="text-gray-400 mb-6">
                  {events.length === 0 
                    ? "Get started by creating your first event"
                    : "Try adjusting your search terms or filters"
                  }
                </p>
                {events.length === 0 && (
                  <motion.button
                    onClick={openCreateModal}
                    className="flex items-center mx-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md transition-all duration-200"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Create First Event
                  </motion.button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredEvents.map((event, index) => (
                  <motion.div
                    key={`${event._id}-${event.name}-${event.description?.substring(0, 20)}`} // Unique key that changes when event is updated
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
                  >
                    <EventCard event={event} key={`card-${event._id}-${event.name}`} />
                    
                    {/* Action Buttons */}
                    <div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <motion.button
                        onClick={() => openEditModal(event)}
                        className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md transition-colors"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        title="Edit Event"
                      >
                        <Edit3 className="w-4 h-4" />
                      </motion.button>
                      
                      <motion.button
                        onClick={() => handleDelete(event._id)}
                        className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-md transition-colors"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        title="Delete Event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.section>

          {/* Admin Management Section */}
          <AnimatePresence>
            {showAdminList && (
              <motion.section
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-xl shadow-lg p-6 mb-8"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                    <Users className="w-6 h-6 mr-2 text-purple-600" />
                    Administrators ({adminList.length})
                  </h2>
                  <motion.button
                    onClick={openCreateAdminModal}
                    className="flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg shadow-md transition-all duration-200"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Admin
                  </motion.button>
                </div>

                {adminList.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-500 mb-2">No administrators found</h3>
                    <p className="text-gray-400 mb-6">Add your first administrator to get started</p>
                    <motion.button
                      onClick={openCreateAdminModal}
                      className="flex items-center mx-auto px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow-md transition-all duration-200"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Create First Admin
                    </motion.button>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {adminList.map((admin, index) => (
                      <motion.div
                        key={admin._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                            <Users className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{admin.name || "Unknown"}</h4>
                            <p className="text-sm text-gray-600">{admin.email}</p>
                            <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                              admin.role === "superadmin" 
                                ? "bg-red-100 text-red-800" 
                                : "bg-blue-100 text-blue-800"
                            }`}>
                              {admin.role || "admin"}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <motion.button
                            onClick={() => openEditAdminModal(admin)}
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            title="Edit Admin"
                          >
                            <Edit3 className="w-4 h-4" />
                          </motion.button>
                          
                          {admin.role === "superadmin" ? (
                            <motion.button
                              disabled
                              className="p-2 text-gray-400 bg-gray-100 rounded-lg cursor-not-allowed"
                              title="Cannot delete Super Admin directly. Change their role first."
                            >
                              <Trash2 className="w-4 h-4" />
                            </motion.button>
                          ) : (
                            <motion.button
                              onClick={() => handleDeleteAdmin(admin._id)}
                              className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              title="Delete Admin"
                            >
                              <Trash2 className="w-4 h-4" />
                            </motion.button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.section>
            )}
          </AnimatePresence>
        </main>

        <Footer />

        {/* Enhanced Event Modal */}
        <AnimatePresence>
          {isModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
              onClick={closeModal}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-3xl font-bold text-gray-900 flex items-center">
                      <Sparkles className="w-8 h-8 mr-3 text-indigo-600" />
                      {isEditing ? "Edit Event" : "Create New Event"}
                    </h2>
                    <motion.button
                      onClick={closeModal}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <X className="w-6 h-6" />
                    </motion.button>
                  </div>

                  {/* Error Display */}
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
                  </AnimatePresence>

                  <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Event Title */}
                    <div className="space-y-2">
                      <label className="flex items-center text-gray-700 font-semibold">
                        <FileText className="w-5 h-5 mr-2 text-indigo-600" />
                        Event Title *
                      </label>
                      <input
                        name="name"
                        placeholder="Enter event title (e.g., 'Seminary Open House')"
                        value={currentEvent.name}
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
                        value={currentEvent.description}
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
                            value={currentEvent.startDate}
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
                            value={currentEvent.endDate}
                            onChange={handleChange}
                            min={currentEvent.startDate}
                            className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                      {!isValidDateRange() && currentEvent.startDate && currentEvent.endDate && (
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
                            value={currentEvent.startTime}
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
                            value={currentEvent.endTime}
                            onChange={handleChange}
                            className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                      {!isValidTimeRange() && currentEvent.startTime && currentEvent.endTime && currentEvent.startDate === currentEvent.endDate && (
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
                        value={currentEvent.location}
                        onChange={handleChange}
                        className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      />
                    </div>

                    {/* Enhanced File Upload Section */}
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
                              uploadedFile || currentEvent.imageURL
                                ? "bg-green-600 text-white hover:bg-green-700"
                                : "bg-indigo-600 text-white hover:bg-indigo-700"
                            }`}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <Upload className="w-5 h-5 mr-2" />
                            {uploadedFile || currentEvent.imageURL ? "Change Media" : "Add Media"}
                          </motion.button>

                          {(uploadedFile || currentEvent.imageURL) && (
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
                                  value={currentEvent.imageURL}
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
                        {(uploadedFile || currentEvent.imageURL) && !fileError && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="border border-gray-200 rounded-lg p-4 bg-white"
                          >
                            <div className="flex items-start space-x-4">
                              {uploadedFile && uploadType === "image" && (
                                <div className="w-24 h-24 relative rounded-lg overflow-hidden flex-shrink-0">
                                  <Image
                                    src={currentEvent.imageURL}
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

                              {currentEvent.imageURL && !uploadedFile && (
                                <div className="w-24 h-24 relative rounded-lg overflow-hidden flex-shrink-0">
                                  <Image
                                    src={currentEvent.imageURL}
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
                              currentEvent.category === cat.name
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
                        placeholder="Enter admin passcode to save event"
                        className="w-full p-4 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                        required
                      />
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                      <motion.button
                        type="button"
                        onClick={closeModal}
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        disabled={loading}
                      >
                        Cancel
                      </motion.button>
                      
                      <motion.button
                        type="submit"
                        className={`px-8 py-3 rounded-lg font-semibold transition-all flex items-center ${
                          loading || wordCount > MAX_DESCRIPTION_WORDS
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800"
                        } text-white`}
                        disabled={loading || wordCount > MAX_DESCRIPTION_WORDS}
                        whileHover={!loading ? { scale: 1.02 } : {}}
                        whileTap={!loading ? { scale: 0.98 } : {}}
                      >
                        {loading ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                            {isEditing ? "Updating..." : "Creating..."}
                          </>
                        ) : (
                          <>
                            <Check className="w-5 h-5 mr-2" />
                            {isEditing ? "Update Event" : "Create Event"}
                          </>
                        )}
                      </motion.button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Enhanced Admin Modal */}
        <AnimatePresence>
          {isAdminModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
              onClick={closeAdminModal}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white rounded-xl shadow-2xl w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                      <Users className="w-6 h-6 mr-2 text-purple-600" />
                      {isAdminEditing ? "Edit Admin" : "Create Admin"}
                    </h2>
                    <motion.button
                      onClick={closeAdminModal}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <X className="w-5 h-5" />
                    </motion.button>
                  </div>

                  {/* Admin Form Error */}
                  <AnimatePresence>
                    {adminFormError && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center"
                      >
                        <AlertCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0" />
                        <p className="text-red-700 font-medium">{adminFormError}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form onSubmit={handleAdminSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-gray-700 font-medium">Full Name *</label>
                      <input
                        name="name"
                        type="text"
                        placeholder="Enter admin's full name"
                        value={currentAdmin.name}
                        onChange={handleAdminChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-gray-700 font-medium">Email Address *</label>
                      <input
                        name="email"
                        type="email"
                        placeholder="admin@seminary.edu"
                        value={currentAdmin.email}
                        onChange={handleAdminChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-gray-700 font-medium">
                        Password {isAdminEditing && "(leave blank to keep current)"}
                      </label>
                      <div className="relative">
                        <input
                          name="password"
                          type={showPassword ? "text" : "password"}
                          placeholder={isAdminEditing ? "Leave blank to keep current password" : "Enter secure password"}
                          value={currentAdmin.password}
                          onChange={handleAdminChange}
                          className="w-full p-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                          {...(!isAdminEditing && { required: true })}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-gray-700 font-medium">Role</label>
                      <select
                        name="role"
                        value={currentAdmin.role}
                        onChange={handleAdminChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      >
                        <option value="admin">Admin</option>
                        <option value="superadmin">Super Admin</option>
                      </select>
                    </div>

                    <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                      <motion.button
                        type="button"
                        onClick={closeAdminModal}
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        disabled={adminFormLoading}
                      >
                        Cancel
                      </motion.button>
                      
                      <motion.button
                        type="submit"
                        className={`px-8 py-3 rounded-lg font-semibold transition-all flex items-center ${
                          adminFormLoading
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-purple-600 hover:bg-purple-700 active:bg-purple-800"
                        } text-white`}
                        disabled={adminFormLoading}
                        whileHover={!adminFormLoading ? { scale: 1.02 } : {}}
                        whileTap={!adminFormLoading ? { scale: 0.98 } : {}}
                      >
                        {adminFormLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                            {isAdminEditing ? "Updating..." : "Creating..."}
                          </>
                        ) : (
                          <>
                            <Check className="w-5 h-5 mr-2" />
                            {isAdminEditing ? "Update Admin" : "Create Admin"}
                          </>
                        )}
                      </motion.button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
