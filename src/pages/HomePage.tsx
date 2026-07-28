import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-4 text-center">
      <div className="animate-soft-bounce text-7xl">🔔</div>
      <h1 className="mt-4 text-4xl font-extrabold text-amber-600 sm:text-5xl">
        IT Golden Bell
      </h1>
      <p className="mt-3 text-lg font-semibold text-slate-600">
        The final quiz game of our IT class!
        <br />
        Python · AI · Fun · Memories
      </p>

      <div className="mt-10 grid w-full gap-4 sm:grid-cols-2">
        <Link
          to="/join"
          className="card border-4 border-amber-300 transition hover:scale-[1.02] hover:border-amber-400"
        >
          <div className="text-5xl">🎓</div>
          <div className="mt-2 text-2xl font-extrabold">I am a Student</div>
          <div className="mt-1 font-semibold text-slate-500">Choose your name and join the game</div>
        </Link>
        <Link
          to="/host"
          className="card border-4 border-slate-200 transition hover:scale-[1.02] hover:border-slate-300"
        >
          <div className="text-5xl">🧑‍🏫</div>
          <div className="mt-2 text-2xl font-extrabold">I am the Teacher</div>
          <div className="mt-1 font-semibold text-slate-500">Open the host control screen</div>
        </Link>
      </div>

      <p className="mt-10 text-sm font-semibold text-slate-400">
        WFK IT CLASS · Ctrl+Sisters · Graduation Ceremony
      </p>
    </main>
  );
}
