import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ResultPageClient } from './result-page-client';

export const metadata: Metadata = {
  title: 'Твій Аркан знайдено — Код Аркану',
  description:
    'Персональний результат Код Аркану: карта, короткий сенс і доступ до повного розбору.',
  openGraph: {
    title: 'Твій Аркан знайдено — Код Аркану',
    description: 'Відкрий свій Старший Аркан та повний символічний розбір.',
    type: 'website',
    locale: 'uk_UA',
    siteName: 'Код Аркану',
  },
};

export default function ResultPage() {
  return (
    <Suspense fallback={<ResultPageFallback />}>
      <ResultPageClient />
    </Suspense>
  );
}

function ResultPageFallback() {
  return (
    <main className="arcana-page-surface flex min-h-svh items-center px-4 py-12 text-foreground sm:px-6 lg:px-8">
      <section className="arcana-panel-surface arcana-paper-note mx-auto w-full max-w-xl rounded-lg border border-border p-6 text-center">
        <p className="text-sm font-semibold text-primary">Готуємо результат</p>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Звіряємо номер Аркану та дату розрахунку.
        </p>
      </section>
    </main>
  );
}
