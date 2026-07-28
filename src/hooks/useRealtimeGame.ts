// ============================================================
// The one realtime hook every screen uses.
// It loads the session, students, question usage and answers,
// then keeps them in sync with:
//  - Supabase Realtime (postgres_changes)  -> instant updates
//  - a slow polling fallback               -> survives dropped sockets
// ============================================================

import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../services/supabase';
import { ROOM_CODE } from '../types/game';
import type { AnswerRow, GameQuestionRow, GameSession, StudentRow } from '../types/game';

const POLL_INTERVAL_MS = 7000;

export interface RealtimeGameState {
  session: GameSession | null;
  students: StudentRow[];
  usage: GameQuestionRow[];
  answers: AnswerRow[];
  loading: boolean;
  realtimeConnected: boolean;
  refetchAll: () => Promise<void>;
}

export function useRealtimeGame(): RealtimeGameState {
  const [session, setSession] = useState<GameSession | null>(null);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [usage, setUsage] = useState<GameQuestionRow[]>([]);
  const [answers, setAnswers] = useState<AnswerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const mounted = useRef(true);

  const fetchSession = useCallback(async () => {
    const { data } = await supabase
      .from('game_sessions')
      .select('*')
      .eq('room_code', ROOM_CODE)
      .maybeSingle();
    if (mounted.current && data) setSession(data as GameSession);
  }, []);

  const fetchStudents = useCallback(async () => {
    const { data } = await supabase.from('students').select('*').order('id');
    if (mounted.current && data) setStudents(data as StudentRow[]);
  }, []);

  const fetchUsage = useCallback(async () => {
    const { data } = await supabase.from('game_questions').select('*');
    if (mounted.current && data) setUsage(data as GameQuestionRow[]);
  }, []);

  const fetchAnswers = useCallback(async () => {
    const { data } = await supabase.from('answers').select('*');
    if (mounted.current && data) setAnswers(data as AnswerRow[]);
  }, []);

  const refetchAll = useCallback(async () => {
    await Promise.all([fetchSession(), fetchStudents(), fetchUsage(), fetchAnswers()]);
  }, [fetchSession, fetchStudents, fetchUsage, fetchAnswers]);

  useEffect(() => {
    mounted.current = true;
    refetchAll().finally(() => {
      if (mounted.current) setLoading(false);
    });

    const channel = supabase
      .channel('golden-bell-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_sessions' }, () => {
        void fetchSession();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'students' }, () => {
        void fetchStudents();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_questions' }, () => {
        void fetchUsage();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'answers' }, () => {
        void fetchAnswers();
      })
      .subscribe((status: string) => {
        if (mounted.current) setRealtimeConnected(status === 'SUBSCRIBED');
      });

    const poll = setInterval(() => {
      void refetchAll();
    }, POLL_INTERVAL_MS);

    return () => {
      mounted.current = false;
      clearInterval(poll);
      void supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { session, students, usage, answers, loading, realtimeConnected, refetchAll };
}
