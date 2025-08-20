// utils/translate.js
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
    notificationsToggled: "Notifications toggled",
    darkModeEnabled: "Dark mode updated",
    settingsSaved: "Settings saved",
    switchedToEnglish: "Switched to English",
    switchedToIgbo: "Switched to Igbo",
  },
  ig: {
    settings: "Ntọala",
    back: "Laghachi",
    notifications: "Ịkwa ozi",
    darkMode: "Ọnọdụ Ọchịchịrị",
    language: "Asụsụ",
    saveSettings: "Zọpụta Ntọala",
    saving: "Na-echekwa...",
    signOut: "Pụọ",
    notificationsToggled: "Ịkwa ozi agbanwere",
    darkModeEnabled: "Ọnọdụ ọchịchịrị emelitere",
    settingsSaved: "Echekwara ntọala",
    switchedToEnglish: "Agbanwere gaa English",
    switchedToIgbo: "Agbanwere gaa Igbo",
  },
};

export default function t(key, lang = "en") {
  return translations[lang]?.[key] || translations.en[key] || key;
}
