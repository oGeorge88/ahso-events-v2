"use client"

import { createContext, useContext, useEffect, useCallback, useMemo, useReducer } from "react"

const AppContext = createContext()

const initialState = {
  user: null,
  darkMode: false,
  language: "en",
  sidebarCollapsed: false,
  loading: true,
  notifications: [],
  notificationsEnabled: true,
  eventFilters: {
    type: "upcoming",
    search: "",
    page: 1,
    limit: 8,
  },
  errors: {},
}

function appReducer(state, action) {
  switch (action.type) {
    case "SET_USER":
      return { ...state, user: action.payload }
    case "SET_DARK_MODE":
      return { ...state, darkMode: action.payload }
    case "SET_LANGUAGE":
      return { ...state, language: action.payload }
    case "TOGGLE_SIDEBAR":
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed }
    case "SET_LOADING":
      return { ...state, loading: action.payload }
    case "ADD_NOTIFICATION":
      return {
        ...state,
        notifications: [
          ...state.notifications,
          {
            id: Date.now(),
            ...action.payload,
          },
        ],
      }
    case "REMOVE_NOTIFICATION":
      return {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== action.payload),
      }
    case "SET_EVENT_FILTERS":
      return {
        ...state,
        eventFilters: { ...state.eventFilters, ...action.payload },
      }
    case "SET_ERROR":
      return {
        ...state,
        errors: { ...state.errors, [action.key]: action.payload },
      }
    case "CLEAR_ERROR":
      return {
        ...state,
        errors: { ...state.errors, [action.key]: null },
      }
    case "RESET_FILTERS":
      return {
        ...state,
        eventFilters: { ...initialState.eventFilters },
      }
    case "SET_NOTIFICATIONS_ENABLED":
      return { ...state, notificationsEnabled: action.payload }
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  const safeLocalStorage = useMemo(
    () => ({
      getItem: (key) => {
        try {
          return typeof window !== "undefined" ? localStorage.getItem(key) : null
        } catch (error) {
          console.warn(`Failed to read from localStorage: ${key}`, error)
          return null
        }
      },
      setItem: (key, value) => {
        try {
          if (typeof window !== "undefined") {
            localStorage.setItem(key, value)
          }
        } catch (error) {
          console.warn(`Failed to write to localStorage: ${key}`, error)
        }
      },
    }),
    [],
  )

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const savedDarkMode = safeLocalStorage.getItem("darkMode") === "true"
        const savedLanguage = safeLocalStorage.getItem("language") || "en"
        const savedNotifications = safeLocalStorage.getItem("notificationsEnabled") !== "false"
        const savedSidebarState = safeLocalStorage.getItem("sidebarCollapsed") === "true"

        dispatch({ type: "SET_DARK_MODE", payload: savedDarkMode })
        dispatch({ type: "SET_LANGUAGE", payload: savedLanguage })
        dispatch({ type: "SET_NOTIFICATIONS_ENABLED", payload: savedNotifications })
        if (savedSidebarState) {
          dispatch({ type: "TOGGLE_SIDEBAR" })
        }

        document.documentElement.classList.toggle("dark", savedDarkMode)
        document.documentElement.setAttribute("lang", savedLanguage)
      } catch (error) {
        dispatch({ type: "SET_ERROR", key: "initialization", payload: "Failed to initialize app" })
      } finally {
        dispatch({ type: "SET_LOADING", payload: false })
      }
    }

    initializeApp()
  }, [safeLocalStorage])

  const toggleDarkMode = useCallback(() => {
    const newDarkMode = !state.darkMode
    dispatch({ type: "SET_DARK_MODE", payload: newDarkMode })
    safeLocalStorage.setItem("darkMode", newDarkMode.toString())
    document.documentElement.classList.toggle("dark", newDarkMode)
  }, [state.darkMode, safeLocalStorage])

  const setLanguage = useCallback(
    (lang) => {
      dispatch({ type: "SET_LANGUAGE", payload: lang })
      safeLocalStorage.setItem("language", lang)
      document.documentElement.setAttribute("lang", lang)
    },
    [safeLocalStorage],
  )

  const toggleNotifications = useCallback(() => {
    const newNotificationsEnabled = !state.notificationsEnabled
    dispatch({ type: "SET_NOTIFICATIONS_ENABLED", payload: newNotificationsEnabled })
    safeLocalStorage.setItem("notificationsEnabled", newNotificationsEnabled.toString())
  }, [state.notificationsEnabled, safeLocalStorage])

  const toggleSidebar = useCallback(() => {
    dispatch({ type: "TOGGLE_SIDEBAR" })
    safeLocalStorage.setItem("sidebarCollapsed", (!state.sidebarCollapsed).toString())
  }, [state.sidebarCollapsed, safeLocalStorage])

  const addNotification = useCallback((notification) => {
    dispatch({ type: "ADD_NOTIFICATION", payload: notification })

    if (notification.type !== "error") {
      setTimeout(() => {
        dispatch({ type: "REMOVE_NOTIFICATION", payload: notification.id || Date.now() })
      }, 5000)
    }
  }, [])

  const removeNotification = useCallback((id) => {
    dispatch({ type: "REMOVE_NOTIFICATION", payload: id })
  }, [])

  const updateEventFilters = useCallback((filters) => {
    dispatch({ type: "SET_EVENT_FILTERS", payload: filters })
  }, [])

  const resetEventFilters = useCallback(() => {
    dispatch({ type: "RESET_FILTERS" })
  }, [])

  const setError = useCallback((key, error) => {
    dispatch({ type: "SET_ERROR", key, payload: error })
  }, [])

  const clearError = useCallback((key) => {
    dispatch({ type: "CLEAR_ERROR", key })
  }, [])

  const contextValue = useMemo(
    () => ({
      // State
      ...state,

      // Actions
      setUser: (user) => dispatch({ type: "SET_USER", payload: user }),
      setDarkMode: (darkMode) => dispatch({ type: "SET_DARK_MODE", payload: darkMode }),
      toggleDarkMode,
      setLanguage,
      toggleSidebar,
      toggleNotifications,

      // Notifications
      addNotification,
      removeNotification,

      // Event filters
      updateEventFilters,
      resetEventFilters,

      // Error handling
      setError,
      clearError,

      // Utilities
      isLoading: state.loading,
      isDarkMode: state.darkMode,
      hasErrors: Object.values(state.errors).some((error) => error !== null),
    }),
    [
      state,
      toggleDarkMode,
      setLanguage,
      toggleSidebar,
      toggleNotifications,
      addNotification,
      removeNotification,
      updateEventFilters,
      resetEventFilters,
      setError,
      clearError,
    ],
  )

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
}

export function useAppContext() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider")
  }
  return context
}

export function useNotifications() {
  const { notifications, addNotification, removeNotification } = useAppContext()
  return { notifications, addNotification, removeNotification }
}

export function useEventFilters() {
  const { eventFilters, updateEventFilters, resetEventFilters } = useAppContext()
  return { eventFilters, updateEventFilters, resetEventFilters }
}

export function useTheme() {
  const { darkMode, toggleDarkMode, isDarkMode } = useAppContext()
  return { darkMode, toggleDarkMode, isDarkMode }
}
