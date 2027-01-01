import './globals.css';
import type { Metadata } from 'next';
import { GameProvider } from '@/components/providers/game-provider';
import { AmbientBackground } from '@/components/layout/ambient-background';
import { PageTransition } from '@/components/layout/page-transition';
import { Cairo } from 'next/font/google';

// TODO(font): Ahmed wants خط ثمانية (Thmanyah Sans). License requires the
// files come from font.thmanyah.com only, so we cannot bundle community
// copies. When Ahmed sends Thmanyah Sans OTFs (Regular/Medium/Bold/Black),
// drop them in app/fonts/, replace this Cairo loader with
// next/font/local pointing at those files, keep variable '--font-app',
// and delete this fallback. Cairo keeps the preview working today.
const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '600', '700', '800', '900'],
  variable: '--font-app',
  display: 'swap',
});


export const metadata: Metadata = {
  title: 'العب مع شلتك',
  description: 'كل جلسة لها تحدي — لعبة أسئلة جماعية للأصدقاء',
  themeColor: '#0a0613',
  viewport: {
    width: 'device-width',
    initialScale: 1,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <GameProvider>
          <AmbientBackground />
          <main className="relative z-10 min-h-screen">
            <PageTransition>{children}</PageTransition>
          </main>
        </GameProvider>
      </body>
    </html>
  );
}
