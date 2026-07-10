"use client";

import { create } from "zustand";
import type { AuthUser } from "@/lib/auth/client";
import { restoreSession } from "@/lib/auth/client";

interface AuthState {
  user: AuthUser | null;
  hydrated: boolean;
  setUser: (user: AuthUser | null) => void;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  hydrated: false,
  setUser: (user) => set({ user }),
  hydrate: async () => {
    const user = await restoreSession();
    set({ user, hydrated: true });
  },
}));
