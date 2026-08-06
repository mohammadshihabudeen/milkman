import type { Metadata, Viewport } from 'next';
import { Noto_Sans_Tamil } from 'next/font/google';
import './globals.css';

const notoSansTamil = Noto_Sans_Tamil({
  variable: '--font-noto',
  subsets: ['tamil', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'பால்கணக்கு | Milkman',
  description: 'Daily milk delivery management app for milkmen — track customers, deliveries, and payments.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'பால்கணக்கு',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#2563eb',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ta" className={notoSansTamil.variable}>
      <body className="min-h-full bg-background antialiased">
        {children}
      </body>
    </html>
  );
}
