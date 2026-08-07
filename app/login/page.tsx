'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Milk, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/lib/i18n/useTranslation';

const schema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { login, isLoading } = useAuthStore();
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setError('');
    const result = await login(data.username, data.password);
    if (result.success) {
      router.replace('/home');
    } else {
      setError(result.error === 'loginError' ? t('loginError') : t('invalidCredentials'));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 flex flex-col items-center justify-center px-6">
      {/* Logo */}
      <div className="mb-10 flex flex-col items-center gap-4">
        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-xl">
          <Milk size={44} className="text-blue-600" strokeWidth={1.5} />
        </div>
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white tracking-tight">பால்கணக்கு</h1>
          <p className="text-blue-200 text-sm mt-1">Milkman</p>
        </div>
      </div>

      {/* Card */}
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-7">
        <h2 className="text-xl font-bold text-slate-800 mb-6">{t('login')}</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          {/* Username */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-600" htmlFor="username">
              {t('username')}
            </label>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              className={`w-full h-14 px-4 rounded-xl border-2 text-base bg-slate-50 outline-none transition-colors focus:border-blue-500 focus:bg-white ${errors.username ? 'border-red-400' : 'border-slate-200'}`}
              placeholder={t('username')}
              {...register('username')}
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-600" htmlFor="password">
              {t('password')}
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPwd ? 'text' : 'password'}
                autoComplete="current-password"
                className={`w-full h-14 px-4 pr-12 rounded-xl border-2 text-base bg-slate-50 outline-none transition-colors focus:border-blue-500 focus:bg-white ${errors.password ? 'border-red-400' : 'border-slate-200'}`}
                placeholder={t('password')}
                {...register('password')}
              />
              <button
                type="button"
                id="toggle-password"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
              >
                {showPwd ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            id="login-submit"
            type="submit"
            disabled={isLoading}
            className="w-full h-14 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-base font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-60 tap-scale"
          >
            {isLoading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : null}
            {t('loginButton')}
          </button>
        </form>
      </div>

      <div className="flex flex-col items-center gap-2 mt-8">
        <p className="text-blue-300 text-xs">For Queries: 9677867497</p>
        <p className="text-blue-300 text-xs">v1.0.0</p>
      </div>
    </div>
  );
}
