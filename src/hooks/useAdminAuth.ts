import { useCallback, useEffect, useRef, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { isSupabaseConfigured } from '../lib/config';

export type AdminAuthState =
  | { status: 'loading' }
  | { status: 'unconfigured' }
  | { status: 'unauthenticated' }
  | { status: 'unauthorized'; user: User }
  | { status: 'admin'; user: User; session: Session };

export function useAdminAuth() {
  const [state, setState] = useState<AdminAuthState>(
    isSupabaseConfigured ? { status: 'loading' } : { status: 'unconfigured' }
  );
  const inFlight = useRef(false);

  const verify = useCallback(async (session: Session | null) => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      if (!session) {
        setState({ status: 'unauthenticated' });
        return;
      }

      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user ?? session.user;
      if (!user) {
        setState({ status: 'unauthenticated' });
        return;
      }

      const { data, error } = await supabase
        .from('admin_users')
        .select('id, user_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        setState((prev) => {
          if (prev.status === 'admin') return prev;
          return { status: 'unauthorized', user };
        });
        return;
      }

      if (data) {
        setState({ status: 'admin', user, session });
      } else {
        setState({ status: 'unauthorized', user });
      }
    } finally {
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let mounted = true;

    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      await verify(data.session ?? null);
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_OUT') {
        setState({ status: 'unauthenticated' });
        return;
      }
      verify(session ?? null);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [verify]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!isSupabaseConfigured) {
        throw new Error(
          'Supabase isn\'t connected. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable admin sign in.'
        );
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (data.session) {
        await verify(data.session);
      }
    },
    [verify]
  );

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setState({ status: isSupabaseConfigured ? 'unauthenticated' : 'unconfigured' });
  }, []);

  return { state, signIn, signOut };
}
