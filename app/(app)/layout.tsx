import BottomNav from './_components/BottomNav';
import Providers from '@/app/_components/Providers';

export default function AppLayout({ children }: LayoutProps<'/'>) {
  return (
    <Providers>
      <div className="min-h-screen bg-slate-50">
        <main className="max-w-lg mx-auto min-h-screen relative">
          <div className="page-content">{children}</div>
        </main>
        <BottomNav />
      </div>
    </Providers>
  );
}
