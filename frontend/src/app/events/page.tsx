"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaLocationDot } from "react-icons/fa6";
import { FaCalendarAlt } from "react-icons/fa";

type EventItem = {
  id: number;
  title: string;
  description: string;
  location: string;
  event_date: string;
  created_by: number;
  creator_name?: string;
};

export default function EventPage() {
  const router = useRouter();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }
    fetchEvents();
  }, [router]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://localhost:5000/api/events");

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to load events");
        return;
      }
      setEvents(data.events || data.data || []);
    } catch (error) {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <main className="min-h-screen bg-black text-white">
      <nav className="border-b border-blue-700/40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 flex-wrap gap-3">
          <button onClick={() => router.push("/")}
            className="text-2xl font-bold text-transparent bg-clip-text bg-linear-to-r from-white to-blue-600 cursor-pointer">
            MeetUp
          </button>
          <div className="flex items-center gap-3">
            <button onClick={()=>router.push("/events/create")} className="rounded-xl px-4 py-2 text-sm font-medium bg-blue-700 text-white cursor-pointer">+ Create Event</button>

            <button onClick={handleLogout} className="rounded-xl px-4 py-2 text-sm font-medium bg-gray-600/50 text-white cursor-pointer">Logout</button>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-7xl px-6 pb-8 pt-12">
        <p className="mb-6 text-sm font-semibold uppercase tracking-wider text-white">Local Meetup</p>
        <h1 id="heroTitle" className="text-4xl md:text-5xl font-bold text-blue-600">Discover Events</h1>
        <p className="mt-4 max-w-2xl text-gray-600">Browse local meetups, discover interesting events, and connect wit people in your community.</p>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-16">
        {loading && (
            <div className="rounded-2xl border border-gray-400 p-10 text-center">
                <p className="text-gray-300">Loading events...</p>
            </div>
        )}
        {error && !loading && (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6">
                <p className="text-red-500">{error}</p>
                <button onClick={fetchEvents} className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white">Try Again</button>
            </div>
        )}

        {!loading && !error && events.length == 0 && (
            <div className="rounded-2xl border border-gray-400 p-12 text-center">
                <h2 className="text-2xl font-semibold text-white">No events yet</h2>
                <p className="mt-2 text-gray-500">Be the first person to create a meetup.</p>
                <button onClick={()=>router.push("/events/create")} className=" mt-6 rounded-xl px-4 py-2 text-sm font-medium bg-blue-700 text-white cursor-pointer">Create Event</button>
            </div>
        )}

        {!loading && !error && events.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {events.map((event)=>(
                    <article key={event.id} className="group rounded-2xl border border-gray-400 p-6 backdrop-blur-sm transition hover:-translate-y-1">
                        <div className="mb-5 flex items-start justify-between gap-4">
                        <span className="rounded-full bg-indigo-500/30 px-3 py-1 text-xs font-bold text-indigo-300">Meetup</span>
                        </div>
                        <h2 className="text-xl font-semibold">{event.title}</h2>
                        <p className="mt-3 text-gray-400 font-medium text-sm leading-6 line-clamp-3">{event.description || "No description provided."}</p>

                        <div className="mt-6 spac-y-3 text-sm">
                            <div className="flex items-center gap-3 text-yellow-400">
                                <span><FaLocationDot /></span>
                                <span>{event.location}</span>
                            </div>
                            <div className="mt-3 flex items-center gap-3 text-blue-400">
                                <span><FaCalendarAlt /></span>
                                <span>{formatDate(event.event_date)}</span>
                            </div>
                        </div>
                        <button onClick={()=> router.push(`/events/${event.id}`)} className="mt-7 w-full rounded-xl border border-indigo-500/40 px-4 py-3 font-semibold text-indigo-300 transition cursor-pointer bg-indigo-900/20">View Details</button>
                    </article>
                ))}
            </div>
        )}
      </section>
    </main>
  );
}
