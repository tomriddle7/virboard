import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import type { ReactNode } from 'react';
import AppProviders from '@/components/AppProviders';
import './globals.css';

export const metadata: Metadata = {
  title: 'Virboard',
  description: 'V-Tuber Birthday, Spot Board.',
  robots: {
    index: true,
    follow: false,
  },
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', type: 'image/x-icon' },
      { url: '/96x96.png', type: 'image/png', sizes: '96x96' },
    ],
    apple: '/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    title: 'Virboard',
    statusBarStyle: 'black-translucent',
  },
  openGraph: {
    title: 'Virboard',
    description: 'V-Tuber Birthday, Spot Board.',
    url: 'https://virboard.me/',
    images: ['https://virboard.me/OpenGraph.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Virboard',
    description: 'V-Tuber Birthday, Spot Board.',
    images: ['https://virboard.me/OpenGraph.png'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const themeInitScript = `
(function () {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  let isDark = prefersDark;
  try {
    const raw = localStorage.getItem("theme");
    if (raw !== null) {
      let parsed = raw;
      try {
        parsed = JSON.parse(raw);
      } catch (_) {}
      if (parsed === "dark") isDark = true;
      else if (parsed === "light") isDark = false;
    }
  } catch (_) {}
  document.documentElement.classList.toggle("dark", isDark);
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh flex flex-col">
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-VX377F06LF"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-VX377F06LF');
          `}
        </Script>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
