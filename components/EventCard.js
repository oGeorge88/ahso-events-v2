"use client"

import { useState } from "react"
import Image from "next/image"

export default function EventCard({ event }) {
  const [showJoinForm, setShowJoinForm] = useState(false)
  const [showParticipants, setShowParticipants] = useState(false)
  const [showEventDetails, setShowEventDetails] = useState(false)
  const [participants, setParticipants] = useState([])
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  })
  const [loading, setLoading] = useState(false)
  const [fetchingParticipants, setFetchingParticipants] = useState(false)

  // Helper function to format date ranges
  const formatDateRange = (event) => {
    const startDate = new Date(event.date);
    
    // Check if we have enhanced date fields
    const hasStartDate = event.startDate;
    const hasEndDate = event.endDate && event.endDate !== event.startDate;
    
    if (hasStartDate && hasEndDate) {
      const start = new Date(event.startDate);
      const end = new Date(event.endDate);
      
      // If same month and year, show abbreviated format
      if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) {
        return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
      } else {
        return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} - ${end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
      }
    }
    
    // Fall back to main date
    return startDate.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Helper function to format time ranges
  const formatTimeRange = (event) => {
    const hasStartTime = event.startTime || event.time;
    const hasEndTime = event.endTime && event.endTime !== event.startTime;
    
    if (hasStartTime && hasEndTime) {
      // Parse time strings (HH:MM format)
      const [startHour, startMin] = (event.startTime || event.time).split(':');
      const [endHour, endMin] = event.endTime.split(':');
      
      const startTime = new Date();
      startTime.setHours(parseInt(startHour), parseInt(startMin), 0, 0);
      
      const endTime = new Date();
      endTime.setHours(parseInt(endHour), parseInt(endMin), 0, 0);
      
      return `${startTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - ${endTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    }
    
    // Fall back to single time or date-based time
    if (hasStartTime) {
      const [hour, min] = (event.startTime || event.time).split(':');
      const time = new Date();
      time.setHours(parseInt(hour), parseInt(min), 0, 0);
      return time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    
    // Last resort: use date object time
    return new Date(event.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Helper function to get event status
  const getEventStatus = (event) => {
    const hasEndDate = event.endDate && event.endDate !== event.startDate;
    const isMultiDay = event.isMultiDay || hasEndDate;
    
    if (isMultiDay) {
      return "Multi-day Event";
    }
    
    const hasTimeRange = event.endTime && event.endTime !== (event.startTime || event.time);
    if (hasTimeRange) {
      return "Extended Event";
    }
    
    return event.category || "Event";
  };

  const handleCardClick = (e) => {
    if (e.target.closest("button")) return
    setShowEventDetails(true)
  }

  const handleJoin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch("/api/addParticipant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, eventId: event._id }),
      })
      const data = await res.json()
      if (data.success) {
        alert("Successfully registered!")
        setShowJoinForm(false)
        fetchParticipants()
      } else {
        alert("Failed to register.")
      }
    } catch (error) {
      alert("An error occurred while submitting.")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const fetchParticipants = async () => {
    if (fetchingParticipants) return
    setFetchingParticipants(true)
    try {
      const res = await fetch(`/api/getParticipants?eventId=${event._id}`)
      const data = await res.json()
      if (data.success && Array.isArray(data.participants)) {
        setParticipants(data.participants)
        setShowParticipants(true)
      } else {
        setParticipants([])
        setShowParticipants(false)
      }
    } catch (error) {
      console.error(error)
      alert("An error occurred while fetching participants.")
    } finally {
      setFetchingParticipants(false)
    }
  }

  return (
    <>
      <div
        className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 cursor-pointer overflow-hidden border border-slate-200 group"
        onClick={handleCardClick}
      >
        <div className="relative w-full h-48 overflow-hidden">
          <Image
            src={event.imageURL || "/placeholder.svg?height=200&width=400&query=seminary event"}
            alt={event.name || "Event image"}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent"></div>

          <div className="absolute top-4 left-4">
            <span className="bg-gradient-to-r from-amber-500 to-yellow-600 text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg">
              {getEventStatus(event)}
            </span>
          </div>
        </div>

        <div className="p-6 flex flex-col flex-grow">
          <h3 className="text-xl font-bold text-slate-800 mb-2 line-clamp-2 group-hover:text-slate-700 transition-colors">
            {event.name}
          </h3>

          <p className="text-slate-600 text-sm leading-relaxed mb-4 line-clamp-3">{event.description}</p>

          <div className="space-y-2 mb-6">
            <div className="flex items-start text-slate-700">
              <div className="w-5 h-5 mr-3 mt-0.5 text-amber-600 flex-shrink-0">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <span className="text-sm font-medium block leading-relaxed">
                  {formatDateRange(event)}
                </span>
              </div>
            </div>

            <div className="flex items-start text-slate-700">
              <div className="w-5 h-5 mr-3 mt-0.5 text-amber-600 flex-shrink-0">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <span className="text-sm font-medium block">
                  {formatTimeRange(event)}
                </span>
              </div>
            </div>

            {event.location && (
              <div className="flex items-start text-slate-700">
                <div className="w-5 h-5 mr-3 mt-0.5 text-amber-600 flex-shrink-0">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                  </svg>
                </div>
                <div className="flex-1">
                  <span className="text-sm font-medium block">
                    {event.location}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3 mt-auto">
            <button
              onClick={(e) => {
                e.stopPropagation()
                setShowJoinForm(true)
              }}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-800 hover:to-slate-900 text-white text-sm font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              Join Event
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                fetchParticipants()
              }}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-white text-sm font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              View Participants
            </button>
          </div>
        </div>
      </div>

      {showEventDetails && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="relative">
              <div className="relative h-64 overflow-hidden rounded-t-2xl">
                <Image
                  src={event.imageURL || "/placeholder.svg?height=300&width=600&query=seminary event details"}
                  alt={event.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent"></div>

                <button
                  onClick={() => setShowEventDetails(false)}
                  className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white p-2 rounded-full transition-all duration-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                <div className="absolute bottom-6 left-6 right-6">
                  <h2 className="text-3xl font-bold text-white mb-2">{event.name}</h2>
                  <span className="bg-gradient-to-r from-amber-500 to-yellow-600 text-white px-4 py-2 rounded-full text-sm font-semibold">
                    {getEventStatus(event)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-8">
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-4">
                  <div className="flex items-start text-slate-700">
                    <div className="w-6 h-6 mr-4 mt-1 text-amber-600 flex-shrink-0">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-500 font-medium">
                        {(event.endDate && event.endDate !== event.startDate) ? "Date Range" : "Date"}
                      </p>
                      <p className="font-semibold leading-relaxed">
                        {formatDateRange(event)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start text-slate-700">
                    <div className="w-6 h-6 mr-4 mt-1 text-amber-600 flex-shrink-0">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-500 font-medium">
                        {(event.endTime && event.endTime !== (event.startTime || event.time)) ? "Time Range" : "Time"}
                      </p>
                      <p className="font-semibold">
                        {formatTimeRange(event)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {event.location && (
                    <div className="flex items-center text-slate-700">
                      <div className="w-6 h-6 mr-4 text-amber-600">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm text-slate-500 font-medium">Location</p>
                        <p className="font-semibold">{event.location}</p>
                      </div>
                    </div>
                  )}

                  {event.organizer && (
                    <div className="flex items-center text-slate-700">
                      <div className="w-6 h-6 mr-4 text-amber-600">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm text-slate-500 font-medium">Organizer</p>
                        <p className="font-semibold">{event.organizer}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-8">
                <h3 className="text-xl font-bold text-slate-800 mb-4">About This Event</h3>
                <p className="text-slate-600 leading-relaxed">
                  {event.description || "No detailed description available for this event."}
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setShowEventDetails(false)
                    setShowJoinForm(true)
                  }}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-800 hover:to-slate-900 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  Join This Event
                </button>
                <button
                  onClick={() => {
                    setShowEventDetails(false)
                    fetchParticipants()
                  }}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  View Participants
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showJoinForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
            <h4 className="text-2xl font-bold mb-6 text-center text-slate-800">Join Event</h4>
            <form onSubmit={handleJoin} className="space-y-5">
              <input
                type="text"
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full p-4 border border-slate-300 rounded-xl bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full p-4 border border-slate-300 rounded-xl bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                className="w-full p-4 border border-slate-300 rounded-xl bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
              />
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowJoinForm(false)}
                  className="flex-1 px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-800 hover:to-slate-900 text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "Join Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showParticipants && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-lg">
            <h4 className="text-2xl font-bold mb-6 text-center text-slate-800">Event Participants</h4>
            {fetchingParticipants ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-500 border-t-transparent"></div>
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto">
                {participants.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 text-slate-400">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                        />
                      </svg>
                    </div>
                    <p className="text-slate-500 font-medium">No participants yet</p>
                    <p className="text-slate-400 text-sm">Be the first to join this event!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {participants.map((p, index) => (
                      <div key={p._id || index} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <p className="font-semibold text-slate-800 mb-1">{p.name}</p>
                        <p className="text-sm text-slate-600 mb-1">{p.email}</p>
                        <p className="text-sm text-slate-600">{p.phone}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <button
              onClick={() => setShowParticipants(false)}
              className="mt-6 w-full px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl transition-all duration-200"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  )
}
