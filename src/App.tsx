import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { JoinPage } from './pages/JoinPage';
import { StudentGamePage } from './pages/StudentGamePage';
import { HostLoginPage } from './pages/HostLoginPage';
import { HostGamePage } from './pages/HostGamePage';
import { ResultsPage } from './pages/ResultsPage';
import { isSupabaseConfigured } from './services/supabase';

export default function App() {
  return (
    <BrowserRouter>
      {!isSupabaseConfigured ? (
        <div className="bg-rose-600 px-4 py-2 text-center text-sm font-bold text-white">
          ⚠ Supabase is not configured. Copy .env.example to .env and fill in
          VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart.
        </div>
      ) : null}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/join" element={<JoinPage />} />
        <Route path="/game" element={<StudentGamePage />} />
        <Route path="/host" element={<HostLoginPage />} />
        <Route path="/host/game" element={<HostGamePage />} />
        <Route path="/results" element={<ResultsPage />} />
      </Routes>
    </BrowserRouter>
  );
}
