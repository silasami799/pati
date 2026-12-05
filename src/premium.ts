import { useCallback, useEffect, useState } from 'react';
import { useAuth } from './AuthProvider';
import { supabase } from './supabase';

// Ücretsiz kullanıcının ekleyebileceği en fazla dost sayısı
export const FREE_PET_LIMIT = 2;

// Günlük AI hakları sunucuda tutulur (supabase/functions/dostigo-ai/index.ts).
// Buradaki sayılar sadece ekranlarda gösterim içindir; sunucudaki değerlerle aynı olmalı.
export const FREE_AI_PER_DAY = 3;
export const PREMIUM_AI_PER_DAY = 30;

type PlanState = { premium: boolean; until: string | null; loading: boolean };

export function usePlan() {
  const { user } = useAuth();
  const [state, setState] = useState<PlanState>({ premium: false, until: null, loading: true });
  const userId = user ? user.id : null;

  const refresh = useCallback(async () => {
    if (!userId) {
      setState({ premium: false, until: null, loading: false });
      return;
    }
    try {
      const { data } = await supabase
        .from('user_plans')
        .select('plan,premium_until')
        .eq('user_id', userId)
        .maybeSingle();
      const until = data ? (data.premium_until as string | null) : null;
      const active =
        !!data && data.plan === 'premium' && (!until || new Date(until).getTime() > Date.now());
      setState({ premium: active, until: active ? until : null, loading: false });
    } catch (e) {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { premium: state.premium, until: state.until, loading: state.loading, refresh };
}
