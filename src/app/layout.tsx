import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import './globals.css';

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || '';

export const metadata: Metadata = {
  title: 'GAMERKie Brain Arena — Free Online Logic, Memory, Math & Reflex Games',
  description:
    'Play 33 fast, original HTML5 brain games online for free on GAMERKie. Challenge logic, memory, mental math, vocabulary, and visual reflexes smoothly on mobile and desktop.',
  keywords: [
    'free brain games online',
    'logic puzzles browser',
    'memory training games',
    'mental math games',
    'HTML5 puzzle portal',
    'GamerKie',
    'Gamerkie Present',
  ],
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0a2219',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="emerald" suppressHydrationWarning>
      <body>
        <Navbar />
        <main className="main-content">{children}</main>
        <Footer />
        {ADSENSE_CLIENT && !ADSENSE_CLIENT.includes('XXXX') && (
          <Script
            id="adsense-loader"
            async
            strategy="lazyOnload"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
          />
        )}
      </body>
    </html>
  );
}
