import { useEffect, useState } from 'react';
import Image from 'next/image';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';

export default function WelcomePage() {
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isLoggingIn && mounted) {
      // Auto-redirect after 10 seconds instead of 2 for better UX
      const timer = setTimeout(() => {
        router.push('/home');
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [isLoggingIn, router, mounted]);

  const handleGetStarted = () => {
    setIsLoggingIn(true);
    router.push('/home');
  };

  const handleLearnMore = () => {
    // Scroll to about section or navigate to about page
    const aboutSection = document.getElementById('about-section');
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  const logoVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { 
        duration: 0.8, 
        ease: "easeOut",
        type: "spring",
        stiffness: 100
      }
    }
  };

  if (!mounted) {
    return null; // Prevent hydration mismatch
  }

  return (
    <>
      <Head>
        <title>Welcome to AHSO Events - All Hallows Seminary, Onitsha</title>
        <meta 
          name="description" 
          content="Welcome to All Hallows Seminary Event Management System. Discover upcoming events, manage your participation, and stay connected with our seminary community." 
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="keywords" content="All Hallows Seminary, Onitsha, Events, Catholic Seminary, Nigeria" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 text-black dark:text-white transition-colors duration-500 overflow-x-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-amber-200/20 dark:bg-amber-400/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-200/20 dark:bg-blue-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-200/10 dark:bg-purple-400/5 rounded-full blur-3xl animate-pulse delay-2000"></div>
        </div>

        {/* Main Content */}
        <motion.div
          className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Logo Section */}
          <motion.div
            className="text-center mb-8"
            variants={logoVariants}
          >
            <div className="relative">
              <Image 
                src="/logo.png" 
                alt="All Hallows Seminary Logo" 
                width={200} 
                height={200}
                className="mx-auto drop-shadow-2xl"
                priority
              />
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-400/20 to-purple-400/20 blur-xl -z-10"></div>
            </div>
          </motion.div>

          {/* Welcome Text */}
          <motion.div
            className="text-center max-w-4xl mx-auto mb-12"
            variants={itemVariants}
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-slate-800 via-purple-800 to-amber-600 dark:from-white dark:via-amber-200 dark:to-purple-200 bg-clip-text text-transparent leading-tight">
              Welcome to AHSO Events
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-300 mb-4 font-light leading-relaxed">
              All Hallows Seminary, Onitsha
            </p>
            
            <p className="text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Your gateway to discovering, managing, and participating in seminary events. 
              Join our vibrant community and stay connected with upcoming activities.
            </p>
          </motion.div>

          {/* Call-to-Action Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row gap-4 mb-16"
            variants={itemVariants}
          >
            <motion.button
              onClick={handleGetStarted}
              disabled={isLoggingIn}
              className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-amber-600 hover:from-purple-700 hover:to-amber-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed min-w-[200px]"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="flex items-center justify-center space-x-3">
                {isLoggingIn ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Entering...</span>
                  </>
                ) : (
                  <>
                    <Image
                      src="/google-logo.svg"
                      width={24}
                      height={24}
                      alt="Google logo"
                    />
                    <span>Get Started</span>
                  </>
                )}
              </div>
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-400/20 to-amber-400/20 blur-xl group-hover:blur-2xl transition-all duration-300"></div>
            </motion.button>

            <motion.button
              onClick={handleLearnMore}
              className="px-8 py-4 border-2 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-500 font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 min-w-[200px]"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Learn More
            </motion.button>
          </motion.div>

          {/* Features Preview */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto"
            variants={itemVariants}
          >
            {[
              {
                icon: "📅",
                title: "Event Calendar",
                description: "Stay updated with all upcoming seminary events and important dates"
              },
              {
                icon: "🎯",
                title: "Easy Management",
                description: "Create, manage, and participate in events with our intuitive interface"
              },
              {
                icon: "🤝",
                title: "Community",
                description: "Connect with fellow seminarians and participate in community activities"
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                className="text-center p-6 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-200/50 dark:border-slate-700/50 hover:shadow-lg transition-all duration-300"
                variants={itemVariants}
                whileHover={{ y: -5 }}
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-2 text-slate-800 dark:text-slate-200">
                  {feature.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* About Section */}
        <motion.section
          id="about-section"
          className="relative z-10 py-20 px-4 bg-gradient-to-r from-slate-100/50 to-white/50 dark:from-slate-800/50 dark:to-slate-900/50 backdrop-blur-sm border-t border-slate-200/50 dark:border-slate-700/50"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true }}
        >
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-slate-800 dark:text-slate-200">
              About All Hallows Seminary
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed mb-8">
              <em>&ldquo;Christus via, Veritas et Vita&rdquo;</em> - Christ the Way, Truth and Life
            </p>
            <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl mx-auto">
              All Hallows Seminary, Onitsha, is dedicated to forming future priests and leaders in the Catholic Church. 
              Our Event Management System helps our community stay connected, participate in meaningful activities, 
              and build stronger bonds within our seminary family.
            </p>
          </div>
        </motion.section>

        {/* Footer */}
        <motion.footer
          className="relative z-10 py-8 px-4 text-center border-t border-slate-200/50 dark:border-slate-700/50"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <p className="text-sm text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} All Hallows Seminary, Onitsha. All rights reserved.
          </p>
        </motion.footer>
      </div>
    </>
  );
}
