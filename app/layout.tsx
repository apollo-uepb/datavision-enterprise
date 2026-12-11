import type { Metadata } from 'next';
import { Poppins, PT_Sans, Source_Code_Pro } from 'next/font/google';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

const ptSans = PT_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-pt-sans',
  display: 'swap',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['600'],
  variable: '--font-source-code-pro',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DataVision — Inteligência Climática, Hidrológica e Agrícola',
  description:
    'Plataforma brasileira de monitoramento agroclimático, risco hidrológico, zoneamento ZARC e análise estatística com dados INMET, ANA SAR, IBGE PAM e CONAB.',
  openGraph: {
    title: 'DataVision — Inteligência Climática, Hidrológica e Agrícola',
    description:
      'Monitoramento executivo das 5 macrorregiões, 27 estados e municípios brasileiros.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DataVision — Inteligência Agroclimática',
    description:
      'Monitoramento executivo das 5 macrorregiões, 27 estados e municípios brasileiros.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${poppins.variable} ${ptSans.variable} ${sourceCodePro.variable}`}
    >
      <body suppressHydrationWarning className="bg-canvas-bg text-on-surface font-body antialiased">
        {children}
      </body>
    </html>
  );
}
