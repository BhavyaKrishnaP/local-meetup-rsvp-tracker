import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <nav className="border-b border-blue-700/40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 flex-wrap gap-6">
          <Link href="/"
            className="text-2xl font-bold text-transparent bg-clip-text bg-linear-to-r from-white to-blue-600 cursor-pointer">
            MeetUp
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/events"
              className="rounded-xl px-4 py-2 text-sm font-medium bg-blue-500/30 text-white">
              Browse Events
            </Link>
            <Link href="/login"
              className="rounded-xl px-4 py-2 text-sm font-medium bg-blue-700 text-white">
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden">
        <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl"></div>
        <div className="relative mx-auto max-w-7xl px-6 py-24 sm:py-32">
          <div className="max-w-3xl">
            <div className="mb-6 rounded-full border border-indigo-400 bg-indigo-500/10 px-4 py-2 text-indigo-300 text-sm inline-flex">
            Local events. Real connections.
            </div>
            <h1 className="text-5xl mt-12 font-bold leading-tight tracking-tight sm:text-7xl text-transparent bg-clip-text bg-linear-to-r from-indigo-100 to-blue-600" id="heroTitle">Find Your People. Meet Locally.</h1>
            <p className="mt-7 max-w-2xl text-lg leading-7 text-gray-500">Discover local meetups, create your own events, and let people know whether you're going, maybe, or unable to attend.</p>

            <div className="mt-10 flex gap-4">
              <Link href="/events"
              className="rounded-xl px-4 py-2 text-sm font-medium bg-blue-500/30 text-white">
              Explore Meetups
            </Link>
            <Link href="/login"
              className="rounded-xl px-4 py-2 text-sm font-medium bg-blue-700 text-white">
              Sign In
            </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
