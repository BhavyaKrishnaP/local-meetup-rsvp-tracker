"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateEventPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [eventDate, setEventDate] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreateEvent = async () => {
    setError("");

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    if (!title.trim() || !location.trim() || !eventDate) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          location: location.trim(),
          event_date: eventDate,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Unable to create event");
        return;
      }
      router.push("/events");
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-400">
              Create Meetup
            </p>
            <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              Create a new event
            </h1>
            <p className="mt-2 max-w-2xl text-gray-500">Bring people together by creating your own local meetup.</p>
          </div>
          <button type="button" onClick={()=>router.push("/events")} className="rounded-xl px-4 py-2 text-sm font-medium bg-blue-700 text-white cursor-pointer">← Back to Events</button>
        </div>

        <div className="overflow-hidden rounded-3xl">
           <div className="relative overflow-hidden rounded-3xl p-8 md:p-12 border border-gray-300 bg-linear-to-br from-indigo-600/20 via-purple-600/10 to-gray-800">
            <div className="relative">
                <span className="rounded-full bg-indigo-500/10 inline-flex px-4 py-2 text-xs font-semibold uppercase tracking-widest text-indigo-300">Local Meetup</span>

                <p className="mt-3 max-w-2xl text-white/80">
                Add the details below and create an event that people can discover and join.
              </p>
            </div>
           </div> 

           <div className="p-8 sm:p-12">
            <form onSubmit={(e)=>{
                e.preventDefault();
                handleCreateEvent();
            }} className="space-y-6">
                <div>
                    <label htmlFor="title" className="mb-2 block text-sm text-gray-500 font-semibold">Event Title</label>
                    <input id="title" type="text" value={title} onChange={(e)=> setTitle(e.target.value)} placeholder="e.g. Kochi Web Developers Meetup" maxLength={150} required className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-3.5 text-white outline-none" />
                </div>

                <div>
                    <label htmlFor="description" className="mb-2 block text-sm text-gray-500 font-semibold">Description</label>
                    <textarea id="description" value={description} onChange={(e)=> setDescription(e.target.value)} placeholder="Tell people what this meetup is about..." maxLength={150} rows={5} className="w-full resize-none rounded-xl border border-gray-700 bg-gray-900 px-4 py-3.5 text-white outline-none" />
                </div>

                <div>
                    <label htmlFor="location" className="mb-2 block text-sm text-gray-500 font-semibold">Location</label>
                    <input id="location" type="text" value={location} onChange={(e)=> setLocation(e.target.value)} placeholder="e.g. Aluva, Kochi" maxLength={150} required className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-3.5 text-white outline-none" />
                </div>

                <div>
                    <label htmlFor="eventDate" className="mb-2 block text-sm text-gray-500 font-semibold">Date & Time</label>
                    <input id="eventDate" type="datetime-local" value={eventDate} onChange={(e)=> setEventDate(e.target.value)} required className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-3.5 text-white outline-none" />
                </div>

                {error && (
                    <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">{error}
                    </div>
                )}

                <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  onClick={() => router.push("/events")}
                  disabled={loading}
                  className="rounded-xl border border-red-700 px-6 py-3.5 font-semibold text-red-600 bg-red-600/20 transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl px-4 py-2 text-sm font-medium bg-blue-700 text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Creating Meetup..." : "Create Meetup"}
                </button>

              </div>
            </form>
           </div>
        </div>

        <div className="mt-6 rounded-2xl border border-gray-800 bg-gray-900/60 px-6 py-5">
            <p className="text-sm text-gray-400">
            <span className="font-semibold text-gray-200">
              Note:
            </span>{" "} You must be logged in to create a meetup. Your account will automatically become the owner of the event.
          </p>
        </div>
      </div>
    </main>
  );
}
