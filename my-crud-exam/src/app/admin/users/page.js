'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import UserTable from '@/components/admin/UserTable';
import SearchMovies from '@/components/client/SearchMovies';
import Loader from '@/components/ui/Loader';
import { fetchAdminUsers, toggleUserBlock } from '@/features/admin/adminApi';
import useDebounce from '@/hooks/useDebounce';
import useAuth from '@/hooks/useAuth';
import { getErrorMessage } from '@/lib/axios';
import { toast } from '@/features/toast/toastStore';

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const debouncedSearch = useDebounce(search, 300);

  const params = { search: debouncedSearch || undefined };

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users', params],
    queryFn: () => fetchAdminUsers(params),
  });

  const blockMutation = useMutation({
    mutationFn: ({ id, blocked }) => toggleUserBlock(id, blocked),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['statistics'] });
      toast.success('Статус пользователя обновлён');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => setUpdatingId(null),
  });

  const handleToggle = (user) => {
    if (user.id === currentUser?.id) {
      toast.error('Нельзя заблокировать собственный аккаунт');
      return;
    }
    setUpdatingId(user.id);
    blockMutation.mutate({ id: user.id, blocked: !user.blocked });
  };

  return (
    <>
      <div className="admin-toolbar">
        <h2 className="admin-toolbar__title">Пользователи ({users.length})</h2>
      </div>

      <div className="table-toolbar">
        <SearchMovies
          value={search}
          onChange={setSearch}
          placeholder="Поиск по имени или email…"
        />
      </div>

      {isLoading ? (
        <Loader text="Загружаем пользователей…" />
      ) : (
        <UserTable
          users={users}
          onToggleBlock={handleToggle}
          updatingId={updatingId}
        />
      )}
    </>
  );
}
