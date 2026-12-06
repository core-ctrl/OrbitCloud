"use client";

import { create } from "zustand";
import {
  AuthStatusResponse,
  AuthSessionResponse,
  AuthUser,
  orbitApi,
  setInMemoryCsrfToken,
} from "@/lib/orbit-api";

export type SessionPhase =
  | "LOADING"
  | "AUTHENTICATED"
  | "UNAUTHENTICATED"
  | "ERROR";

interface AuthState {
  phase: SessionPhase;
  user: AuthUser | null;
  expiresAt: string | null;
  authStatus: AuthStatusResponse | null;
  error: string | null;
  setSession: (session: AuthSessionResponse) => void;
  setAuthStatus: (status: AuthStatusResponse) => void;
  clearSession: () => void;
  bootstrap: (signal?: AbortSignal) => Promise<void>;
}

// Strict memory-only session store: no localStorage/sessionStorage persistence.
// Auth truth comes from the HttpOnly orbit_session cookie via /api/v1/auth/me.
export const useAuthStore = create<AuthState>((set) => ({
  phase: "LOADING",
  user: null,
  expiresAt: null,
  authStatus: null,
  error: null,

  setSession: (session) => {
    setInMemoryCsrfToken(session.csrfToken || null);
    set({
      phase: "AUTHENTICATED",
      user: session.user,
      expiresAt: session.expiresAt,
      error: null,
    });
  },

  setAuthStatus: (authStatus) => set({ authStatus }),

  clearSession: () => {
    setInMemoryCsrfToken(null);
    set({
      phase: "UNAUTHENTICATED",
      user: null,
      expiresAt: null,
      error: null,
    });
  },

  bootstrap: async (signal?: AbortSignal) => {
    set({ phase: "LOADING", error: null });
    try {
      const statusRes = await orbitApi.auth.status(signal);
      set({ authStatus: statusRes });

      if (statusRes.needsSetup) {
        setInMemoryCsrfToken(null);
        set({
          phase: "UNAUTHENTICATED",
          user: null,
          expiresAt: null,
          error: null,
        });
        return;
      }

      try {
        const meRes = await orbitApi.auth.me(signal, true);
        setInMemoryCsrfToken(meRes.csrfToken || null);
        set({
          phase: "AUTHENTICATED",
          user: meRes.user,
          expiresAt: meRes.expiresAt,
          error: null,
        });
      } catch (meErr: unknown) {
        const statusCode =
          typeof meErr === "object" && meErr !== null && "status" in meErr
            ? (meErr as { status: number }).status
            : 0;
        if (statusCode === 401) {
          setInMemoryCsrfToken(null);
          set({
            phase: "UNAUTHENTICATED",
            user: null,
            expiresAt: null,
            error: null,
          });
        } else {
          const message =
            meErr instanceof Error ? meErr.message : "Failed to verify session.";
          set({ phase: "ERROR", error: message });
        }
      }
    } catch (err: unknown) {
      if (signal?.aborted) return;
      const message =
        err instanceof Error ? err.message : "Failed to reach Orbit API.";
      set({ phase: "ERROR", error: message });
    }
  },
}));
