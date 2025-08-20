"use client"

import { useEffect, useState, useMemo, useRef, useCallback } from "react"
import { useRouter } from "next/router"
import Head from "next/head"
import { AnimatePresence, motion } from "framer-motion"
import { 
  Menu, 
  Search, 
  Calendar, 
  ExternalLink, 
  TrendingUp, 
  Users, 
  Clock,
  Star,
  ArrowRight,
  RefreshCw
} from "lucide-react"

// Components
import Sidebar from "../components/Sidebar"
import Header from "../components/Header"
import EventCard from "../components/EventCard"
import Footer from "../components/Footer"
import { useAppContext } from "../contexts/AppContext"

// Constants
const EVENT_CONFIG = {
  types: {
    past: { key: "eventsPast", label: "Past Events", icon: Clock, color: "gray" },
    all: { key: "eventsAll", label: "All Events", icon: Calendar, color: "blue" },
    upcoming: { key: "eventsUpcoming", label: "Upcoming Events", icon: TrendingUp, color: "green" },
  },
  pagination: {
    limit: 8,
    debounceDelay: 300,
  },
}

/**
 * Custom hook for debouncing values
 */
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(handler)
  }, [value, delay])

  return debounced
}

/**
 * Enhanced Loading Spinner Component
 */
const LoadingSpinner = ({ size = "large", text = "Loading..." }) => {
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
 * Professional Error State Component
 */
const ErrorState = ({ message, onRetry }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center py-16 px-4"
  >
    <div className="bg-red-50 dark:bg-red-900/20 rounded-full p-4 mb-6">
      <svg className="w-16 h-16 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
        />
      </svg>
    </div>
    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">Oops! Something went wrong</h3>
    <p className="text-gray-600 dark:text-gray-400 text-center mb-6 max-w-md">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
      >
        <RefreshCw className="w-4 h-4" />
        Try Again
      </button>
    )}
  </motion.div>
)

/**
 * Enhanced Empty State Component
 */
const EmptyState = ({ title, description, icon, actionText, onAction }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="flex flex-col items-center justify-center py-16 px-4"
  >
    <div className="bg-gray-50 dark:bg-gray-800 rounded-full p-6 mb-6">
      {icon || (
        <Calendar className="w-16 h-16 text-gray-400" />
      )}
    </div>
    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">{title}</h3>
    <p className="text-gray-600 dark:text-gray-400 text-center mb-6 max-w-md">{description}</p>
    {actionText && onAction && (
      <button
        onClick={onAction}
        className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
      >
        {actionText}
        <ArrowRight className="w-4 h-4" />
      </button>
    )}
  </motion.div>
)

/**
 * Stats Overview Component
 */
const StatsOverview = ({ events }) => {
  const stats = useMemo(() => {
    const total = events.length
    const today = new Date()
    const upcoming = events.filter(event => new Date(event.date) >= today).length
    const thisWeek = events.filter(event => {
      const eventDate = new Date(event.date)
      const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
      return eventDate >= today && eventDate <= weekFromNow
    }).length

    return [
      { label: "Total Events", value: total, icon: Calendar, color: "blue" },
      { label: "Upcoming", value: upcoming, icon: TrendingUp, color: "green" },
      { label: "This Week", value: thisWeek, icon: Clock, color: "purple" },
    ]
  }, [events])

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            </div>
            <div className={`p-3 rounded-lg bg-${stat.color}-100 dark:bg-${stat.color}-900/20`}>
              <stat.icon className={`w-6 h-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

export async function getStaticProps() {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000)

    const res = await fetch("https://allhallowsseminary.com/category/events/", {
      signal: controller.signal,
    })
    clearTimeout(timeoutId)

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`)
    }

    const html = await res.text()
    const cheerio = await import("cheerio")
    const $ = cheerio.load(html)

    const news = []
    $(".category-events .entry-title").each((i, el) => {
      if (i >= 3) return
      const title = $(el).text().trim()
      const url = $(el).find("a").attr("href")
      const date = $(el).closest("article").find(".entry-date").text().trim()

      if (title && url) {
        news.push({ title, url, date: date || "No date available" })
      }
    })

    return {
      props: { news },
      revalidate: 3600,
    }
  } catch (error) {
    console.error("Failed to fetch news:", error)
    return {
      props: { news: [] },
      revalidate: 3600,
    }
  }
}

export default function Home({ news = [] }) {
  const { darkMode } = useAppContext()
  const router = useRouter()
  const { type = "upcoming" } = router.query

  const currentEventConfig = EVENT_CONFIG.types[type] || EVENT_CONFIG.types.upcoming

  const [state, setState] = useState({
    events: [],
    loading: true,
    error: null,
    search: "",
    showSidebar: false,
    page: 1,
    totalPages: 1,
  })

  const prevTypeRef = useRef(type)
  const debouncedSearch = useDebounce(state.search, EVENT_CONFIG.pagination.debounceDelay)

  const updateState = useCallback((updates) => {
    setState((prev) => ({ ...prev, ...updates }))
  }, [])

  // Reset state when event type changes
  useEffect(() => {
    if (prevTypeRef.current !== type) {
      updateState({
        page: 1,
        events: [],
        loading: true,
        error: null,
      })
      prevTypeRef.current = type
    }
  }, [type, updateState])

  // Fetch events with improved error handling and performance
  useEffect(() => {
    const controller = new AbortController()

    const fetchEvents = async () => {
      try {
        updateState({ error: null, loading: true })

        const searchParams = new URLSearchParams({
          page: state.page.toString(),
          limit: EVENT_CONFIG.pagination.limit.toString(),
          search: encodeURIComponent(debouncedSearch),
        })

        const response = await fetch(`/api/${currentEventConfig.key}?${searchParams}`, { 
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
          }
        })

        if (!response.ok) {
          throw new Error(`Failed to fetch events: ${response.status} ${response.statusText}`)
        }

        const data = await response.json()

        if (data.success) {
          setState(prevState => ({
            ...prevState,
            events: prevState.page === 1 ? data.data : [...(prevState.events || []), ...data.data],
            totalPages: data.pagination?.pages || 1,
            loading: false,
          }))
        } else {
          throw new Error(data.message || "Failed to load events")
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Event fetch error:", error)
          updateState({
            error: error.message || "Failed to load events. Please try again.",
            loading: false,
          })
        }
      }
    }

    fetchEvents()
    return () => controller.abort()
  }, [currentEventConfig.key, state.page, debouncedSearch, updateState])

  // Memoized filtered events for better performance
  const filteredEvents = useMemo(() => {
    if (!debouncedSearch.trim()) return state.events

    const searchTerm = debouncedSearch.toLowerCase()
    return state.events.filter(
      (event) =>
        event.name?.toLowerCase().includes(searchTerm) || 
        event.description?.toLowerCase().includes(searchTerm) ||
        event.location?.toLowerCase().includes(searchTerm)
    )
  }, [debouncedSearch, state.events])

  const handleLoadMore = useCallback(() => {
    if (state.page < state.totalPages && !state.loading) {
      updateState({ page: state.page + 1 })
    }
  }, [state.page, state.totalPages, state.loading, updateState])

  const handleRetry = useCallback(() => {
    updateState({ error: null, loading: true, page: 1, events: [] })
  }, [updateState])

  const handleCreateEvent = useCallback(() => {
    router.push('/create-event')
  }, [router])

  return (
    <>
      <Head>
        <title>{`AHSO Events | ${currentEventConfig.label} - All Hallows Seminary`}</title>
        <meta
          name="description"
          content={`Discover and manage ${currentEventConfig.label.toLowerCase()} at All Hallows Seminary (AHSO), Onitsha. Join our vibrant seminary community and stay connected with upcoming activities.`}
        />
        <meta name="keywords" content="All Hallows Seminary, AHSO, Onitsha, events, academic calendar, seminary, Catholic education" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/logo.png" />
      </Head>

      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-900 text-gray-900 dark:text-gray-100 transition-all duration-300">
        {/* Mobile Menu Button */}
        <button
          onClick={() => updateState({ showSidebar: !state.showSidebar })}
          className="lg:hidden fixed top-4 left-4 z-50 p-3 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 backdrop-blur-sm"
          aria-label="Toggle navigation menu"
        >
          <Menu className="h-5 w-5 text-gray-700 dark:text-gray-300" />
        </button>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {state.showSidebar && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
              onClick={() => updateState({ showSidebar: false })}
            >
              <motion.div
                initial={{ x: -320 }}
                animate={{ x: 0 }}
                exit={{ x: -320 }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="absolute left-0 top-0 w-80 h-full bg-white dark:bg-gray-800 shadow-2xl border-r border-gray-200 dark:border-gray-700"
                onClick={(e) => e.stopPropagation()}
              >
                <Sidebar />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop Sidebar */}
        <aside className="lg:w-80 lg:flex-shrink-0 hidden lg:block bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-sm">
          <Sidebar />
        </aside>

        {/* Main Content Area */}
        <div className="flex flex-col flex-1 min-h-screen overflow-hidden">
          <main className="flex-1 px-4 py-6 lg:px-8 overflow-y-auto">
            <Header />

            {/* Page Header with Enhanced Design */}
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 mb-8">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl bg-${currentEventConfig.color}-100 dark:bg-${currentEventConfig.color}-900/20`}>
                      <currentEventConfig.icon className={`w-8 h-8 text-${currentEventConfig.color}-600 dark:text-${currentEventConfig.color}-400`} />
                    </div>
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        {currentEventConfig.label}
                      </h1>
                      <p className="text-gray-600 dark:text-gray-400 text-lg">
                        Discover and participate in seminary activities
                      </p>
                    </div>
                  </div>

                  {/* Enhanced Search Bar */}
                  <div className="relative w-full lg:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search by name, description, or location..."
                      value={state.search}
                      onChange={(e) => updateState({ search: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                      aria-label="Search events"
                      disabled={state.loading}
                    />
                    {state.search && (
                      <button
                        onClick={() => updateState({ search: "" })}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      >
                        <span className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xl">&times;</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Stats Overview */}
              <StatsOverview events={state.events} />
            </motion.section>

            {/* Events Section */}
            <section className="mb-12">
              {state.loading && state.page === 1 ? (
                <LoadingSpinner text="Loading amazing events..." />
              ) : state.error ? (
                <ErrorState message={state.error} onRetry={handleRetry} />
              ) : filteredEvents.length === 0 ? (
                <EmptyState
                  title="No events found"
                  description={
                    state.search 
                      ? `No events match "${state.search}". Try adjusting your search terms.`
                      : "No events available right now. Check back later for exciting updates!"
                  }
                  actionText={!state.search ? "Create Event" : undefined}
                  onAction={!state.search ? handleCreateEvent : undefined}
                />
              ) : (
                <>
                  {/* Events Grid */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${debouncedSearch}-${state.page}-${type}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                      className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
                    >
                      {filteredEvents.map((event, index) => (
                        <motion.div
                          key={event._id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: index * 0.1 }}
                        >
                          <EventCard event={event} showDescriptionPreview />
                        </motion.div>
                      ))}
                    </motion.div>
                  </AnimatePresence>

                  {/* Load More Button */}
                  {state.page < state.totalPages && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-center mt-12"
                    >
                      <button
                        onClick={handleLoadMore}
                        disabled={state.loading}
                        className="inline-flex items-center gap-3 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 disabled:transform-none disabled:cursor-not-allowed"
                      >
                        {state.loading ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Loading More...
                          </>
                        ) : (
                          <>
                            Load More Events
                            <ArrowRight className="w-5 h-5" />
                          </>
                        )}
                      </button>
                    </motion.div>
                  )}

                  {/* View All Events Button */}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex justify-center mt-8"
                  >
                    <button
                      onClick={() => router.push('/all-events')}
                      className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
                    >
                      Explore All Events
                      <Calendar className="w-5 h-5" />
                    </button>
                  </motion.div>
                </>
              )}
            </section>

            {/* Academic Calendar Section */}
            <motion.section 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-12 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-8 text-white">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                    <Calendar className="h-8 w-8" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold mb-2">Academic Calendar</h2>
                    <p className="text-indigo-100 text-lg">
                      Stay synchronized with seminary events and important dates
                    </p>
                  </div>
                </div>
              </div>

              <div className="aspect-video bg-gray-50 dark:bg-gray-900">
                <iframe
                  src="https://calendar.google.com/calendar/embed?src=u6520283%40au.edu&ctz=Asia%2FBangkok"
                  className="w-full h-full border-0"
                  title="All Hallows Seminary Academic Calendar"
                  loading="lazy"
                />
              </div>
            </motion.section>

            {/* Seminary News Section */}
            <motion.section 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mb-12"
            >
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                  Latest Seminary News
                </h2>
                <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
                  Stay informed with the latest updates and announcements from All Hallows Seminary
                </p>
              </div>

              {news.length > 0 ? (
                <>
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {news.map((item, index) => (
                      <motion.a
                        key={item.url}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.1 }}
                        className="group block bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-2xl hover:border-indigo-300 dark:hover:border-indigo-600 transition-all duration-300 transform hover:-translate-y-2"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-200 line-clamp-2 text-lg">
                            {item.title}
                          </h3>
                          <div className="bg-indigo-50 dark:bg-indigo-900/20 p-2 rounded-lg group-hover:bg-indigo-100 dark:group-hover:bg-indigo-800/40 transition-colors duration-200">
                            <ExternalLink className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                          </div>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {item.date}
                        </p>
                      </motion.a>
                    ))}
                  </div>

                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="text-center mt-10"
                  >
                    <a
                      href="https://allhallowsseminary.com/category/events/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
                    >
                      View All Seminary News
                      <ExternalLink className="h-5 w-5" />
                    </a>
                  </motion.div>
                </>
              ) : (
                <EmptyState 
                  title="No news available" 
                  description="Check back later for the latest seminary updates and announcements"
                  icon={<Star className="w-16 h-16 text-gray-400" />}
                />
              )}
            </motion.section>
          </main>

          <Footer />
        </div>
      </div>
    </>
  )
}
