import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { HOST_PASSWORD } from '../services/supabase';

export const HOST_AUTH_KEY = 'golden-bell-host-ok';

export function HostLoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  // Allow /host?pw=... so the teacher can bookmark a direct link.
  useEffect(() => {
    const pw = searchParams.get('pw');
    if (pw && pw === HOST_PASSWORD) {
      sessionStorage.setItem(HOST_AUTH_KEY, '1');
      navigate('/host/game', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = () => {
    if (password === HOST_PASSWORD) {
      sessionStorage.setItem(HOST_AUTH_KEY, '1');
      navigate('/host/game');
    } else {
      setError(true);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <Link to="/" className="text-sm font-bold text-slate-400 hover:text-slate-600">
        ← Back
      </Link>
      <div className="card mt-3">
        <div className="text-4xl">🧑‍🏫</div>
        <h1 className="mt-2 text-2xl font-extrabold">Teacher Login</h1>
        <p className="mt-1 text-sm font-semibold text-slate-500">
          Enter the host password to open the control screen.
        </p>
        <input
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit();
          }}
          placeholder="Host password"
          className="mt-4 w-full rounded-2xl border-2 border-slate-300 px-4 py-3 text-lg font-semibold focus:border-amber-400 focus:outline-none"
        />
        {error ? (
          <p className="mt-2 font-bold text-rose-600">Wrong password. Try again.</p>
        ) : null}
        <button className="btn-primary mt-4 w-full" onClick={submit}>
          Open Host Screen
        </button>
      </div>
    </main>
  );
}
