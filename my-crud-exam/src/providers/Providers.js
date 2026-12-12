'use client';

import { QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import useAuthStore from '@/features/auth/authStore';
import { fetchMe } from '@/features/auth/authApi';
import { queryClient } from '@/lib/queryClient';
import Toasts from '@/components/ui/Toasts';

function AuthBootstrap() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const setUser = useAuthStore((state) => state.setUser);
  const logout = useAuthStore((state) => state.logout);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!accessToken) return undefined;
    let cancelled = false;

    fetchMe()
      .then((user) => {
        if (!cancelled) {
          setUser(user);
          queryClient.invalidateQueries({ queryKey: ['auth'] });
        }
      })
      .catch(() => {
        if (!cancelled) logout();
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken, setUser, logout, queryClient]);

  return null;
}

export default function Providers({ children }) {
  useEffect(() => {
    const rehydrated = useAuthStore.persist.rehydrate();
    Promise.resolve(rehydrated).then(() => {
      useAuthStore.getState().setHydrated();
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthBootstrap />
      {children}
      <Toasts />
    </QueryClientProvider>
  );
}
