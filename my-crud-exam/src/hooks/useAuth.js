'use client';

import useAuthStore from '@/features/auth/authStore';

export default function useAuth() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const hydrated = useAuthStore((state) => state.hydrated);
  const logout = useAuthStore((state) => state.logout);

  return {
    isAuthenticated: Boolean(accessToken),
    isAdmin: user?.role === 'ADMIN',
    user,
    hydrated,
    logout,
  };
}
