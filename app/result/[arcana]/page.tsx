import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import {
  ArcanaResultPage,
  getMajorArcanByNumber,
  isMajorArcanNumber,
  majorArcanNumbers,
} from '@features/arcana/index.server';
import type { MajorArcanNumber } from '@features/arcana/index.types';

type ResultPreviewPageProps = {
  params: Promise<{
    arcana: string;
  }>;
};

export function generateStaticParams() {
  return majorArcanNumbers.map((arcana) => ({
    arcana: String(arcana),
  }));
}

export async function generateMetadata({ params }: ResultPreviewPageProps): Promise<Metadata> {
  const { arcana } = await params;
  const arcan = getMajorArcanFromParam(arcana);

  if (!arcan) {
    return {
      title: 'Аркан не знайдено — Код Аркану',
    };
  }

  return {
    title: `${arcan.roman} — ${arcan.title} | Код Аркану`,
    description: `Результат для Аркану ${arcan.roman} — ${arcan.title}: ${arcan.subtitle}.`,
    openGraph: {
      title: `${arcan.roman} — ${arcan.title} | Код Аркану`,
      description: `Відкрий Старший Аркан ${arcan.title} та повний символічний розбір.`,
      images: [
        {
          url: arcan.image.src,
          alt: arcan.image.alt,
        },
      ],
      locale: 'uk_UA',
      siteName: 'Код Аркану',
      type: 'website',
    },
  };
}

export default async function ResultPreviewPage({ params }: ResultPreviewPageProps) {
  const { arcana } = await params;
  const arcan = getMajorArcanFromParam(arcana);

  if (!arcan) {
    notFound();
  }

  return <ArcanaResultPage arcan={arcan} />;
}

function getMajorArcanFromParam(value: string) {
  if (!/^\d+$/.test(value)) {
    return null;
  }

  const arcanNumber = Number(value);

  if (!isMajorArcanNumber(arcanNumber)) {
    return null;
  }

  return getMajorArcanByNumber(arcanNumber as MajorArcanNumber);
}
