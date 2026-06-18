'use client';

import { AlertCircle, ArrowRight, LoaderCircle, PenLine, RotateCcw } from 'lucide-react';
import type { ClipboardEvent, KeyboardEvent } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { cn } from '@/lib/utils';

import {
  arcanaCalculationsStorageKey,
  arcanaLastCalculationStorageKey,
} from '../shared/model/common/arcana-session-storage.constant';
import { calculateMajorArcanByDate } from '../shared/model/common/calculate-major-arcan-by-date.util';
import { getMajorArcanByNumber } from '../shared/model/common/get-major-arcan-by-number.util';
import type {
  MajorArcanCalculationSuccess,
  StoredMajorArcanCalculation,
} from '../shared/model/common/major-arcan.types';

type DateSegment = 'day' | 'month' | 'year';
type DateSegments = Record<DateSegment, string>;

const exampleDate = '29.07.1996';
const loadingStateText = 'Розраховуємо твій Аркан...';
const calculationDelayMs = 650;
const resultRedirectDelayMs = 0;
const emptySegments: DateSegments = {
  day: '',
  month: '',
  year: '',
};

const segmentMeta: Array<{
  id: DateSegment;
  label: string;
  maxLength: number;
  maxValue?: number;
  minValue?: number;
  placeholder: string;
}> = [
  { id: 'day', label: 'День', maxLength: 2, minValue: 1, maxValue: 31, placeholder: '29' },
  { id: 'month', label: 'Місяць', maxLength: 2, minValue: 1, maxValue: 12, placeholder: '07' },
  { id: 'year', label: 'Рік', maxLength: 4, placeholder: '1996' },
];

export function ArcanaCalculator({ variant = 'default' }: { variant?: 'default' | 'corridor' }) {
  const router = useRouter();
  const helperId = useId();
  const errorId = useId();
  const resultId = useId();
  const statusId = useId();
  const loadingTimeoutRef = useRef<number | null>(null);
  const redirectTimeoutRef = useRef<number | null>(null);
  const dayInputRef = useRef<HTMLInputElement | null>(null);
  const monthInputRef = useRef<HTMLInputElement | null>(null);
  const yearInputRef = useRef<HTMLInputElement | null>(null);
  const [segments, setSegments] = useState<DateSegments>(emptySegments);
  const [submittedDate, setSubmittedDate] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastCalculation, setLastCalculation] = useState<StoredMajorArcanCalculation | null>(null);
  const isCorridorVariant = variant === 'corridor';

  useEffect(() => {
    if (!isCorridorVariant) {
      setLastCalculation(readLastCalculation());
    }

    return () => {
      if (loadingTimeoutRef.current) {
        window.clearTimeout(loadingTimeoutRef.current);
      }

      if (redirectTimeoutRef.current) {
        window.clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, [isCorridorVariant]);

  function handleSubmit(event: { preventDefault: () => void }) {
    event.preventDefault();

    startCalculation();
  }

  function startCalculation() {
    if (isLoading) {
      return;
    }

    const birthDate = composeBirthDate(segments);

    setSubmittedDate(birthDate);
    setIsLoading(true);
    setErrorMessage(null);

    loadingTimeoutRef.current = window.setTimeout(() => {
      const result = calculateMajorArcanByDate(birthDate);

      setIsLoading(false);

      if (!result.ok) {
        setErrorMessage(result.message);
        focusFirstIncompleteSegment();
        return;
      }

      setErrorMessage(null);
      persistLastCalculation(result);
      setLastCalculation(readLastCalculation());

      redirectTimeoutRef.current = window.setTimeout(() => {
        router.push(createResultPath(result.arcanNumber, result.breakdown.input));
      }, resultRedirectDelayMs);
    }, calculationDelayMs);
  }

  function handleSegmentChange(segment: DateSegment, value: string) {
    const meta = segmentMeta.find((item) => item.id === segment);
    const nextValue = value.replace(/\D/g, '').slice(0, meta?.maxLength ?? 4);

    if (meta && !isAllowedSegmentValue(nextValue, meta)) {
      return;
    }

    setSegments((currentSegments) => ({
      ...currentSegments,
      [segment]: nextValue,
    }));

    if (errorMessage) {
      setErrorMessage(null);
    }
  }

  function handleSegmentKeyDown(event: KeyboardEvent<HTMLInputElement>, segment: DateSegment) {
    if (event.key === 'Enter') {
      event.preventDefault();
      startCalculation();
      return;
    }

    if (event.key === 'Backspace' && event.currentTarget.value === '') {
      focusPreviousSegment(segment);
    }
  }

  function handleSegmentPaste(event: ClipboardEvent<HTMLInputElement>) {
    const pastedValue = event.clipboardData.getData('text');
    const parsedSegments = parsePastedDate(pastedValue);

    if (!parsedSegments) {
      return;
    }

    event.preventDefault();
    setSegments(parsedSegments);
    setErrorMessage(null);
    yearInputRef.current?.focus();
  }

  function goToLastResult() {
    if (!lastCalculation) {
      return;
    }

    router.push(createResultPath(lastCalculation.arcanNumber, lastCalculation.breakdown.input));
  }

  function startNewCalculation() {
    setSegments(emptySegments);
    setSubmittedDate('');
    setErrorMessage(null);
    setLastCalculation(null);

    try {
      window.localStorage.removeItem(arcanaLastCalculationStorageKey);
      window.sessionStorage.removeItem(arcanaLastCalculationStorageKey);
    } catch {
      // Storage is optional for the saved-result flow.
    }

    window.requestAnimationFrame(() => dayInputRef.current?.focus());
  }

  function focusFirstIncompleteSegment() {
    if (segments.day.length < 2) {
      dayInputRef.current?.focus();
      return;
    }

    if (segments.month.length < 2) {
      monthInputRef.current?.focus();
      return;
    }

    if (segments.year.length < 4) {
      yearInputRef.current?.focus();
    }
  }

  function focusPreviousSegment(segment: DateSegment) {
    if (segment === 'month') {
      dayInputRef.current?.focus();
    }

    if (segment === 'year') {
      monthInputRef.current?.focus();
    }
  }

  const describedBy = [helperId, errorMessage ? errorId : null].filter(Boolean).join(' ');
  const lastArcan = lastCalculation ? getMajorArcanByNumber(lastCalculation.arcanNumber) : null;
  const composedDate = composeBirthDate(segments);
  const formulaPreviewDate = submittedDate || composedDate || exampleDate;
  const formulaDigits = formulaPreviewDate.replace(/\D/g, '').split('').filter(Boolean);

  return (
    <div
      className={cn(
        'relative border p-5 sm:p-6',
        isCorridorVariant
          ? 'rounded-[2rem] border-[#dec89b] bg-[#fff8eb]/82 text-[#25283a] shadow-[0_26px_70px_rgba(158,118,57,0.20),0_0_0_1px_rgba(255,255,255,0.72)_inset] backdrop-blur-xl sm:rounded-[3rem]'
          : 'arcana-panel-surface rounded-sm',
      )}
    >
      {!lastCalculation ? (
        <form
          className="relative space-y-5"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isLoading}
        >
          <div className="flex items-start gap-3">
            <span
              className={cn(
                'flex size-10 shrink-0 items-center justify-center border border-primary/35 bg-primary/10 text-primary',
                isCorridorVariant ? 'rounded-full' : 'rounded-sm',
                isCorridorVariant && 'border-[#d2ad68] bg-[#fff3d8] text-[#b4893c]',
              )}
            >
              <PenLine aria-hidden="true" className="size-4" />
            </span>
            <div className="space-y-1">
              <p
                className={cn(
                  'text-sm font-semibold text-primary',
                  isCorridorVariant && 'text-[#a77a31]',
                )}
              >
                {isCorridorVariant ? 'Дата народження' : 'Дата народження'}
              </p>
              <p
                className={cn(
                  'text-sm leading-6 text-muted-foreground',
                  isCorridorVariant && 'text-[#6f6570]',
                )}
              >
                {isCorridorVariant
                  ? `Вкажи день, місяць і рік. Формат дати: ${exampleDate}.`
                  : `Заповни три поля. Вони складуть дату у формат ${exampleDate}.`}
              </p>
            </div>
          </div>

          <fieldset className="space-y-3" aria-describedby={describedBy}>
            <legend
              className={cn(
                'text-sm font-medium text-card-foreground',
                isCorridorVariant && 'text-[#4b4658]',
              )}
            >
              Дата народження
            </legend>
            <div
              className={cn(
                'grid gap-2 sm:gap-3',
                isCorridorVariant ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-3',
              )}
            >
              {segmentMeta.map((segment) => (
                <label
                  key={segment.id}
                  className={cn(
                    'group grid gap-2 border border-border p-3 transition focus-within:-translate-y-0.5 focus-within:border-ring',
                    isCorridorVariant
                      ? 'grid-cols-[5.5rem_minmax(0,1fr)] items-center rounded-[1.25rem] border-[#d8be8b] bg-[#fffaf0]/88 px-4 py-3 shadow-[0_16px_32px_rgba(151,113,54,0.14)] focus-within:border-[#b4893c] sm:grid-cols-1 sm:rounded-full sm:px-5 sm:py-4'
                      : 'arcana-accession-field rounded-sm focus-within:shadow-[0_14px_28px_rgba(24,28,34,0.12)]',
                  )}
                >
                  <span
                    className={cn(
                      'text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground',
                      isCorridorVariant && 'text-left text-[#a77a31] sm:text-center',
                    )}
                  >
                    {segment.label}
                  </span>
                  <input
                    ref={
                      segment.id === 'day'
                        ? dayInputRef
                        : segment.id === 'month'
                          ? monthInputRef
                          : yearInputRef
                    }
                    type="text"
                    value={segments[segment.id]}
                    onChange={(event) => handleSegmentChange(segment.id, event.target.value)}
                    onKeyDown={(event) => handleSegmentKeyDown(event, segment.id)}
                    onPaste={handleSegmentPaste}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={segment.maxLength}
                    placeholder={segment.placeholder}
                    autoComplete={
                      segment.id === 'day'
                        ? 'bday-day'
                        : segment.id === 'month'
                          ? 'bday-month'
                          : 'bday-year'
                    }
                    disabled={isLoading}
                    aria-invalid={Boolean(errorMessage)}
                    aria-errormessage={errorMessage ? errorId : undefined}
                    className={cn(
                      'min-h-14 w-full border border-input px-2 text-center text-2xl font-semibold tracking-[0.06em] text-foreground outline-none transition placeholder:text-muted-foreground/42 disabled:cursor-wait disabled:opacity-75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-3xl',
                      isCorridorVariant
                        ? 'min-w-0 rounded-[1rem] border-[#d3b474] bg-[#fffdf7] font-serif text-3xl text-[#25283a] shadow-[0_6px_16px_rgba(151,113,54,0.14)_inset] sm:rounded-full'
                        : 'rounded-sm bg-background/72',
                    )}
                  />
                </label>
              ))}
            </div>
            <p id={helperId} className="sr-only">
              Формат дати: день, місяць, рік. Наприклад: {exampleDate}.
            </p>
          </fieldset>

          <div
            className={cn(
              'border border-border py-4 pl-5 pr-4',
              isCorridorVariant
                ? 'rounded-[1.5rem] border-[#d8be8b] bg-[#fffaf0]/76 text-[#4b4658] shadow-[0_16px_36px_rgba(151,113,54,0.12)]'
                : 'arcana-gallery-label rounded-sm',
            )}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Формула розрахунку
            </p>
            <p className="mt-2 break-words font-mono text-sm font-semibold text-foreground sm:text-base">
              {formulaDigits.length ? formulaDigits.join(' + ') : 'дата очікує на цифри'}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Дата для розрахунку:{' '}
              <span className="font-mono text-foreground">{composedDate || 'ДД.ММ.РРРР'}</span>
            </p>
          </div>

          {errorMessage ? (
            <p
              id={errorId}
              className="flex gap-2 rounded-sm border border-destructive/45 bg-destructive/10 p-3 text-sm leading-6 text-destructive"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {errorMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isLoading}
            aria-controls={resultId}
            className={cn(
              'arcana-primary-glow flex min-h-14 w-full items-center justify-center gap-2 bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-secondary hover:text-secondary-foreground disabled:cursor-wait disabled:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              isCorridorVariant ? 'rounded-full' : 'rounded-sm',
              isCorridorVariant &&
                'border border-[#c8a35c] bg-[#222944] text-[#f8ead0] shadow-[0_12px_28px_rgba(31,37,63,0.28)] hover:bg-[#303958] hover:text-[#fff6e6]',
            )}
          >
            {isLoading ? (
              <>
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                {loadingStateText}
              </>
            ) : isCorridorVariant ? (
              'Розрахувати Аркан'
            ) : (
              'Розрахувати Аркан'
            )}
          </button>
        </form>
      ) : null}

      <div id={statusId} className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {isLoading ? loadingStateText : ''}
      </div>

      <div id={resultId} className="mt-5 border-t border-border pt-5" aria-live="polite">
        {isLoading ? (
          <p className="flex items-center gap-2 text-sm leading-6 text-muted-foreground">
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin text-primary" />
            {loadingStateText}
          </p>
        ) : lastCalculation && lastArcan ? (
          <div className="space-y-4 border border-primary/35 bg-primary/10 p-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-primary">Останній результат</p>
              <p className="text-sm leading-6 text-muted-foreground">
                {lastCalculation.breakdown.input} {'->'} {lastArcan.roman} — {lastArcan.title}
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={goToLastResult}
                className="arcana-primary-glow flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-secondary hover:text-secondary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Перейти до результату
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                onClick={startNewCalculation}
                className="flex min-h-11 items-center justify-center gap-2 rounded-sm border border-border bg-card/70 px-4 text-sm font-semibold text-foreground transition hover:border-primary/55 hover:bg-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                Новий запис
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm leading-6 text-muted-foreground">
            Ми складемо цифри дати народження та визначимо твій Старший Аркан.
          </p>
        )}
      </div>
    </div>
  );
}

function composeBirthDate(segments: DateSegments): string {
  if (!segments.day && !segments.month && !segments.year) {
    return '';
  }

  return `${segments.day.padStart(2, '0')}.${segments.month.padStart(2, '0')}.${segments.year.padStart(4, '0')}`;
}

function parsePastedDate(value: string): DateSegments | null {
  const digits = value.replace(/\D/g, '').slice(0, 8);

  if (digits.length !== 8) {
    return null;
  }

  const parsedSegments = {
    day: digits.slice(0, 2),
    month: digits.slice(2, 4),
    year: digits.slice(4, 8),
  };

  const hasInvalidSegment = segmentMeta.some((meta) => {
    const segmentValue = parsedSegments[meta.id];

    return !isAllowedSegmentValue(segmentValue, meta);
  });

  return hasInvalidSegment ? null : parsedSegments;
}

function isAllowedSegmentValue(value: string, meta: (typeof segmentMeta)[number]): boolean {
  if (!value || value.length < meta.maxLength || meta.maxValue === undefined) {
    return true;
  }

  const numericValue = Number(value);

  return numericValue >= (meta.minValue ?? 0) && numericValue <= meta.maxValue;
}

function persistLastCalculation(result: MajorArcanCalculationSuccess) {
  const storedCalculation: StoredMajorArcanCalculation = {
    arcanNumber: result.arcanNumber,
    breakdown: result.breakdown,
    createdAt: new Date().toISOString(),
  };

  try {
    const calculations = readStoredCalculations();

    calculations[storedCalculation.breakdown.input] = storedCalculation;

    window.localStorage.setItem(arcanaCalculationsStorageKey, JSON.stringify(calculations));
    window.localStorage.setItem(arcanaLastCalculationStorageKey, JSON.stringify(storedCalculation));
    window.sessionStorage.setItem(
      arcanaLastCalculationStorageKey,
      JSON.stringify(storedCalculation),
    );
  } catch {
    // The result page can still render from the URL when session storage is unavailable.
  }
}

function readStoredCalculations(): Record<string, StoredMajorArcanCalculation> {
  try {
    const rawValue = window.localStorage.getItem(arcanaCalculationsStorageKey);

    if (!rawValue) {
      return {};
    }

    const parsedValue = JSON.parse(rawValue);

    if (!parsedValue || typeof parsedValue !== 'object' || Array.isArray(parsedValue)) {
      return {};
    }

    return parsedValue as Record<string, StoredMajorArcanCalculation>;
  } catch {
    return {};
  }
}

function createResultPath(arcanNumber: number, calculationId: string): string {
  const searchParams = new URLSearchParams({
    arcana: String(arcanNumber),
    date: calculationId,
  });

  return `/result?${searchParams.toString()}`;
}

function readLastCalculation(): StoredMajorArcanCalculation | null {
  try {
    const rawValue =
      window.localStorage.getItem(arcanaLastCalculationStorageKey) ??
      window.sessionStorage.getItem(arcanaLastCalculationStorageKey);

    if (!rawValue) {
      return null;
    }

    const storedCalculation = JSON.parse(rawValue) as Partial<StoredMajorArcanCalculation>;

    if (typeof storedCalculation.arcanNumber !== 'number' || !storedCalculation.breakdown) {
      return null;
    }

    return storedCalculation as StoredMajorArcanCalculation;
  } catch {
    return null;
  }
}
