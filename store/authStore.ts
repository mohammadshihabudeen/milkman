'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getUserByUsername } from '@/lib/firestore';
import type { AuthUser } from '@/lib/types';

// Simple SHA-256 hash using Web Crypto API
async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: false,

      login: async (username: string, password: string) => {
        set({ isLoading: true });
        try {
          const userDoc = await getUserByUsername(username.trim().toLowerCase());
          if (!userDoc) {
            set({ isLoading: false });
            return { success: false, error: 'invalidCredentials' };
          }
          if (!userDoc.active) {
            set({ isLoading: false });
            return { success: false, error: 'invalidCredentials' };
          }
          const hash = await sha256(password);
          if (hash !== userDoc.passwordHash) {
            set({ isLoading: false });
            return { success: false, error: 'invalidCredentials' };
          }
          const authUser: AuthUser = {
            tenantId: userDoc.tenantId,
            username: userDoc.username,
            name: userDoc.name,
          };
          set({ user: authUser, isLoading: false });
          return { success: true };
        } catch {
          set({ isLoading: false });
          return { success: false, error: 'loginError' };
        }
      },

      logout: () => {
        set({ user: null });
      },
    }),
    {
      name: 'milkman-auth',
      partialize: (state) => ({ user: state.user }),
    }
  )
);
