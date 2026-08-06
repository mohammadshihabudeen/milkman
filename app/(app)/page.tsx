import { redirect } from 'next/navigation';

// (app)/page.tsx would conflict with app/page.tsx for the "/" route.
// Home dashboard lives at /home — served by app/(app)/home/page.tsx
export default function AppRootPage() {
  redirect('/home');
}
