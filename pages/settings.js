"use client"

import { useAppContext } from "../contexts/AppContext" // Fixed import path to correctly reference AppContext from root directory
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { FaBell, FaMoon, FaLanguage, FaSave, FaArrowLeft, FaSignOutAlt } from "react-icons/fa"

// Translation helper
const translations = {
  en: {
    settings: "Settings",
    back: "Back",
    notifications: "Notifications",
    darkMode: "Dark Mode",
    language: "Language",
    saveSettings: "Save Settings",
    saving: "Saving...",
    signOut: "Sign Out",
    switchToIgbo: "Switch to Igbo",
    switchToEnglish: "Switch to English",
    settingsSaved: "Settings saved successfully!",
    darkModeEnabled: "Dark mode updated!",
    notificationsToggled: "Notifications updated!",
    switchedToEnglish: "Switched to English",
    switchedToIgbo: "Switched to Igbo",
  },
  ig: {
    settings: "Ntọala",
    back: "Laghachi",
    notifications: "Ọkwa",
    darkMode: "Ọnọdụ Ọchịchịrị",
    language: "Asụsụ",
    saveSettings: "Chekwaa Ntọala",
    saving: "Na-echekwa...",
    signOut: "Pụọ",
    switchToIgbo: "Gbanwee gaa Igbo",
    switchToEnglish: "Gbanwee gaa English",
    settingsSaved: "Echekwara ntọala nke ọma!",
    darkModeEnabled: "Emelitela ọnọdụ ọchịchịrị!",
    notificationsToggled: "Emelitela ọkwa!",
    switchedToEnglish: "Agbanweela gaa English",
    switchedToIgbo: "Agbanweela gaa Igbo",
  },
}

export default function SettingsPage() {
  const {
    darkMode,
    toggleDarkMode,
    language,
    setLanguage,
    notificationsEnabled,
    toggleNotifications,
    addNotification,
  } = useAppContext()

  const router = useRouter()
  const [isMounted, setIsMounted] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const translate = (key) => translations[language]?.[key] || key

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const handleGoBack = () => {
    router.back()
  }

  const handleToggleDarkMode = () => {
    toggleDarkMode()
    addNotification({
      type: "success",
      message: translate("darkModeEnabled"),
    })
  }

  const handleToggleNotifications = () => {
    toggleNotifications()
    addNotification({
      type: "success",
      message: translate("notificationsToggled"),
    })
  }

  const handleSwitchLanguage = () => {
    const newLanguage = language === "en" ? "ig" : "en"
    setLanguage(newLanguage)
    addNotification({
      type: "success",
      message: newLanguage === "en" ? translate("switchedToEnglish") : translations.ig.switchedToIgbo,
    })
  }

  const handleSaveSettings = () => {
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      addNotification({
        type: "success",
        message: translate("settingsSaved"),
      })
    }, 1000)
  }

  const handleSignOut = () => {
    localStorage.clear()
    router.push("/")
  }

  if (!isMounted) return null

  return (
    <div
      className={`min-h-screen transition-all duration-300 ${
        darkMode
          ? "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900"
          : "bg-gradient-to-br from-slate-50 via-white to-slate-100"
      }`}
    >
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={handleGoBack}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
              darkMode
                ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                : "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-sm"
            }`}
          >
            <FaArrowLeft className="text-sm" />
            {translate("back")}
          </button>
        </div>

        {/* Settings Card */}
        <div
          className={`rounded-2xl backdrop-blur-sm border transition-all duration-300 ${
            darkMode ? "bg-slate-800/50 border-slate-700/50 shadow-2xl" : "bg-white/80 border-slate-200/50 shadow-xl"
          }`}
        >
          {/* Header */}
          <div className={`px-8 py-6 border-b ${darkMode ? "border-slate-700/50" : "border-slate-200/50"}`}>
            <h1
              className={`text-3xl font-bold bg-gradient-to-r from-slate-700 to-amber-600 bg-clip-text text-transparent ${
                darkMode ? "from-slate-200 to-amber-400" : ""
              }`}
            >
              {translate("settings")}
            </h1>
          </div>

          {/* Settings Options */}
          <div className="p-8 space-y-6">
            {/* Notifications Toggle */}
            <div
              className={`flex items-center justify-between p-6 rounded-xl transition-all duration-200 ${
                darkMode
                  ? "bg-slate-700/30 hover:bg-slate-700/50 border border-slate-600/30"
                  : "bg-slate-50/50 hover:bg-slate-100/50 border border-slate-200/50"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${darkMode ? "bg-amber-500/20" : "bg-amber-100"}`}>
                  <FaBell className="text-xl text-amber-600" />
                </div>
                <div>
                  <h3 className={`font-semibold text-lg ${darkMode ? "text-slate-200" : "text-slate-800"}`}>
                    {translate("notifications")}
                  </h3>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={handleToggleNotifications}
                  className="sr-only peer"
                />
                <div className="w-14 h-7 bg-slate-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 dark:peer-focus:ring-amber-800 rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-amber-500 peer-checked:to-amber-600"></div>
              </label>
            </div>

            {/* Dark Mode Toggle */}
            <div
              className={`flex items-center justify-between p-6 rounded-xl transition-all duration-200 ${
                darkMode
                  ? "bg-slate-700/30 hover:bg-slate-700/50 border border-slate-600/30"
                  : "bg-slate-50/50 hover:bg-slate-100/50 border border-slate-200/50"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${darkMode ? "bg-slate-500/20" : "bg-slate-100"}`}>
                  <FaMoon className={`text-xl ${darkMode ? "text-slate-300" : "text-slate-600"}`} />
                </div>
                <div>
                  <h3 className={`font-semibold text-lg ${darkMode ? "text-slate-200" : "text-slate-800"}`}>
                    {translate("darkMode")}
                  </h3>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={darkMode} onChange={handleToggleDarkMode} className="sr-only peer" />
                <div className="w-14 h-7 bg-slate-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-slate-300 dark:peer-focus:ring-slate-800 rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-slate-700 peer-checked:to-slate-900"></div>
              </label>
            </div>

            {/* Language Switch */}
            <div
              className={`flex items-center justify-between p-6 rounded-xl transition-all duration-200 ${
                darkMode
                  ? "bg-slate-700/30 hover:bg-slate-700/50 border border-slate-600/30"
                  : "bg-slate-50/50 hover:bg-slate-100/50 border border-slate-200/50"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${darkMode ? "bg-blue-500/20" : "bg-blue-100"}`}>
                  <FaLanguage className="text-xl text-blue-600" />
                </div>
                <div>
                  <h3 className={`font-semibold text-lg ${darkMode ? "text-slate-200" : "text-slate-800"}`}>
                    {translate("language")}
                  </h3>
                  <p className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                    {language === "en" ? "English" : "Igbo"}
                  </p>
                </div>
              </div>
              <button
                onClick={handleSwitchLanguage}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  darkMode ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-blue-600 hover:bg-blue-700 text-white"
                }`}
              >
                {language === "en" ? translate("switchToIgbo") : translate("switchToEnglish")}
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className={`px-8 py-6 border-t space-y-4 ${darkMode ? "border-slate-700/50" : "border-slate-200/50"}`}>
            <button
              onClick={handleSaveSettings}
              disabled={isSaving}
              className={`w-full flex items-center justify-center gap-3 py-4 rounded-xl font-semibold text-lg transition-all duration-200 ${
                isSaving
                  ? "bg-slate-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-slate-700 to-amber-600 hover:from-slate-800 hover:to-amber-700 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
              } text-white`}
            >
              <FaSave className="text-lg" />
              {isSaving ? translate("saving") : translate("saveSettings")}
            </button>

            <button
              onClick={handleSignOut}
              className={`w-full flex items-center justify-center gap-3 py-4 rounded-xl font-semibold text-lg transition-all duration-200 ${
                darkMode ? "bg-red-600 hover:bg-red-700 text-white" : "bg-red-600 hover:bg-red-700 text-white"
              } shadow-lg hover:shadow-xl transform hover:scale-[1.02]`}
            >
              <FaSignOutAlt className="text-lg" />
              {translate("signOut")}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
