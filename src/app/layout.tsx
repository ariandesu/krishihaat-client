import type { Metadata, Viewport } from 'next';
import { Anek_Bangla, Anek_Latin } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const latin = Anek_Latin({ subsets: ['latin'], axes: ['wdth'], variable: '--font-anek-latin', display: 'swap' });
const bangla = Anek_Bangla({ subsets: ['bengali'], variable: '--font-anek-bangla', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'KrishiHaat: pre-order the harvest from the farmer', template: '%s | KrishiHaat' },
  description: 'Pre-order mangoes, rice, honey and more from verified farmer groups across Bangladesh, before the harvest is picked.',
};

export const viewport: Viewport = {
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#f3f6f3' }, { media: '(prefers-color-scheme: dark)', color: '#0c1611' }],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${latin.variable} ${bangla.variable}`} suppressHydrationWarning>
      <body className="kh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
