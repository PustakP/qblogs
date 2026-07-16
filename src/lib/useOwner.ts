"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getBrowserSupabase } from "./supabase/client";
import { OWNER_ID } from "./supabase/env";

export interface OwnerState {
  loading: boolean;
  session: Session | null;
  /** True only when logged in AND the user id matches NEXT_PUBLIC_OWNER_ID.
   *  UX gating only — RLS in schema.sql is the real enforcement. */
  isOwner: boolean;
}

/** Client hook: current auth session + owner check. */
export function useOwner(): OwnerState {
  const [state, setState] = useState<OwnerState>({
    loading: true,
    session: null,
    isOwner: false,
  });

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setState({ loading: false, session: null, isOwner: false });
      return;
    }
    const apply = (session: Session | null) => {
      const isOwner = !!OWNER_ID && session?.user?.id === OWNER_ID;
      setState({ loading: false, session, isOwner });
    };
    supabase.auth.getSession().then(({ data }) => apply(data.session));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => apply(session));
    return () => subscription.unsubscribe();
  }, []);

  return state;
}
