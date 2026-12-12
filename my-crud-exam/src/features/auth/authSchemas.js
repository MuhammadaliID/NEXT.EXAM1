import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Введите email').email('Некорректный email'),
  password: z.string().min(1, 'Введите пароль'),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Имя должно содержать минимум 2 символа').max(60, 'Слишком длинное имя'),
    email: z.string().min(1, 'Введите email').email('Некорректный email'),
    password: z.string().min(6, 'Пароль должен содержать минимум 6 символов').max(72),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Пароли не совпадают',
  });

export const profileSchema = z.object({
  name: z.string().min(2, 'Имя должно содержать минимум 2 символа').max(60, 'Слишком длинное имя'),
  email: z.string().min(1, 'Введите email').email('Некорректный email'),
  phone: z.string().max(30, 'Слишком длинный номер').optional().or(z.literal('')),
});
