'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function Providers({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const isLoginPage = pathname === '/login';
    const isRootRedirect = pathname === '/';

    if (!user && !isLoginPage) {
      router.replace('/login');
    }
    if (user && isLoginPage) {
      router.replace('/home');
    }
    // / redirects to /home via app/page.tsx — no action needed here
    if (user && isRootRedirect) {
      router.replace('/home');
    }
  }, [user, pathname, router]);

  return <>{children}</>;
}
