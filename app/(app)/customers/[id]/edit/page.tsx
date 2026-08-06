'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/lib/i18n/useTranslation';
import { getCustomerById, updateCustomer } from '@/lib/firestore';

const schema = z.object({
  name: z.string().min(1),
  houseNumber: z.string().min(1),
  phone: z.string().optional(),
  milkRate: z.coerce.number().min(0),
  morningQty: z.coerce.number().min(0),
  eveningQty: z.coerce.number().min(0),
  openingBalance: z.coerce.number().default(0),
  active: z.boolean(),
});
type FormData = z.infer<typeof schema>;

interface Props {
  params: Promise<{ id: string }>;
}

export default function EditCustomerPage({ params }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [customerId, setCustomerId] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useForm<FormData>({ resolver: zodResolver(schema) as any });
  const active = watch('active');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { id } = await params;
      if (cancelled) return;
      setCustomerId(id);
      const c = await getCustomerById(id);
      if (cancelled) return;
      if (c) reset(c);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [params, reset]);

  const onSubmit = async (data: FormData) => {
    if (!user) return;
    setSaving(true);
    try {
      await updateCustomer(customerId, data);
      router.back();
    } catch (e) {
      console.error(e);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-100 px-4 pt-12 pb-4 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            id="back-btn"
            onClick={() => router.back()}
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-slate-100 tap-scale"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold text-slate-900">
            {t('edit')} {t('customers')}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="px-4 py-5 flex flex-col gap-4">
        <Field label={t('customerName')} error={errors.name?.message} required>
          <input id="field-name" className={ic(!!errors.name)} {...register('name')} />
        </Field>
        <Field label={t('houseNumber')} error={errors.houseNumber?.message} required>
          <input id="field-house" className={ic(!!errors.houseNumber)} {...register('houseNumber')} />
        </Field>
        <Field label={t('phone')}>
          <input id="field-phone" type="tel" className={ic(false)} {...register('phone')} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('milkRate')} required>
            <input id="field-rate" type="number" step="0.5" className={ic(false)} {...register('milkRate')} />
          </Field>
          <Field label={t('openingBalance')}>
            <input id="field-opening" type="number" step="0.01" className={ic(false)} {...register('openingBalance')} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('morningQty')}>
            <input id="field-morning" type="number" step="0.5" className={ic(false)} {...register('morningQty')} />
          </Field>
          <Field label={t('eveningQty')}>
            <input id="field-evening" type="number" step="0.5" className={ic(false)} {...register('eveningQty')} />
          </Field>
        </div>

        {/* Active toggle */}
        <div className="flex items-center justify-between card px-4 py-4">
          <span className="text-base font-semibold text-slate-700">{t('active')}</span>
          <button
            type="button"
            id="toggle-active"
            onClick={() => setValue('active', !active)}
            className={`w-14 h-8 rounded-full transition-colors relative flex items-center px-1 ${
              active ? 'bg-blue-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`w-6 h-6 bg-white rounded-full shadow transition-transform ${
                active ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <button
          id="save-btn"
          type="submit"
          disabled={saving}
          className="w-full h-14 bg-blue-600 text-white font-bold text-base rounded-2xl flex items-center justify-center gap-2 tap-scale disabled:opacity-60 mt-2"
        >
          {saving && <Loader2 size={18} className="animate-spin" />}
          {t('save')}
        </button>
      </form>
    </div>
  );
}

const ic = (err: boolean) =>
  `w-full h-12 px-4 rounded-xl border-2 bg-slate-50 text-base outline-none focus:border-blue-500 focus:bg-white transition-colors ${
    err ? 'border-red-400' : 'border-slate-200'
  }`;

function Field({
  label,
  children,
  error,
  required,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-semibold text-slate-600">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
