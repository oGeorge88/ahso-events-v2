// pages/_app.js
import { AppProvider, useAppContext } from "../contexts/AppContext";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import "../styles/globals.css";

// Page transition variants
const pageTransitionVariants = {
  initial: {
    opacity: 0,
    scale: 0.98,
    y: 10,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.25, 0, 1],
    },
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    y: -10,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.25, 0, 1],
    },
  },
};

// Loading spinner component for smooth transitions
const PageLoadingSpinner = () => (
  <div className="fixed inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm z-50 flex items-center justify-center">
    <div className="flex flex-col items-center space-y-4">
      <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      <p className="text-sm text-gray-600 dark:text-gray-400 animate-pulse">Loading...</p>
    </div>
  </div>
);

function InnerApp({ Component, pageProps, router }) {
  const { darkMode } = useAppContext();
  const [isLoading, setIsLoading] = useState(false);

  // Handle route changes for smooth transitions
  useEffect(() => {
    const handleStart = () => setIsLoading(true);
    const handleComplete = () => setIsLoading(false);

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleComplete);

    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleComplete);
    };
  }, [router]);

  return (
    <div
      className={`min-h-screen bg-background text-foreground transition-colors duration-300 ${
        darkMode ? "dark" : ""
      }`}
    >
      {/* Page Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <PageLoadingSpinner />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Transitions */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={router.asPath}
          variants={pageTransitionVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="relative"
        >
          <Component {...pageProps} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function MyApp(props) {
  return (
    <AppProvider>
      <InnerApp {...props} />
    </AppProvider>
  );
}

export default MyApp;
