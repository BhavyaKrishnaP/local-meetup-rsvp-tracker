"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

type EventItem = {
  id: number;
  title: string;
  description: string;
  location: string;
  event_date: string;
  created_by: number;
  creator_name?: string;
};

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id;

  const [event, setEvent] = useState<EventItem | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [eventDate, setEventDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    fetchEvent();
  }, [eventId]);

  const fetchEvent = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `http://localhost:5000/api/events/${eventId}`,
      );

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Unable to load event.");
        return;
      }
      const eventData = data.event;
      setEvent(eventData);
      setTitle(eventData.title || "");
      setDescription(eventData.description || "");
      setLocation(eventData.location || "");

      if (eventData.event_date) {
        const date = new Date(eventData.event_date);

        const localDate = new Date(
          date.getTime() - date.getTimezoneOffset() * 60000,
        )
          .toISOString()
          .slice(0, 16);

        setEventDate(localDate);
      }
      const currentUser = JSON.parse(localStorage.getItem("user") || "null");
      if (
        !currentUser ||
        Number(currentUser.id) !== Number(eventData.created_by)
      ) {
        setError("You can only edit your own events.");
      }
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateEvent = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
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
      setSaving(true);

      const response = await fetch(
        `http://localhost:5000/api/events/${eventId}`,
        {
          method: "PUT",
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
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to update event.");
        return;
      }
      router.push(`/events/${eventId}`);
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 rounded-full border-4 border-indigo-500 border-t-transparent" />
          <p className="text-gray-400">Loading event...</p>
        </div>
      </main>
    );
  }

  if (error && !event) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-black px-6">
        <div className="w-full max-w-lg rounded-2xl border border-red-500/20 bg-white/5 p-10 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 text-3xl">
            !
          </div>
          <h1 className="text-2xl font-bold text-white">
            Unable to Edit Event
          </h1>
          <p className="mt-3 text-gray-400">{error}</p>
          <button
            onClick={() => router.push(`/events/${eventId}`)}
            className="mt-7 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white"
          >
            Back to Events
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <nav className="border-b border-blue-700/40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 flex-wrap gap-6">
          <button
            onClick={() => router.push("/")}
            className="text-2xl font-bold text-transparent bg-clip-text bg-linear-to-r from-white to-blue-600 cursor-pointer"
          >
            MeetUp
          </button>
          <button
            onClick={() => router.push(`/events/${eventId}`)}
            className="rounded-xl px-4 py-2 text-sm font-medium bg-blue-700 text-white cursor-pointer"
          >
            ← Back to Event
          </button>
        </div>
      </nav>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-8">
          <h1 className="mt-2 text-4xl font-bold">Edit your meetup</h1>
          <p className="mt-3 max-w-2xl text-gray-500">
            Update the details of your meetup and save your changes.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5">
          <div className="relative">
            <span className="inline-flex rounded-full bg-indigo-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-indigo-300">
              Local Meetup
            </span>

            <h2 className="mt-5 text-2xl font-bold">Update Event Details</h2>
          </div>
        </div>
        <div className="p-8 sm:p-12">
            {error && (
              <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">
                {error}
              </div>
            )}
            <form
              onSubmit={handleUpdateEvent}
              className="space-y-6"
            >
                <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-300">
                  Event Title *
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter event title"
                  required
                  className="w-full rounded-xl border border-white/10 bg-black px-4 py-3.5 text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"/>
                </div>

                <div>
                <label className="mb-2 block text-sm font-semibold text-gray-300">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your meetup..."
                  rows={5}
                  className="w-full resize-none rounded-xl border border-white/10 bg-black px-4 py-3.5 text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" />
              </div>

                <div>
                <label className="mb-2 block text-sm font-semibold text-gray-300">
                  Location *
                </label>

                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Example: Kakkanad, Kochi"
                  required
                  className="w-full rounded-xl border border-white/10 bg-black px-4 py-3.5 text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-300">
                  Date & Time *
                </label>

                <input
                  type="datetime-local"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-white/10 bg-black px-4 py-3.5 text-white outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div className="flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row">

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-indigo-600 px-6 py-3.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={() => router.push(`/events/${eventId}`)}
                  className="rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 font-semibold text-gray-300 transition hover:bg-white/10">
                  Cancel
                </button>
                </div>
            </form>
        </div>
      </section>
    </main>
  );
}
