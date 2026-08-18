"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage(){
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async()=>{
    setError("");
    setLoading(true);

    try{
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({email, password})
      });

      const data = await response.json();
      if(!response.ok){
        setError(data.message || "Invalid email or password");
        return;
      }

      // save JWT token
      localStorage.setItem("token", data.token);

      // save logged-in user
      localStorage.setItem("user", JSON.stringify(data.user));

      // navigate to events page
      router.push("/events");

    } catch{
      setError("Unable to connect to the server. Please try again!");
    } finally{
      setLoading(false);
    }
  };

  return(
    <main className="min-h-screen bg-black px-4 py-10">
      <div className="mx-auto flex max-w-6xl items-center min-h-[90vh] justify-center">
        <div className="grid lg:grid-cols-2 grid-cols-1 w-full overflow-hidden rounded-2xl bg-indigo-950/50 text-white">
          {/* left */}
          <div className="p-12 md:flex md:flex-col md:justify-between">
            <div>
              <div className="mb-8 text-3xl font-bold">Meetup</div>
              <h2 className="text-xl font-bold leading-widest tracking-wider text-indigo-400">Meet People. Share Moments. Build Connections.</h2>
              <p className="mt-6 text-yellow-500 text-sm font-semibold">Discover local meetups, join interesting events, and connect with people around you.</p>
            </div>

            <div className="rounded-2xl px-5 py-2 backdrop-blur-sm mt-6 bg-blue-500/20 w-full text-center shadow shadow-yellow-500/30">
              <p className="text-sm text-white">"Great things happen when people come together."</p>
            </div>
          </div>

          {/* login form */}
          <div className="p-8 sm:p-12 bg-white">
            <div className="mx-auto max-w-md">
              <div className="mb-8">
                <p className="mb-2 text-sm font-bold uppercase tracking-[3px] text-indigo-600">Welcome Back</p>
                <h1 className="text-3xl font-bold text-black">
                  Sign In to Meetup
                </h1>
                <p className="mt-2 text-gray-500">Login to discover and manage your local events.</p>
              </div>
              <form onSubmit={(e)=>{
                e.preventDefault();
                void handleLogin();
              }} className="space-y-5">
                <div>
                  <label htmlFor="email" className="mb-2 text-sm font-medium text-gray-600 block">Email Address</label>
                  <input id="email" type="email" value={email} onChange={(e)=> setEmail(e.target.value)} placeholder="Enter your email" autoComplete="email" required className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-800 outline-none bg-blue-600/20"/>
                </div>
                <div>
                  <label htmlFor="password" className="mb-2 text-sm font-medium text-gray-600 block">Password</label>
                  <input id="password" type="password" value={password} onChange={(e)=> setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" required className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-800 outline-none bg-blue-600/20"/>
                </div>

                {/* error */}
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
                )}

                {/* login button */}
                <button type="submit" disabled={loading} className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-800 transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Signing in..." : "Sign In"}</button>
              </form>

              <div className="mt-8 text-center">
                <button type="button" onClick={()=>router.push("/")} className="text-sm font-medium text-indigo-600 cursor-pointer hover:text-indigo-800">Back to home</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}