import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Calendar, 
  ArrowLeft, 
  ExternalLink, 
  RefreshCw, 
  Info,
  Clock,
  MapPin,
  Users,
  BookOpen,
  Maximize2,
  Minimize2
} from "lucide-react";

/**
 * Professional Academic Calendar Page
 * Enhanced with modern design, animations, and improved user experience
 */

export default function CalendarPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");

  // Update current time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      setCurrentTime(timeString);
    };

    updateTime();
    const interval = setInterval(updateTime, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const refreshCalendar = () => {
    setIsLoading(true);
    // Force iframe reload by changing its key
    const iframe = document.querySelector('iframe');
    if (iframe) {
      iframe.src = iframe.src;
    }
  };

  return (
    <>
      <Head>
        <title>Academic Calendar | All Hallows Seminary, Onitsha</title>
        <meta
          name="description"
          content="View the comprehensive Academic Calendar for All Hallows Seminary, Onitsha (AHSO). Stay updated with all academic events, important dates, and seminary activities."
        />
        <meta name="keywords" content="AHSO, All Hallows Seminary, academic calendar, events, seminary calendar, Onitsha" />
        <meta property="og:title" content="Academic Calendar - All Hallows Seminary" />
        <meta property="og:description" content="Stay updated with all academic events and important dates at All Hallows Seminary, Onitsha." />
        <meta property="og:type" content="website" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-900 transition-all duration-300">
        {/* Header Section */}
        <div className="relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div 
              className="absolute inset-0" 
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23240046' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
              }}
            ></div>
          </div>

          <div className="relative py-12 px-4 max-w-7xl mx-auto">
            {/* Navigation */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8"
            >
              <motion.div
                whileHover={{ x: -4 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Link
                  href="/home"
                  className="inline-flex items-center px-6 py-3 bg-white dark:bg-gray-800 text-[#240046] dark:text-white font-semibold rounded-xl shadow-lg hover:shadow-xl border-2 border-[#240046]/20 dark:border-white/20 hover:border-[#240046] dark:hover:border-white transition-all duration-300 group"
                  aria-label="Back to Home"
                >
                  <ArrowLeft className="w-5 h-5 mr-2 group-hover:animate-pulse" />
                  Back to Home
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex items-center text-sm text-gray-600 dark:text-gray-300 mt-4 sm:mt-0"
              >
                <Clock className="w-4 h-4 mr-2" />
                {currentTime}
              </motion.div>
            </motion.div>

            {/* Title Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-center mb-12"
            >
              <div className="flex items-center justify-center mb-4">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="p-4 bg-[#240046] dark:bg-white rounded-full mr-4"
                >
                  <Calendar className="w-8 h-8 text-white dark:text-[#240046]" />
                </motion.div>
                <div>
                  <h1 className="text-5xl md:text-6xl font-bold text-[#240046] dark:text-white">
                    Academic Calendar
                  </h1>
                  <div className="w-32 h-1 bg-gradient-to-r from-[#240046] to-indigo-500 dark:from-white dark:to-indigo-300 mx-auto mt-4 rounded-full"></div>
                </div>
              </div>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed"
              >
                Stay informed with the comprehensive academic schedule for All Hallows Seminary, Onitsha
              </motion.p>
            </motion.div>

            {/* Quick Info Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
            >
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="flex items-center mb-3">
                  <BookOpen className="w-6 h-6 text-[#240046] dark:text-white mr-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Academic Events</h3>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  Lectures, exams, seminars, and academic milestones
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="flex items-center mb-3">
                  <Users className="w-6 h-6 text-[#240046] dark:text-white mr-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Seminary Life</h3>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  Community events, spiritual activities, and celebrations
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="flex items-center mb-3">
                  <MapPin className="w-6 h-6 text-[#240046] dark:text-white mr-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Important Dates</h3>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  Registration deadlines, holidays, and key announcements
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Calendar Section */}
        <div className="px-4 pb-12">
          <div className="max-w-7xl mx-auto">
            {/* Calendar Controls */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row justify-between items-center mb-6 bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center mb-4 sm:mb-0">
                <Info className="w-5 h-5 text-[#240046] dark:text-white mr-2" />
                <span className="text-gray-700 dark:text-gray-300 font-medium">
                  Interactive Seminary Calendar
                </span>
              </div>
              
              <div className="flex items-center space-x-3">
                <motion.button
                  onClick={refreshCalendar}
                  className="inline-flex items-center px-4 py-2 bg-[#240046] dark:bg-white text-white dark:text-[#240046] rounded-lg hover:bg-[#240046]/90 dark:hover:bg-gray-100 transition-all duration-200 shadow-md hover:shadow-lg"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isLoading}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </motion.button>

                <motion.button
                  onClick={toggleFullscreen}
                  className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="w-4 h-4 mr-2" />
                      Exit Fullscreen
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-4 h-4 mr-2" />
                      Fullscreen
                    </>
                  )}
                </motion.button>

                <motion.a
                  href="https://calendar.google.com/calendar/embed?src=u6520283%40au.edu&ctz=Asia%2FBangkok"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-200 shadow-md hover:shadow-lg"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open in Google
                </motion.a>
              </div>
            </motion.div>

            {/* Calendar Container */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className={`relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border-4 border-[#240046]/20 dark:border-white/20 transition-all duration-300 ${
                isFullscreen 
                  ? 'fixed inset-4 z-50 max-w-none' 
                  : 'max-w-7xl mx-auto'
              }`}
            >
              {/* Loading Overlay */}
              <AnimatePresence>
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-white dark:bg-gray-800 flex items-center justify-center z-10"
                  >
                    <div className="text-center">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-12 h-12 border-4 border-[#240046] border-t-transparent rounded-full mx-auto mb-4"
                      />
                      <p className="text-gray-600 dark:text-gray-300 font-medium">
                        Loading Academic Calendar...
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Calendar Iframe */}
              <iframe
                src="https://calendar.google.com/calendar/embed?src=u6520283%40au.edu&ctz=Asia%2FBangkok"
                style={{ 
                  border: 0, 
                  width: "100%", 
                  height: isFullscreen ? "calc(100vh - 120px)" : "700px"
                }}
                frameBorder="0"
                scrolling="no"
                title="AHSO Academic Calendar - Interactive View"
                className="w-full transition-all duration-300"
                onLoad={handleIframeLoad}
                loading="lazy"
              />

              {/* Fullscreen Close Button */}
              {isFullscreen && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={toggleFullscreen}
                  className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors z-20"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Minimize2 className="w-5 h-5" />
                </motion.button>
              )}
            </motion.div>

            {/* Additional Information */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="mt-12 bg-gradient-to-r from-[#240046]/5 to-indigo-500/5 dark:from-white/5 dark:to-indigo-300/5 rounded-2xl p-8 border border-[#240046]/10 dark:border-white/10"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-2xl font-bold text-[#240046] dark:text-white mb-4">
                    Calendar Features
                  </h3>
                  <ul className="space-y-3 text-gray-700 dark:text-gray-300">
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-[#240046] dark:bg-white rounded-full mr-3"></div>
                      View all academic events and deadlines
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-[#240046] dark:bg-white rounded-full mr-3"></div>
                      Interactive month, week, and day views
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-[#240046] dark:bg-white rounded-full mr-3"></div>
                      Detailed event information and locations
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-[#240046] dark:bg-white rounded-full mr-3"></div>
                      Synchronized with Google Calendar
                    </li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-2xl font-bold text-[#240046] dark:text-white mb-4">
                    Stay Connected
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">
                    Never miss an important seminary event. The calendar is regularly updated 
                    with the latest academic schedules, spiritual activities, and community gatherings.
                  </p>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="inline-flex items-center text-[#240046] dark:text-white font-semibold"
                  >
                    <Calendar className="w-5 h-5 mr-2" />
                    All Hallows Seminary, Onitsha
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Fullscreen Backdrop */}
        <AnimatePresence>
          {isFullscreen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40"
              onClick={toggleFullscreen}
            />
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
