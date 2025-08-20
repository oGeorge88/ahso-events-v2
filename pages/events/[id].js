// pages/events/[id].js

/*import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Image from "next/image";

export default function EventDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  const [event, setEvent] = useState(null);
  const [loadingEvent, setLoadingEvent] = useState(true);

  const [showJoinForm, setShowJoinForm] = useState(false);
  const [loadingJoin, setLoadingJoin] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [participants, setParticipants] = useState([]);
  const [loadingParticipants, setLoadingParticipants] = useState(false);

  // Fetch event details
  useEffect(() => {
    if (!id) return;

    async function fetchEvent() {
      setLoadingEvent(true);
      try {
        const res = await fetch(`/api/events/${id}`);
        const data = await res.json();
        if (res.ok && data.success) {
          setEvent(data.event);
          setParticipants(data.event.participants || []);
        } else {
          alert(data.message || "Failed to load event");
          router.push("/"); // Redirect away if event not found
        }
      } catch (error) {
        console.error(error);
        alert("An error occurred while fetching event.");
        router.push("/");
      } finally {
        setLoadingEvent(false);
      }
    }

    fetchEvent();
  }, [id, router]);

  // Handle Join form submit
  const handleJoin = async (e) => {
    e.preventDefault();
    setLoadingJoin(true);

    try {
      const res = await fetch("/api/addParticipant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, eventId: id }),
      });
      const data = await res.json();
      if (data.success) {
        alert("Successfully registered!");
        setShowJoinForm(false);
        setParticipants((prev) => [...prev, formData]); // Optimistic update
        setFormData({ name: "", email: "", phone: "" });
      } else {
        alert(data.message || "Failed to register.");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred while submitting.");
    } finally {
      setLoadingJoin(false);
    }
  };

  if (loadingEvent) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-[#00083B]"></div>
      </div>
    );
  }

  if (!event) return null; // Just in case

  return (
    <div className="max-w-3xl mx-auto p-4">


      <div className="relative w-full h-64 rounded-lg overflow-hidden shadow-lg">
        <Image
          src={event.imageURL || "/sample-event.jpg"}
          alt={event.name}
          layout="fill"
          className="object-cover"
          priority
        />
      </div>


      <h1 className="mt-6 text-3xl font-bold text-gray-900">{event.name}</h1>
      <p className="mt-2 text-gray-700 whitespace-pre-line">{event.description}</p>
      <p className="mt-2 text-gray-600 font-medium">
        📅 {new Date(event.date).toLocaleDateString()}
        <br />
        🕒 {new Date(event.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      </p>

  
      <div className="mt-6 flex gap-4">
        <button
          onClick={() => setShowJoinForm(true)}
          className="flex-1 px-4 py-2 bg-[#00083B] text-white text-sm rounded hover:bg-[#00083B]/90 transition duration-200"
        >
          Join Event
        </button>
      </div>

  
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Participants ({participants.length})</h2>
        {participants.length === 0 ? (
          <p className="text-gray-500">No participants yet.</p>
        ) : (
          <ul className="space-y-3 max-h-72 overflow-y-auto border rounded p-3">
            {participants.map((p, idx) => (
              <li key={idx} className="border-b pb-2 last:border-none">
                <p className="font-semibold text-gray-800">{p.name}</p>
                <p className="text-sm text-gray-600">{p.email}</p>
                <p className="text-sm text-gray-600">{p.phone}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

    
      {showJoinForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 animate-fadeIn">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-sm relative">
            <h4 className="text-xl font-bold mb-4 text-center">Join Event</h4>
            <form onSubmit={handleJoin} className="space-y-4">
              <input
                type="text"
                placeholder="Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#00083B]"
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#00083B]"
              />
              <input
                type="tel"
                placeholder="Phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#00083B]"
              />
              <div className="flex justify-between mt-4">
                <button
                  type="button"
                  onClick={() => setShowJoinForm(false)}
                  className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#00083B] text-white rounded hover:bg-[#00083B]/90 transition"
                  disabled={loadingJoin}
                >
                  {loadingJoin ? "Submitting..." : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
*/