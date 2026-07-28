// ============================================================
// Student identity on this device.
// - stored in localStorage, so a refresh or a short internet drop
//   brings the student back with the same name, score and answers
// - a random connection token blocks the same name being used on
//   two devices at once (the host can force-release a name)
// - a heartbeat keeps last_seen_at fresh for online/offline display
// ============================================================

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../services/supabase';

const STORAGE_KEY = 'golden-bell-student';
const HEARTBEAT_MS = 20_000;
const TAKEN_WINDOW_MS = 45_000;

export interface StoredStudent {
  studentId: number;
  token: string;
}

function readStored(): StoredStudent | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredStudent;
    if (typeof parsed.studentId === 'number' && typeof parsed.token === 'string') return parsed;
    return null;
  } catch {
    return null;
  }
}

export function useStudentSession() {
  const [me, setMe] = useState<StoredStudent | null>(() => readStored());
  const [kicked, setKicked] = useState(false);

  /** Join (or re-join) as a student. Throws Error('name-taken') if in use elsewhere. */
  const join = useCallback(async (studentId: number): Promise<void> => {
    const stored = readStored();
    const token =
      stored && stored.studentId === studentId ? stored.token : crypto.randomUUID();

    const { data: row, error } = await supabase
      .from('students')
      .select('id, is_connected, connection_token, last_seen_at')
      .eq('id', studentId)
      .single();
    if (error) throw error;

    const takenByOther =
      row &&
      row.is_connected &&
      row.connection_token &&
      row.connection_token !== token &&
      row.last_seen_at &&
      Date.now() - new Date(row.last_seen_at as string).getTime() < TAKEN_WINDOW_MS;

    if (takenByOther) {
      throw new Error('name-taken');
    }

    const { error: updateError } = await supabase
      .from('students')
      .update({
        is_connected: true,
        connection_token: token,
        last_seen_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', studentId);
    if (updateError) throw updateError;

    const next = { studentId, token };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setMe(next);
    setKicked(false);
  }, []);

  const leave = useCallback(async (): Promise<void> => {
    const stored = readStored();
    if (stored) {
      await supabase
        .from('students')
        .update({ is_connected: false, updated_at: new Date().toISOString() })
        .eq('id', stored.studentId)
        .eq('connection_token', stored.token);
    }
    localStorage.removeItem(STORAGE_KEY);
    setMe(null);
  }, []);

  // Heartbeat: mark me online every 20s. If my token was cleared by
  // the host (force disconnect), I learn about it here and get kicked.
  useEffect(() => {
    if (!me) return;
    let cancelled = false;

    const beat = async () => {
      const { data, error } = await supabase
        .from('students')
        .update({
          is_connected: true,
          last_seen_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', me.studentId)
        .eq('connection_token', me.token)
        .select('id');
      if (cancelled) return;
      if (!error && data && data.length === 0) {
        // Our token no longer matches: the host released this name.
        localStorage.removeItem(STORAGE_KEY);
        setMe(null);
        setKicked(true);
      }
    };

    void beat();
    const timer = setInterval(() => void beat(), HEARTBEAT_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [me]);

  return { me, kicked, join, leave };
}
