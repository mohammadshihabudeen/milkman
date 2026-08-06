import { redirect } from 'next/navigation';

// Root "/" redirects to "/home" which is served by app/(app)/home/page.tsx
// This avoids the route conflict between app/page.tsx and app/(app)/page.tsx
export default function RootPage() {
  redirect('/home');
}
