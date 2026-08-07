'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Globe, Milk, ShoppingCart, Store } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useTranslation } from '@/lib/i18n/useTranslation';
import type { Language } from '@/lib/types';

export default function SettingsPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { language, defaultSellingRate, defaultBuyingRate, setLanguage, setDefaultSellingRate, setDefaultBuyingRate } = useSettingsStore();
  const [sellingRate, setSellingRate] = useState(defaultSellingRate.toString());
  const [buyingRate, setBuyingRate] = useState(defaultBuyingRate.toString());
  const [savedSelling, setSavedSelling] = useState(false);
  const [savedBuying, setSavedBuying] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleSaveSellingRate = () => {
    const r = parseFloat(sellingRate);
    if (!isNaN(r) && r > 0) {
      setDefaultSellingRate(r);
      setSavedSelling(true);
      setTimeout(() => setSavedSelling(false), 2000);
    }
  };

  const handleSaveBuyingRate = () => {
    const r = parseFloat(buyingRate);
    if (!isNaN(r) && r > 0) {
      setDefaultBuyingRate(r);
      setSavedBuying(true);
      setTimeout(() => setSavedBuying(false), 2000);
    }
  };

  const handleLanguage = (lang: Language) => {
    setLanguage(lang);
  };

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-100 px-4 pt-12 pb-4">
        <h1 className="text-xl font-bold text-slate-900">{t('settings')}</h1>
      </div>

      <div className="px-4 py-5 flex flex-col gap-4">
        {/* User info */}
        <div className="card p-4 flex items-center gap-4">
          <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center">
            <Milk size={28} className="text-blue-600" strokeWidth={1.5} />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-lg">{user?.name}</p>
            <p className="text-sm text-slate-400">@{user?.username}</p>
          </div>
        </div>

        {/* Language */}
        <div className="card p-4">
          <div className="flex items-center gap-3 mb-4">
            <Globe size={20} className="text-blue-600" />
            <p className="font-bold text-slate-800 text-base">{t('language')}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              id="lang-ta"
              onClick={() => handleLanguage('ta')}
              className={`h-14 rounded-2xl font-bold text-base tap-scale transition-colors ${
                language === 'ta' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-600'
              }`}
            >
              தமிழ் {language === 'ta' && '✓'}
            </button>
            <button
              id="lang-en"
              onClick={() => handleLanguage('en')}
              className={`h-14 rounded-2xl font-bold text-base tap-scale transition-colors ${
                language === 'en' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-600'
              }`}
            >
              English {language === 'en' && '✓'}
            </button>
          </div>
        </div>

        {/* Default Selling Rate */}
        <div className="card p-4">
          <div className="flex items-center gap-3 mb-1">
            <Store size={20} className="text-green-600" />
            <p className="font-bold text-slate-800 text-base">{t('defaultSellingRate')}</p>
          </div>
          <p className="text-xs text-slate-400 mb-3 ml-8">{t('sellingRateHint')}</p>
          <div className="flex gap-3">
            <input
              id="default-selling-rate"
              type="number"
              step="0.5"
              min="0"
              value={sellingRate}
              onChange={(e) => setSellingRate(e.target.value)}
              className="flex-1 h-12 px-4 rounded-xl border-2 border-slate-200 bg-slate-50 text-lg font-bold outline-none focus:border-green-500 focus:bg-white transition-colors"
            />
            <button
              id="save-selling-rate"
              onClick={handleSaveSellingRate}
              className={`px-6 h-12 rounded-xl font-bold tap-scale transition-colors ${
                savedSelling ? 'bg-green-500 text-white' : 'bg-green-600 text-white'
              }`}
            >
              {savedSelling ? '✓' : t('save')}
            </button>
          </div>
        </div>

        {/* Default Buying Rate */}
        <div className="card p-4">
          <div className="flex items-center gap-3 mb-1">
            <ShoppingCart size={20} className="text-orange-600" />
            <p className="font-bold text-slate-800 text-base">{t('defaultBuyingRate')}</p>
          </div>
          <p className="text-xs text-slate-400 mb-3 ml-8">{t('buyingRateHint')}</p>
          <div className="flex gap-3">
            <input
              id="default-buying-rate"
              type="number"
              step="0.5"
              min="0"
              value={buyingRate}
              onChange={(e) => setBuyingRate(e.target.value)}
              className="flex-1 h-12 px-4 rounded-xl border-2 border-slate-200 bg-slate-50 text-lg font-bold outline-none focus:border-orange-500 focus:bg-white transition-colors"
            />
            <button
              id="save-buying-rate"
              onClick={handleSaveBuyingRate}
              className={`px-6 h-12 rounded-xl font-bold tap-scale transition-colors ${
                savedBuying ? 'bg-green-500 text-white' : 'bg-orange-600 text-white'
              }`}
            >
              {savedBuying ? '✓' : t('save')}
            </button>
          </div>
        </div>

        {/* App info */}
        <div className="card p-4 text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Milk size={24} className="text-blue-600" strokeWidth={1.5} />
          </div>
          <p className="font-bold text-slate-800">{t('appName')}</p>
          <p className="text-sm text-slate-400 mt-0.5">{t('version')} 1.0.0</p>
          <p className="text-sm text-slate-500 mt-2 font-medium">For Queries: 9677867497</p>
        </div>

        {/* Logout */}
        <button
          id="logout-btn"
          onClick={() => setShowLogoutConfirm(true)}
          className="w-full h-14 bg-red-50 border border-red-200 text-red-600 font-bold text-base rounded-2xl flex items-center justify-center gap-2 tap-scale"
        >
          <LogOut size={20} />
          {t('logout')}
        </button>
      </div>

      {/* Logout confirm */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-100" onClick={() => setShowLogoutConfirm(false)}>
          <div className="bg-white w-full rounded-t-3xl p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-900 mb-2">{t('logout')}</h3>
            <p className="text-slate-500 mb-6">{t('deleteConfirmMsg')}</p>
            <div className="grid grid-cols-2 gap-3">
              <button id="cancel-logout" onClick={() => setShowLogoutConfirm(false)} className="h-12 bg-slate-100 text-slate-700 font-bold rounded-2xl tap-scale">{t('no')}</button>
              <button id="confirm-logout" onClick={handleLogout} className="h-12 bg-red-500 text-white font-bold rounded-2xl tap-scale">{t('yes')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
