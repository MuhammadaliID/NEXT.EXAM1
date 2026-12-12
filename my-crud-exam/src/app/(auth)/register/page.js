'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Clapperboard, UserPlus } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { registerSchema } from '@/features/auth/authSchemas';
import { register as registerRequest } from '@/features/auth/authApi';
import useAuthStore from '@/features/auth/authStore';
import useAuth from '@/hooks/useAuth';
import { queryClient } from '@/lib/queryClient';
import { getErrorMessage } from '@/lib/axios';
import { toast } from '@/features/toast/toastStore';

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const { isAuthenticated, hydrated } = useAuth();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (hydrated && isAuthenticated) router.replace('/');
  }, [hydrated, isAuthenticated, router]);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const data = await registerRequest({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      setAuth(data);
      queryClient.clear();
      toast.success('Аккаунт создан. Добро пожаловать!');
      router.push('/');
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
        <h1 className="auth-card__title">Регистрация</h1>
        <p className="auth-card__subtitle">Создайте аккаунт, чтобы бронировать билеты</p>

        {serverError && <p className="form-error">{serverError}</p>}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Input
            label="Имя"
            placeholder="Иван Иванов"
            error={errors.name?.message}
            {...register('name')}
          />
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
            placeholder="Минимум 6 символов"
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="Повторите пароль"
            type="password"
            placeholder="••••••••"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <Button type="submit" variant="primary" loading={isSubmitting} className="btn--block btn--lg">
            <UserPlus size={18} /> Создать аккаунт
          </Button>
        </form>

        <p className="auth-card__footer">
          Уже есть аккаунт? <Link href="/login">Войти</Link>
        </p>
      </div>
    </div>
  );
}
