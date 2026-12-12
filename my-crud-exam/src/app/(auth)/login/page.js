'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Clapperboard, LogIn } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { loginSchema } from '@/features/auth/authSchemas';
import { login } from '@/features/auth/authApi';
import useAuthStore from '@/features/auth/authStore';
import useAuth from '@/hooks/useAuth';
import { queryClient } from '@/lib/queryClient';
import { getErrorMessage } from '@/lib/axios';
import { toast } from '@/features/toast/toastStore';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const { isAuthenticated, isAdmin, hydrated } = useAuth();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (hydrated && isAuthenticated) {
      router.replace(isAdmin ? '/admin' : '/');
    }
  }, [hydrated, isAuthenticated, isAdmin, router]);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const data = await login(values);
      setAuth(data);
      queryClient.clear();
      toast.success(`Добро пожаловать, ${data.user.name}!`);
      router.push(data.user.role === 'ADMIN' ? '/admin' : '/');
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__logo">
          <span className="navbar__logo-icon">
            <Clapperboard size={20} />
          </span>
          <span className="navbar__logo-text">CINEMA</span>
        </div>
        <h1 className="auth-card__title">Вход в аккаунт</h1>
        <p className="auth-card__subtitle">Введите email и пароль, чтобы продолжить</p>



        {serverError && <p className="form-error">{serverError}</p>}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Пароль"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />
          <Button type="submit" variant="primary" loading={isSubmitting} className="btn--block btn--lg">
            <LogIn size={18} /> Войти
          </Button>
        </form>

        <p className="auth-card__footer">
          Нет аккаунта? <Link href="/register">Зарегистрироваться</Link>
        </p>
      </div>
    </div>
  );
}
