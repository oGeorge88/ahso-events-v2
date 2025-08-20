"use client"

import Link from "next/link"
import { useEffect, useState, useCallback, useMemo } from "react"
import { useRouter, usePathname } from "next/navigation"
import { FiHome, FiSettings, FiLogOut, FiPlusCircle, FiUser, FiChevronLeft, FiChevronRight, FiCalendar, FiList } from "react-icons/fi"

// Constants
const MOBILE_BREAKPOINT = 768
const STORAGE_KEY = "sidebar-collapsed"
const AUTH_STORAGE_KEY = "create_event_auth"

/**
 * Professional Sidebar Component
 * Provides navigation for the AHSO Events application with responsive design
 */

export default function Sidebar() {
  // State management
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isSidebarVisible, setIsSidebarVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  
  const router = useRouter()
  const pathname = usePathname()

  // Memoized navigation items for better performance
  const navItems = useMemo(() => [
    { 
      href: "/home", 
      label: "Dashboard", 
      icon: <FiHome />,
      description: "Overview of upcoming events"
    },
    { 
      href: "/all-events", 
      label: "All Events", 
      icon: <FiList />,
      description: "Browse all events"
    },
    { 
      href: "/calendar", 
      label: "Calendar", 
      icon: <FiCalendar />,
      description: "View events calendar"
    },
    {
      href: "/create-event",
      label: "Create Event",
      icon: <FiPlusCircle />,
      className: "text-green-700 hover:text-green-900 font-semibold dark:text-green-400 dark:hover:text-green-600",
      description: "Create a new event"
    },
    { 
      href: "/settings", 
      label: "Settings", 
      icon: <FiSettings />,
      description: "Application settings"
    },
    {
      href: "/admin",
      label: "Admin Portal",
      icon: <FiUser />,
      className: "text-blue-700 hover:text-blue-900 font-semibold dark:text-blue-400 dark:hover:text-blue-600",
      description: "Administrative functions"
    },
  ], [])

  // Check if device is mobile
  const checkMobile = useCallback(() => {
    const mobile = window.innerWidth < MOBILE_BREAKPOINT
    setIsMobile(mobile)
    
    if (mobile) {
      setIsSidebarVisible(false) // Always start hidden on mobile
    } else {
      setIsSidebarVisible(true) // Always show on desktop
    }
  }, [])

  // Load saved collapse state from localStorage
  const loadCollapsedState = useCallback(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored !== null) {
          setIsCollapsed(JSON.parse(stored))
        }
      } catch (error) {
        console.warn("Failed to load sidebar collapsed state:", error)
      }
    }
  }, [])

  // Initialize component
  useEffect(() => {
    checkMobile()
    loadCollapsedState()
    setIsLoading(false)
    
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [checkMobile, loadCollapsedState])

  // Save collapsed state to localStorage
  useEffect(() => {
    if (typeof window !== "undefined" && !isLoading) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(isCollapsed))
      } catch (error) {
        console.warn("Failed to save sidebar collapsed state:", error)
      }
    }
  }, [isCollapsed, isLoading])

  // Handler functions
  const toggleCollapse = useCallback(() => {
    setIsCollapsed(prev => !prev)
  }, [])

  const toggleSidebarVisibility = useCallback(() => {
    if (isMobile) {
      setIsSidebarVisible(prev => !prev)
    }
  }, [isMobile])

  const handleNavClick = useCallback(() => {
    if (isMobile) {
      setIsSidebarVisible(false)
    }
    // Add a small delay to allow the transition to feel smooth
    setTimeout(() => {
      // This creates a smoother perceived navigation
    }, 150);
  }, [isMobile])

  const handleSignOut = useCallback(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(AUTH_STORAGE_KEY)
        router.replace("/")
      } catch (error) {
        console.warn("Failed to clear auth data:", error)
        router.replace("/")
      }
    }
  }, [router])

  // Check if a navigation item is active
  const isActiveRoute = useCallback((href) => {
    if (pathname === href) return true
    
    // Handle query parameters and nested routes
    const baseHref = href.split("?")[0]
    return pathname?.startsWith(baseHref) && baseHref !== "/"
  }, [pathname])

  // Early return for loading state
  if (isLoading) {
    return (
      <aside className="fixed top-0 left-0 h-full w-72 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 shadow-2xl border-r border-slate-200/50 dark:border-slate-700/50 z-40">
        <div className="flex items-center justify-center h-full">
          <div className="animate-pulse text-slate-400">Loading...</div>
        </div>
      </aside>
    )
  }

  // Mobile toggle button when sidebar is hidden
  if (isMobile && !isSidebarVisible) {
    return (
      <button
        onClick={toggleSidebarVisibility}
        className="md:hidden fixed top-6 left-6 z-[100] bg-gradient-to-r from-slate-700 to-slate-800 text-white p-4 rounded-2xl shadow-xl hover:shadow-2xl hover:from-slate-800 hover:to-slate-900 transition-all duration-300 backdrop-blur-sm hover:scale-110 border border-amber-400/20"
        aria-label="Open navigation menu"
        title="Open navigation menu"
      >
        <FiChevronRight size={22} />
      </button>
    )
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isSidebarVisible && (
        <div
          className="fixed inset-0 bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-md z-[90] transition-all duration-300 ease-out"
          onClick={toggleSidebarVisibility}
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 shadow-2xl flex flex-col justify-between border-r border-slate-200/50 dark:border-slate-700/50
          ${isCollapsed ? "w-20" : "w-72"} 
          ${isMobile ? "z-[95] translate-x-0" : "z-40"} 
          transition-all duration-300 ease-out`}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Header Section */}
        <div className="flex items-center justify-between p-6 bg-gradient-to-r from-slate-800 to-slate-900 text-white">
          {!isCollapsed && (
            <div className="flex flex-col">
              <h1 className="text-2xl font-bold tracking-tight">AHSO Events</h1>
              <p className="text-amber-200 text-sm font-medium">Event Management System</p>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            {isMobile && (
              <button
                onClick={toggleSidebarVisibility}
                className="text-amber-200 hover:text-white hover:bg-white/20 p-2 rounded-lg transition-all duration-300 hover:scale-110 md:hidden"
                aria-label="Close navigation menu"
                title="Close navigation menu"
              >
                <FiChevronLeft size={20} />
              </button>
            )}
            {!isMobile && (
              <button
                onClick={toggleCollapse}
                className="text-amber-200 hover:text-white hover:bg-white/20 p-2 rounded-lg transition-all duration-300 hover:scale-110"
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {isCollapsed ? <FiChevronRight size={20} /> : <FiChevronLeft size={20} />}
              </button>
            )}
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="p-6 flex-1 overflow-y-auto" role="navigation" aria-label="Main menu">
          <div className="space-y-2">
            {navItems.map(({ href, label, icon, className, description }) => {
              const isActive = isActiveRoute(href)
              
              return (
                <Link 
                  href={href} 
                  key={href} 
                  onClick={handleNavClick}
                  className="block"
                  title={isCollapsed ? label : description}
                  prefetch={true}
                >
                  <div
                    className={`group flex items-center gap-4 px-4 py-4 rounded-xl transition-all duration-300 cursor-pointer relative overflow-hidden
                      ${
                        isActive
                          ? "bg-gradient-to-r from-slate-700 to-slate-800 text-white shadow-lg shadow-slate-700/25 transform scale-[1.02] border-l-4 border-amber-400"
                          : "text-slate-700 dark:text-slate-300 hover:bg-gradient-to-r hover:from-amber-50 hover:to-slate-50 dark:hover:from-slate-800 dark:hover:to-slate-700 hover:shadow-md hover:scale-[1.01] hover:border-l-4 hover:border-amber-300"
                      }
                      ${className || ""}`}
                    role="menuitem"
                    aria-current={isActive ? "page" : undefined}
                  >
                    {/* Active indicator background */}
                    {isActive && (
                      <div className="absolute inset-0 bg-gradient-to-r from-amber-400/10 to-transparent opacity-50" />
                    )}
                    
                    {/* Icon */}
                    <span 
                      className={`flex-shrink-0 text-lg transition-colors duration-300 ${
                        isActive ? "text-white" : ""
                      }`}
                      aria-hidden="true"
                    >
                      {icon}
                    </span>
                    
                    {/* Label */}
                    {!isCollapsed && (
                      <span className={`font-semibold text-sm tracking-wide transition-colors duration-300 ${
                        isActive ? "text-white" : ""
                      }`}>
                        {label}
                      </span>
                    )}
                    
                    {/* Active indicator dot */}
                    {isActive && !isCollapsed && (
                      <div className="ml-auto w-2 h-2 bg-amber-400 rounded-full opacity-75 animate-pulse" />
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </nav>

        {/* Footer Section - Sign Out */}
        <div className="p-6 border-t border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-r from-slate-50/50 to-transparent dark:from-slate-800/50">
          <button
            onClick={handleSignOut}
            className="group flex items-center gap-4 px-4 py-4 rounded-xl text-red-600 hover:text-white hover:bg-gradient-to-r hover:from-red-500 hover:to-red-600 hover:shadow-lg hover:shadow-red-500/25 transition-all duration-300 w-full hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            aria-label="Sign out of your account"
            title={isCollapsed ? "Sign Out" : "Sign out of your account"}
          >
            <FiLogOut className="flex-shrink-0 text-lg group-hover:rotate-12 transition-transform duration-300" />
            {!isCollapsed && (
              <span className="font-semibold text-sm tracking-wide">Sign Out</span>
            )}
          </button>
        </div>
      </aside>
    </>
  )
}
