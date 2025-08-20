"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  return (
    <header className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 shadow-xl border-b border-slate-700/50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo and Title Section */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Image
                src="/logo.png"
                width={48}
                height={48}
                alt="All Hallows Seminary Logo"
                className="rounded-full border-2 border-amber-400/30 shadow-lg hover:border-amber-400/60 transition-all duration-300"
              />
              <div className="absolute -inset-1 bg-gradient-to-r from-amber-400/20 to-yellow-400/20 rounded-full blur opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <div>
              <h1 className="text-xl md:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-white via-amber-100 to-amber-200 bg-clip-text text-transparent tracking-tight">
                AHSO Event Activities
              </h1>
              <p className="text-slate-300 text-xs md:text-sm font-medium tracking-wide hidden sm:block">
                All Hallows Seminary, Onitsha
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link
              href="https://allhallowsseminary.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative px-4 py-2 text-white hover:text-amber-300 font-medium transition-all duration-300"
            >
              <span className="relative z-10">About Us</span>
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/0 via-amber-500/10 to-amber-500/0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-400 group-hover:w-full transition-all duration-300"></div>
            </Link>

            <Link
              href="/admin"
              className="group relative px-4 py-2 text-white hover:text-amber-300 font-medium transition-all duration-300"
            >
              <span className="relative z-10">Admin Portal</span>
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/0 via-amber-500/10 to-amber-500/0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-400 group-hover:w-full transition-all duration-300"></div>
            </Link>

            <Link
              href="/calendar"
              className="group relative px-4 py-2 text-white hover:text-amber-300 font-medium transition-all duration-300"
            >
              <span className="relative z-10">Calendar</span>
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/0 via-amber-500/10 to-amber-500/0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-400 group-hover:w-full transition-all duration-300"></div>
            </Link>

            {/* Welcome Section */}
            <div className="flex items-center space-x-3 ml-6 pl-6 border-l border-slate-600/50">
              <div className="text-right hidden xl:block">
                <p className="text-amber-200 text-sm font-medium">Welcome back!</p>
                <p className="text-slate-300 text-xs">Seminary Admin</p>
              </div>
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-slate-900 font-bold text-sm">AH</span>
                </div>
                <div className="absolute -inset-1 bg-gradient-to-r from-amber-400/30 to-yellow-400/30 rounded-full blur opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
              </div>
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMobileMenu}
            className="lg:hidden relative p-2 text-white hover:text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400/50 rounded-lg transition-colors duration-200"
            aria-label="Toggle mobile menu"
          >
            <div className="w-6 h-6 flex flex-col justify-center items-center">
              <span
                className={`block w-5 h-0.5 bg-current transform transition-all duration-300 ${isMobileMenuOpen ? "rotate-45 translate-y-1" : "-translate-y-1"}`}
              ></span>
              <span
                className={`block w-5 h-0.5 bg-current transition-all duration-300 ${isMobileMenuOpen ? "opacity-0" : "opacity-100"}`}
              ></span>
              <span
                className={`block w-5 h-0.5 bg-current transform transition-all duration-300 ${isMobileMenuOpen ? "-rotate-45 -translate-y-1" : "translate-y-1"}`}
              ></span>
            </div>
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${isMobileMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}
        >
          <nav className="py-4 border-t border-slate-700/50">
            <div className="flex flex-col space-y-2">
              <Link
                href="https://allhallowsseminary.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="group px-4 py-3 text-white hover:text-amber-300 hover:bg-slate-800/50 rounded-lg font-medium transition-all duration-200"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                  <span>About Us</span>
                </div>
              </Link>

              <Link
                href="/admin"
                className="group px-4 py-3 text-white hover:text-amber-300 hover:bg-slate-800/50 rounded-lg font-medium transition-all duration-200"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                  <span>Admin Portal</span>
                </div>
              </Link>

              <Link
                href="/calendar"
                className="group px-4 py-3 text-white hover:text-amber-300 hover:bg-slate-800/50 rounded-lg font-medium transition-all duration-200"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-amber-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                  <span>Calendar</span>
                </div>
              </Link>

              {/* Mobile Welcome Section */}
              <div className="px-4 py-3 mt-4 border-t border-slate-700/50">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-full flex items-center justify-center">
                    <span className="text-slate-900 font-bold text-xs">AH</span>
                  </div>
                  <div>
                    <p className="text-amber-200 text-sm font-medium">Welcome back!</p>
                    <p className="text-slate-300 text-xs">Seminary Admin</p>
                  </div>
                </div>
              </div>
            </div>
          </nav>
        </div>
      </div>

      {/* Decorative bottom border */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"></div>
    </header>
  )
}
