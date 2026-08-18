"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { FaCalendarAlt } from "react-icons/fa";
import { FaLocationDot, FaXmark } from "react-icons/fa6";
import { TiTick } from "react-icons/ti";
import { MdQuestionMark } from "react-icons/md";

type EventItem = {
  id: number;
  title: string;
  description: string;
  location: string;
  event_date: string;
  created_by: number;
  creator_name?: string;
};

type Attendee = {
  id: number;
  user_id: number;
  name: string;
  email?: string;
  status: "going" | "maybe" | "declined";
};

export default function EventDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id;

  const [event, setEvent] = useState<EventItem | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [myStatus, setMyStatus] = useState<"going" | "maybe" | "declined" | "">(
    "",
  );
  const [loading, setLoading] = useState(true);
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchEventAndAttendees();
  }, [eventId, router]);

  const fetchEventAndAttendees = async()=>{
    try{
      setLoading(true);
      setError("");

      const eventResponse = await fetch(`http://localhost:5000/api/events/${eventId}`);

      const eventData = await eventResponse.json();

      if(!eventResponse.ok){
        setError(eventData.message || "Unable to load event");
        return;
      }
      setEvent(eventData.event);

      const rsvpResponse = await fetch(`http://localhost:5000/api/events/${eventId}/rsvps`);

      const rsvpData = await rsvpResponse.json();

      if(!rsvpResponse.ok){
        setError(rsvpData.message || "Unable to load attendees");
        return;
      }

      const attendeeList: Attendee[] = rsvpData.attendees || [];
      setAttendees(attendeeList);

      const currentUser = JSON.parse(localStorage.getItem("user") || "null");
      if(currentUser){
        const currentAttendee = attendeeList.find((attendee)=> Number(attendee.user_id) === Number(currentUser.id));
        if (currentAttendee) {
          setMyStatus(currentAttendee.status);
        } else {
          setMyStatus("");
        }
      }
    }catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  
  const handleRSVP = async(status: "going" | "maybe" | "declined") => {
    const token = localStorage.getItem("token");

    if(!token){
        router.push("/login");
        return;
    }

    try{
        setRsvpLoading(true);
        setMessage("");
        setError("");

        const response = await fetch(`http://localhost:5000/api/events/${eventId}/rsvp`, {
            method: "POST",
            headers: {
                "Content-Type" : "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({status})
        }); 

        const data = await response.json();
        if (!response.ok) {
        setError(data.message || "Unable to update RSVP.");
        return;
      }

      setMyStatus(status);
      if(status === "going"){
        setMessage("You are going to this meetup!");
      } else if (status === "maybe") {
        setMessage("Your RSVP has been set to maybe.");
      } else {
        setMessage("Your RSVP has been set to declined.");
      }
      await fetchEventAndAttendees();
    }catch (error) {
      setError("Unable to connect to the server.");
    }finally {
      setRsvpLoading(false);
    }
  };

  const handleDelete = async()=>{
    const token = localStorage.getItem("token");

    if(!token){
        router.push("/login");
        return;
    }

    const confirmed = window.confirm("Are you sure you want to delete this event?");
    if(!confirmed){
        return;
    }
    try{
      setError("");
        const response = await fetch(`http://localhost:5000/api/events/${eventId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }); 

        const data = await response.json();

        if (!response.ok) {
        setError(data.message || "Unable to delete event.");
        return;
      }
      router.push("/events");

    }catch (error) {
      setError("Unable to connect to the server.");
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "full",
      timeStyle: "short",
    });
  }; 

  const getStatusCount = (status: "going" | "maybe" | "declined")=>{
    return attendees.filter((attendee)=> attendee.status === status).length;
  };

  if(loading){
    return(
        <main className="min-h-screen flex items-center justify-center bg-black">
            <div className="text-center">
                <div className="mx-auto mb-4 h-10 w-10 rounded-full border-4 border-indigo-500 border-t-transparent"/>
                <p className="text-gray-400">Loading event...</p>
            </div>
        </main>
    );
  }

  if(error && !event){
    return(
        <main className="min-h-screen flex items-center justify-center bg-black px-6">
            <div className="w-full max-w-lg rounded-2xl border border-red-500/20 bg-white/5 p-10 text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 text-3xl">!</div>
                <h1 className="text-2xl font-bold text-white">Event Unavailable</h1>
                <p className="mt-3 text-gray-400">{error}</p>
                <button onClick={()=>router.push("/events")} className="mt-7 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white">Back to Events</button>
            </div>
        </main>
    );
  }

  if(!event){
    return null;
  }

  const currentUser = JSON.parse(typeof window !== "undefined" ? localStorage.getItem("user") || "null" : "null");

  const isOwner = currentUser && Number(currentUser.id) === Number(event.created_by);
  
  return(
    <main className="min-h-screen bg-black text-white">
      <nav className="border-b border-blue-700/40">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 flex-wrap gap-6">
        <button onClick={() => router.push("/")}
            className="text-2xl font-bold text-transparent bg-clip-text bg-linear-to-r from-white to-blue-600 cursor-pointer">
            MeetUp
          </button>
          <button onClick={()=>router.push("/events")} className="rounded-xl px-4 py-2 text-sm font-medium bg-blue-700 text-white cursor-pointer">← All Events</button>
      </div>
      </nav>
     <section className="mx-auto max-w-6xl px-6 py-12">
      <div className="relative overflow-hidden rounded-3xl p-8 md:p-12 border border-gray-300 bg-linear-to-br from-indigo-600/20 via-purple-600/10 to-gray-800">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="relative">
          <span className="rounded-full bg-indigo-500/10 inline-flex px-4 py-2 text-xs font-semibold uppercase tracking-widest text-indigo-300">Local Meetup</span>

          <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-tight md:text-5xl">{event.title}</h1>

          <p className="mt-5 max-w-3xl text-lg text-gray-400 leading-7">{event.description || "Join this local meetup and connect with people in your community."}</p>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-blue-300 bg-slate-950 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-500 flex items-center gap-2">
                  <FaCalendarAlt />Date & Time
                </p>

                <p className="mt-2 font-medium text-white">
                  {formatDate(event.event_date)}
                </p>
            </div>

            <div className="rounded-2xl border border-blue-300 bg-slate-950 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-yellow-500 flex items-center gap-2">
                  <FaLocationDot />Location
                </p>

                <p className="mt-2 font-medium text-white">
                  {event.location}
                </p>
            </div>
          </div>

          {event.creator_name && (
            <p className="mt-4 text-sm text-gray-400">Created by: {" "}
            <span className="font-semibold text-white">{event.creator_name}</span></p>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">
          {error}
        </div>
      )}
  
      {message && (
        <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-3 text-sm text-emerald-300">
          {message}
        </div>
      )}

      <div className="mt-8 grid gap-6 grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-white/5 p-7">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-400">Your RSVP</p>
            <h2 className="mt-1 text-2xl font-bold">
              Will you join?
            </h2>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <button disabled={rsvpLoading}
          onClick={() => handleRSVP("going")} className={`rounded-2xl border px-5 py-4 font-semibold transition flex items-center gap-3 cursor-pointer ${
                  myStatus === "going" ? "border-emerald-500 bg-emerald-500/20 text-emerald-300" : "border-white/10 bg-white/5 text-slate-300 hover:border-emerald-500/50 hover:bg-emerald-500/10"}`}>
                  <span className="text-3xl text-emerald-600"><TiTick /></span>Going
            </button>

            <button disabled={rsvpLoading}
          onClick={() => handleRSVP("maybe")} className={`rounded-2xl border px-5 py-4 font-semibold transition flex items-center gap-3 cursor-pointer ${
                  myStatus === "maybe" ? "border-yellow-500 bg-yellow-500/20 text-yellow-300" : "border-white/10 bg-white/5 text-slate-300 hover:border-yellow-500/50 hover:bg-yellow-500/10"}`}>
                  <span className="text-xl text-yellow-600"><MdQuestionMark /></span>Maybe
            </button>

            <button disabled={rsvpLoading}
          onClick={() => handleRSVP("declined")} className={`rounded-2xl border px-5 py-4 font-semibold transition flex items-center gap-3 cursor-pointer ${
                  myStatus === "declined" ? "border-red-500 bg-red-500/20 text-red-300" : "border-white/10 bg-white/5 text-slate-300 hover:border-red-500/50 hover:bg-red-500/10"}`}>
                  <span className="text-xl text-red-600"><FaXmark /></span>Declined
            </button>
        </div>

        {rsvpLoading && (
          <p className="mt-4 text-sm text-slate-500">
                Updating your RSVP...
          </p>
        )}
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-7">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-400">Attendance</p>

          <h2 className="mt-1 text-2xl font-bold">RSVP Summary</h2>

          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-emerald-500/10 px-4 py-3">
            <span className="text-emerald-300">Going</span>
            <span className="font-bold text-white">{getStatusCount("going")}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-yellow-500/10 px-4 py-3">
            <span className="text-yellow-300">Maybe</span>
            <span className="font-bold text-white">{getStatusCount("maybe")}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-red-500/10 px-4 py-3">
            <span className="text-red-300">Declined</span>
            <span className="font-bold text-white">{getStatusCount("declined")}</span>
            </div>
          </div>
        </div>
      </div>

      {/* attendees */}
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-7">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-400">Community
            </p>
            <h2 className="mt-1 text-2xl font-bold">
                Attendees
            </h2>
          </div>
          <span className="rounded-full bg-white/10 px-4 py-2 text-sm text-slate-300">
              {attendees.length} total
          </span>
        </div>
        {attendees.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-white/10 p-8 text-center">
            <p className="text-gray-400">No RSVPs yet. Be the first to respond!</p>
          </div>
        ): (
          <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-2">
            {attendees.map((attendee)=>(
              <div key={attendee.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/10 p-4">
                <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 font-bold">
                      {attendee.name
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-white">
                        {attendee.name}
                      </p>
                      {attendee.email && (
                        <p className="text-xs text-slate-500">
                          {attendee.email}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      attendee.status === "going"
                        ? "bg-emerald-500/10 text-emerald-300"
                        : attendee.status === "maybe"
                        ? "bg-yellow-500/10 text-yellow-300"
                        : "bg-red-500/10 text-red-300"
                    }`}>{attendee.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      {isOwner && (
        <div className="mt-8 rounded-3xl border border-indigo-500/20 bg-indigo-500/5 p-7">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-400">Event Owner</p>
          <h2 className="mt-1 text-xl font-bold">Manage this event</h2>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button onClick={()=>router.push(`/events/${event.id}/edit`)} className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white">Edit Event</button>

            <button onClick={handleDelete} className="rounded-xl bg-red-600 px-6 py-3 font-semibold text-white">Delete Event</button>
          </div>
        </div>

      )}
     </section>
    </main>
  )
}
