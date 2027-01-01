import './globals.css';
import type { Metadata } from 'next';
import { GameProvider } from '@/components/providers/game-provider';
import { AmbientBackground } from '@/components/layout/ambient-background';
import { PageTransition } from '@/components/layout/page-transition';
// خط ثمانية (Thmanyah Sans) via app/font.ts, generated at build time by
// scripts/fetch-fonts.mjs from private storage (license: font files must
// never be committed to this public repo). Falls back to Cairo when the
// private font files are unavailable. Variable: --font-app.
import { appFont } from './font';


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
    <html lang="ar" dir="rtl" className={appFont.variable} suppressHydrationWarning>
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
