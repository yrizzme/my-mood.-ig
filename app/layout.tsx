import type { Metadata } from 'next';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://mood.yahyarizmi.com'),
  title: {
    default: 'mood.',
    template: '%s | mood.',
  },
  description: 'Save and organize inspiration. A Pinterest-style app with a clean, minimalist aesthetic.',
  keywords: ['mood', 'pinterest', 'pins', 'boards', 'inspiration', 'images', 'save', 'organize'],
  authors: [{ name: 'yahya', url: 'https://yahyarizmi.com' }],
  creator: 'yahya',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://mood.yahyarizmi.com',
    siteName: 'mood.',
    title: 'mood.',
    description: 'Save and organize inspiration.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'mood.',
    description: 'Save and organize inspiration.',
    creator: '@yrizzme',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
