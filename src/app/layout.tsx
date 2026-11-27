import type { Metadata, Viewport } from 'next';
import AppShell from '@/components/AppShell';
import './globals.css';

export const metadata: Metadata = { title: 'Bitborne', description: 'Learn to code, one quest a day.', manifest: '/manifest.webmanifest' };
export const viewport: Viewport = { themeColor: '#1c130c', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=JetBrains+Mono:wght@500;700&family=Lilita+One&display=swap" rel="stylesheet" />
      </head>
      <body className="safe min-h-dvh antialiased"><AppShell>{children}</AppShell></body>
    </html>
  );
}
