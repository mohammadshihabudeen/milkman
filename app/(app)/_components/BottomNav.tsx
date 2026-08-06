'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, ClipboardList, BarChart2, Settings } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/useTranslation';

const navItems = [
  { href: '/home', icon: Home, key: 'home' as const },
  { href: '/customers', icon: Users, key: 'customers' as const },
  { href: '/entry', icon: ClipboardList, key: 'entry' as const },
  { href: '/reports', icon: BarChart2, key: 'reports' as const },
  { href: '/settings', icon: Settings, key: 'settings' as const },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { t } = useTranslation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 safe-bottom"
      style={{ height: 'calc(64px + env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-1">
        {navItems.map(({ href, icon: Icon, key }) => {
          const isActive =
            href === '/home'
              ? pathname === '/home' || pathname === '/'
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              id={`nav-${key}`}
              className={`flex flex-col items-center justify-center flex-1 h-full gap-0.5 tap-scale rounded-xl mx-0.5 transition-colors ${
                isActive ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-blue-50' : ''}`}
              >
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className="text-[10px] font-medium leading-none">{t(key)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
