import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Space_Mono } from 'next/font/google';
import { absolute } from '@/lib/asset';
import './globals.css';

const display = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext'],
  weight: '800',
  variable: '--font-display',
  display: 'swap',
});

const mono = Space_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Howl at the Moon — independent neighbourhood pub, Hoxton',
  description:
    "An independent neighbourhood pub in Hoxton that doesn't take itself too seriously, doing proper food and booze, seriously well. 178 Hoxton Street, London N1 5LH.",
  openGraph: {
    title: 'Howl at the Moon — Hoxton',
    description:
      "Proper food and booze, seriously well. Thrift Taco seven days, live seisiún at the weekend, rugby on the big screen. 178 Hoxton Street, N1 5LH.",
    type: 'website',
    locale: 'en_GB',
    url: absolute('/'),
    siteName: 'Howl at the Moon',
    images: [
      {
        url: absolute('/og.jpg'),
        width: 1200,
        height: 630,
        alt: 'Howl at the Moon — the pub at night, crowd out front under the sign. 178 Hoxton Street, London N1 5LH.',
      },
    ],
  },
  // Read by X and, in practice, by a few other scrapers that prefer it.
  twitter: {
    card: 'summary_large_image',
    title: 'Howl at the Moon — Hoxton',
    description:
      'Proper food and booze, seriously well. 178 Hoxton Street, London N1 5LH.',
    images: [absolute('/og.jpg')],
  },
};

export const viewport: Viewport = {
  themeColor: '#191A2E',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: browser extensions stamp attributes onto <html>
    // before hydration (e.g. data-scribe-recorder-ready) — not ours, not patchable
    <html lang="en-GB" className={`${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
