import { create } from 'zustand';
import type { UserSummary } from '../types/domain';

interface AuthState {
  accessToken?: string;
  refreshToken?: string;
  user?: UserSummary;
  setAuth: (accessToken: string, refreshToken: string, user: UserSummary) => void;
  clearAuth: () => void;
}

const saved = JSON.parse(localStorage.getItem('crm-auth') || '{}');

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: saved.accessToken,
  refreshToken: saved.refreshToken,
  user: saved.user,
  setAuth: (accessToken, refreshToken, user) => {
    localStorage.setItem('crm-auth', JSON.stringify({ accessToken, refreshToken, user }));
    set({ accessToken, refreshToken, user });
  },
  clearAuth: () => {
    localStorage.removeItem('crm-auth');
    set({ accessToken: undefined, refreshToken: undefined, user: undefined });
  }
}));
