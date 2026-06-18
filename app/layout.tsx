import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: 'Код Аркану — розрахуй свій Аркан за датою народження',
  description:
    'Введи дату народження та відкрий свій Старший Аркан: символічний розбір для саморефлексії та особистого інтересу.',
  applicationName: 'Код Аркану',
  keywords: [
    'мій аркан',
    'знайти свій аркан',
    'розрахувати аркан',
    'аркан за датою народження',
    'старші аркани дата народження',
    'аркан особистості',
    'аркан долі',
    'таро по даті народження',
    'нумерологія таро',
  ],
  openGraph: {
    title: 'Код Аркану — розрахуй свій Аркан за датою народження',
    description: 'Символічний розбір за датою народження на базі Старших Арканів.',
    type: 'website',
    locale: 'uk_UA',
    siteName: 'Код Аркану',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="uk"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
