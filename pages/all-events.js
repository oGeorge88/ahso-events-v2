import { useEffect, useState, useMemo } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { AnimatePresence, motion } from "framer-motion";
import { Menu } from "lucide-react";

// Components
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import EventCard from "../components/EventCard";
import Footer from "../components/Footer";

// Constants
const EVENTS_PER_PAGE = 8;
const SEARCH_DEBOUNCE_DELAY = 300;
const TAB_DEBOUNCE_DELAY = 200;
const LOADING_TRANSITION_DELAY = 300;

/**
 * Custom hook for debouncing values
 * @param {any} value - The value to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {any} Debounced value
 */
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  
  return debounced;
}

/**
 * All Events Page Component
 * Displays hosted and upcoming events with search functionality and pagination
 */
export default function AllEventsPage() {
  // State management
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState("hosted");
  const [search, setSearch] = useState("");
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [today, setToday] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [initialLoad, setInitialLoad] = useState(true);
  
  const router = useRouter();

  // Debounced values to optimize performance
  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_DELAY);
  const debouncedActiveTab = useDebounce(activeTab, TAB_DEBOUNCE_DELAY);

  // Initialize today's date on component mount and start loading immediately
  useEffect(() => {
    setToday(new Date());
    // Ensure loading starts immediately upon component mount
    setLoading(true);
    setInitialLoad(true);
  }, []);

  /**
   * Enhanced loading spinner with better visual feedback
   */
  const LoadingSpinner = ({ size = "large", text = "Loading events..." }) => {
    const sizeClasses = {
      small: "w-6 h-6",
      medium: "w-8 h-8", 
      large: "w-12 h-12",
    }

    return (
      <div className="flex flex-col justify-center items-center py-12">
        <div className={`${sizeClasses[size]} border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4`} />
        <p className="text-gray-600 dark:text-gray-400 animate-pulse">{text}</p>
      </div>
    )
  }

  /**
   * Fetches events from the API with pagination support
   * @param {number} pageNum - Page number to fetch
   * @param {AbortSignal} signal - Abort controller signal for cleanup
   */
  const fetchEvents = async (pageNum = 1, signal) => {
    // Don't show loading for subsequent pages to avoid jarring experience
    if (pageNum === 1) {
      setLoading(true);
    }
    
    try {
      // Add cache busting parameter to ensure fresh data
      const timestamp = new Date().getTime();
      const res = await fetch(
        `/api/eventsAll?page=${pageNum}&limit=${EVENTS_PER_PAGE}&_t=${timestamp}`,
        {
          credentials: "include",
          signal,
        }
      );

      if (res.status === 401) {
        setError(true);
        console.error("Unauthorized access - 401");
        return;
      }

      const data = await res.json();

      if (data.success) {
        setEvents((prev) =>
          pageNum === 1 ? data.data : [...prev, ...data.data]
        );
        setTotalPages(data.pagination?.pages || 1);
        setError(false);
      } else {
        setError(true);
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(true);
        console.error("Fetch error:", err);
      }
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  };

  // Effect to fetch events on route change
  useEffect(() => {
    const controller = new AbortController();
    fetchEvents(1, controller.signal);
    setPage(1);
    
    return () => controller.abort();
  }, [router.asPath]);

  // Effect to handle loading state transitions with immediate response
  useEffect(() => {
    // Only apply debounced loading for user interactions, not initial load
    if (!initialLoad) {
      setLoading(true);
      const timeout = setTimeout(() => {
        setLoading(false);
      }, LOADING_TRANSITION_DELAY);
      
      return () => clearTimeout(timeout);
    }
  }, [debouncedActiveTab, debouncedSearch, initialLoad]);

  // Memoized event categorization for performance
  const hostedEvents = useMemo(
    () => events.filter((event) => new Date(event.date) < today),
    [events, today]
  );

  const upcomingEvents = useMemo(
    () => events.filter((event) => new Date(event.date) >= today),
    [events, today]
  );

  // Filtered events based on active tab and search query
  const filteredEvents = useMemo(() => {
    const baseEvents = debouncedActiveTab === "hosted" ? hostedEvents : upcomingEvents;
    
    if (!debouncedSearch.trim()) {
      return baseEvents;
    }
    
    return baseEvents.filter((event) =>
      event.name.toLowerCase().includes(debouncedSearch.toLowerCase())
    );
  }, [debouncedActiveTab, hostedEvents, upcomingEvents, debouncedSearch]);

  /**
   * Handles loading more events with pagination
   */
  const handleLoadMore = () => {
    if (page < totalPages && !loading) {
      const controller = new AbortController();
      const nextPage = page + 1;
      setPage(nextPage);
      fetchEvents(nextPage, controller.signal);
    }
  };

  /**
   * Handles mobile sidebar toggle
   */
  const toggleMobileSidebar = () => {
    setShowMobileSidebar(!showMobileSidebar);
  };

  // Early return for loading state - show immediate loading
  if (!today || initialLoad) {
    return (
      <>
        <Head>
          <title>All Events - All Hallows Seminary, Onitsha</title>
          <meta 
            name="description" 
            content="Browse all hosted and upcoming events at All Hallows Seminary, Onitsha" 
          />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
        </Head>

        <div className="flex bg-gray-50 dark:bg-[#0a0a0a] text-black dark:text-white min-h-screen w-full overflow-x-hidden">
          {/* Desktop Sidebar */}
          <aside className="lg:w-64 lg:flex-shrink-0 hidden lg:block border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-[#111]">
            <Sidebar />
          </aside>

          {/* Main Content with immediate loading */}
          <div className="flex-1 flex flex-col w-full min-w-0">
            <main className="flex-grow px-4 md:px-6 lg:px-8 py-6 pt-16 lg:pt-6 w-full">
              <Header />
              <LoadingSpinner text="Loading amazing events..." />
            </main>
            <Footer />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>All Events - All Hallows Seminary, Onitsha</title>
        <meta 
          name="description" 
          content="Browse all hosted and upcoming events at All Hallows Seminary, Onitsha" 
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="flex bg-gray-50 dark:bg-[#0a0a0a] text-black dark:text-white min-h-screen w-full overflow-x-hidden">
        {/* Global Styles */}
        <style jsx global>{`
          .spinner {
            border: 6px solid #f3f3f3;
            border-top: 6px solid #240046;
            border-radius: 50%;
            width: 48px;
            height: 48px;
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          /* Smooth transitions for better UX */
          .tab-button {
            transition: all 0.2s ease-in-out;
          }

          .search-input {
            transition: all 0.2s ease-in-out;
          }

          .search-input:focus {
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(36, 0, 70, 0.1);
          }

          /* Ensure proper layout spacing */
          .main-content {
            margin-left: 0;
          }

          @media (min-width: 1024px) {
            .main-content {
              margin-left: 0;
            }
          }

          /* Prevent horizontal overflow */
          .events-grid {
            min-width: 0;
            overflow-x: hidden;
          }
        `}</style>

        {/* Desktop Sidebar */}
        <aside className="lg:w-64 lg:flex-shrink-0 hidden lg:block border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-[#111]">
          <Sidebar />
        </aside>

        {/* Mobile Menu Button */}
        <div className="lg:hidden fixed top-4 left-4 z-50">
          <button
            onClick={toggleMobileSidebar}
            className="text-[#240046] dark:text-white p-2 bg-white dark:bg-[#222] rounded-md shadow-md hover:shadow-lg transition-shadow duration-200"
            aria-label="Toggle mobile menu"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {showMobileSidebar && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
              onClick={() => setShowMobileSidebar(false)}
            >
              <motion.div
                initial={{ x: -320 }}
                animate={{ x: 0 }}
                exit={{ x: -320 }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="w-64 bg-white dark:bg-[#111] h-full shadow-lg"
                onClick={(e) => e.stopPropagation()}
              >
                <Sidebar />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="flex-1 flex flex-col w-full min-w-0">
          <main className="flex-grow px-4 md:px-6 lg:px-8 py-6 pt-16 lg:pt-6 w-full">
            <Header />

            {/* Enhanced Loading State */}
            {loading && !initialLoad && (
              <div className="flex justify-center items-center h-64 w-full">
                <LoadingSpinner text="Updating events..." />
              </div>
            )}

            {/* Events Section - Show content immediately, loading overlays for updates */}
            {(!loading || !initialLoad) && (
              <section className="space-y-6 relative">
                {/* Loading overlay for tab/search changes */}
                {loading && !initialLoad && (
                  <div className="absolute inset-0 bg-white/70 dark:bg-gray-900/70 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg">
                    <LoadingSpinner size="medium" text="Updating..." />
                  </div>
                )}

                {/* Page Header with Tabs */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 w-full">
                  <h1 className="text-3xl font-bold text-[#240046] dark:text-white">
                    Events
                  </h1>

                  {/* Tab Navigation */}
                  <nav className="flex space-x-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1 w-full md:w-auto">
                    {[
                      { key: "hosted", label: "Hosted Events" },
                      { key: "upcoming", label: "Upcoming Events" }
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        disabled={loading && !initialLoad}
                        className={`tab-button px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 disabled:opacity-50 ${
                          activeTab === tab.key
                            ? "bg-[#240046] text-white dark:bg-white dark:text-[#240046] shadow-sm"
                            : "text-gray-600 dark:text-gray-400 hover:text-[#240046] dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-700"
                        }`}
                        aria-pressed={activeTab === tab.key}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </nav>
                </div>

                {/* Search Input */}
                <div className="w-full">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search events by name..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      disabled={loading && !initialLoad}
                      className="search-input w-full px-4 py-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#240046] bg-white dark:bg-[#1a1a1a] text-black dark:text-white border-gray-300 dark:border-gray-700 placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50"
                      aria-label="Search events"
                    />
                    {search && (
                      <button
                        onClick={() => setSearch("")}
                        disabled={loading && !initialLoad}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 disabled:opacity-50"
                        aria-label="Clear search"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                {/* Error State */}
                {error && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <p className="text-red-600 dark:text-red-400 text-center">
                      ⚠️ Error fetching events. Please try again later.
                    </p>
                  </div>
                )}

                {/* Events Grid */}
                {filteredEvents.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📅</div>
                    <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
                      No events found
                    </h3>
                    <p className="text-gray-500 dark:text-gray-500">
                      {search.trim() 
                        ? `No events match "${search}"`
                        : `No ${activeTab} events available`
                      }
                    </p>
                  </div>
                ) : (
                  <div className="events-grid">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${debouncedActiveTab}-${debouncedSearch}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                        className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 w-full"
                      >
                        {filteredEvents.map((event, index) => (
                          <motion.div
                            key={event._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ 
                              duration: 0.4, 
                              delay: index * 0.1,
                              ease: "easeOut" 
                            }}
                          >
                            <EventCard event={event} />
                          </motion.div>
                        ))}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                )}

                {/* Load More Button */}
                {page < totalPages && !loading && filteredEvents.length > 0 && (
                  <div className="flex justify-center pt-8">
                    <button
                      onClick={handleLoadMore}
                      className="bg-[#240046] hover:bg-[#1a0033] text-white py-3 px-8 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#240046] focus:ring-offset-2"
                      disabled={loading}
                    >
                      Load More Events
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* Academic Calendar Section */}
            <section className="my-16 border-t pt-12 border-gray-200 dark:border-gray-700 w-full">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-4 text-[#240046] dark:text-white">
                  📅 Academic Calendar
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                  Stay updated with upcoming seminary events and important dates. 
                  Synced with Google Calendar for your convenience.
                </p>
              </div>

              <div className="w-full overflow-hidden rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                <iframe
                  src="https://calendar.google.com/calendar/embed?src=u6520283%40au.edu&ctz=Asia%2FBangkok"
                  style={{ border: 0 }}
                  className="w-full h-[400px] sm:h-[600px] max-w-full"
                  frameBorder="0"
                  scrolling="no"
                  title="All Hallows Seminary Academic Calendar"
                  loading="lazy"
                />
              </div>
            </section>
          </main>

          <Footer />
        </div>
      </div>
    </>
  );
}
