import type { Metadata } from 'next';
import { Suspense } from 'react';

import {
  ArcanaResultPage,
  getMajorArcanByNumber,
  isMajorArcanNumber,
} from '@features/arcana/index.server';
import type { MajorArcanNumber } from '@features/arcana/index.types';

type ResultPageProps = {
  searchParams: Promise<{
    arcana?: string | string[];
    date?: string | string[];
  }>;
};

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

export default function ResultPage({ searchParams }: ResultPageProps) {
  return (
    <Suspense fallback={<ArcanaResultPage arcan={null} />}>
      <ResultPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ResultPageContent({ searchParams }: ResultPageProps) {
  const { arcana, date } = await searchParams;
  const arcanNumber = parseArcanSearchParam(arcana);
  const arcan = arcanNumber === null ? null : getMajorArcanByNumber(arcanNumber);
  const calculationId = parseDateSearchParam(date);

  return <ArcanaResultPage arcan={arcan} calculationId={calculationId} />;
}

function parseArcanSearchParam(value: string | string[] | undefined): MajorArcanNumber | null {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    return null;
  }

  const arcanNumber = Number(value);

  if (!isMajorArcanNumber(arcanNumber)) {
    return null;
  }

  return arcanNumber;
}

function parseDateSearchParam(value: string | string[] | undefined): string | null {
  if (typeof value !== 'string' || !/^\d{2}\.\d{2}\.\d{4}$/.test(value)) {
    return null;
  }

  return value;
}
