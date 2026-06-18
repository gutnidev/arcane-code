'use client';

import { useSearchParams } from 'next/navigation';

import { getMajorArcanByNumber, isMajorArcanNumber } from '@features/arcana/index.client';
import type { MajorArcanNumber } from '@features/arcana/index.types';
import { ArcanaResultPage } from '@features/arcana/ui/arcana-result-page';

export function ResultPageClient() {
  const searchParams = useSearchParams();
  const arcanNumber = parseArcanSearchParam(searchParams.get('arcana'));
  const arcan = arcanNumber === null ? null : getMajorArcanByNumber(arcanNumber);
  const calculationId = parseDateSearchParam(searchParams.get('date'));

  return <ArcanaResultPage arcan={arcan} calculationId={calculationId} />;
}

function parseArcanSearchParam(value: string | null): MajorArcanNumber | null {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    return null;
  }

  const arcanNumber = Number(value);

  if (!isMajorArcanNumber(arcanNumber)) {
    return null;
  }

  return arcanNumber;
}

function parseDateSearchParam(value: string | null): string | null {
  if (typeof value !== 'string' || !/^\d{2}\.\d{2}\.\d{4}$/.test(value)) {
    return null;
  }

  return value;
}
