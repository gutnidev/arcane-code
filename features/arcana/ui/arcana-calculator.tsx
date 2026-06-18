'use client';

import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  LoaderCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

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

const exampleDate = '29.07.1996';
const loadingStateText = 'Відкриваємо символічний код...';
const calculationDelayMs = 650;
const resultRedirectDelayMs = 0;
const minYear = 1;

export function ArcanaCalculator() {
  const router = useRouter();
  const inputId = useId();
  const helperId = useId();
  const errorId = useId();
  const resultId = useId();
  const statusId = useId();
  const loadingTimeoutRef = useRef<number | null>(null);
  const redirectTimeoutRef = useRef<number | null>(null);
  const [birthDate, setBirthDate] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastCalculation, setLastCalculation] = useState<StoredMajorArcanCalculation | null>(null);

  useEffect(() => {
    setLastCalculation(readLastCalculation());

    return () => {
      if (loadingTimeoutRef.current) {
        window.clearTimeout(loadingTimeoutRef.current);
      }

      if (redirectTimeoutRef.current) {
        window.clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, []);

  function handleSubmit(event: { preventDefault: () => void }) {
    event.preventDefault();

    startCalculation();
  }

  function handleBirthDateKeyDown(event: { key: string; preventDefault: () => void }) {
    if (event.key !== 'Enter') {
      return;
    }

    event.preventDefault();
    startCalculation();
  }

  function startCalculation() {
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    loadingTimeoutRef.current = window.setTimeout(() => {
      const result = calculateMajorArcanByDate(birthDate);

      setIsLoading(false);

      if (!result.ok) {
        setErrorMessage(result.message);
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

  function handleBirthDateChange(value: string) {
    setBirthDate(formatBirthDateInput(value));

    if (errorMessage) {
      setErrorMessage(null);
    }
  }

  function goToLastResult() {
    if (!lastCalculation) {
      return;
    }

    router.push(createResultPath(lastCalculation.arcanNumber, lastCalculation.breakdown.input));
  }

  function startNewCalculation() {
    setBirthDate('');
    setErrorMessage(null);
    setLastCalculation(null);

    try {
      window.localStorage.removeItem(arcanaLastCalculationStorageKey);
      window.sessionStorage.removeItem(arcanaLastCalculationStorageKey);
    } catch {
      // Storage is optional for the saved-result flow.
    }
  }

  const describedBy = [helperId, errorMessage ? errorId : null].filter(Boolean).join(' ');
  const lastArcan = lastCalculation ? getMajorArcanByNumber(lastCalculation.arcanNumber) : null;

  return (
    <div className="arcana-panel-surface relative overflow-hidden rounded-lg border border-border p-5 shadow-[0_18px_50px_rgba(0,0,0,0.28)] sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 size-44 rounded-full bg-primary/15 blur-3xl"
      />

      {!lastCalculation ? (
        <form
          className="relative space-y-5"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isLoading}
        >
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary/35 bg-primary/10 text-primary">
              <Sparkles aria-hidden="true" className="size-4" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-primary">Символічний ключ</p>
              <p className="text-sm leading-6 text-muted-foreground">
                Один ввід, коротка пауза і прозорий розрахунок твого Старшого Аркану.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor={inputId} className="block text-sm font-medium text-card-foreground">
              Дата народження
            </label>
            <div className="group relative">
              <CalendarDays
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-primary/80"
              />
              <input
                id={inputId}
                type="text"
                value={birthDate}
                onChange={(event) => handleBirthDateChange(event.target.value)}
                onKeyDown={handleBirthDateKeyDown}
                inputMode="numeric"
                pattern="[0-9.]*"
                maxLength={10}
                placeholder="ДД.ММ.РРРР"
                autoComplete="bday"
                disabled={isLoading}
                aria-invalid={Boolean(errorMessage)}
                aria-errormessage={errorMessage ? errorId : undefined}
                aria-describedby={describedBy}
                className="min-h-14 w-full rounded-lg border border-input bg-background/82 px-11 text-base font-medium tracking-[0.08em] text-foreground outline-none transition placeholder:font-normal placeholder:tracking-normal placeholder:text-muted-foreground/70 disabled:cursor-wait disabled:opacity-75 focus-visible:border-ring focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              />
            </div>
            <p id={helperId} className="sr-only">
              Формат дати: ДД.ММ.РРРР. Наприклад: {exampleDate}.
            </p>
          </div>

          {errorMessage ? (
            <p
              id={errorId}
              className="flex gap-2 rounded-lg border border-destructive/45 bg-destructive/15 p-3 text-sm leading-6 text-destructive"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {errorMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isLoading}
            aria-controls={resultId}
            className="arcana-primary-glow flex min-h-14 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-accent disabled:cursor-wait disabled:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {isLoading ? (
              <>
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                {loadingStateText}
              </>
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
          <div className="space-y-4 rounded-lg border border-primary/35 bg-primary/10 p-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-primary">Останній розрахунок збережено</p>
              <p className="text-sm leading-6 text-muted-foreground">
                {lastCalculation.breakdown.input} → {lastArcan.roman} — {lastArcan.title}
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={goToLastResult}
                className="arcana-primary-glow flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Перейти до результату
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                onClick={startNewCalculation}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold text-foreground transition hover:border-primary/55 hover:bg-secondary/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                Нова калькуляція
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

function formatBirthDateInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);

  if (digits.length <= 2) {
    return normalizeDayInput(digits);
  }

  const day = normalizeCompletedDay(digits.slice(0, 2));
  const monthDigits = digits.slice(2, 4);

  if (digits.length <= 4) {
    return `${day}.${normalizeMonthInput(monthDigits)}`;
  }

  const month = normalizeCompletedMonth(monthDigits);
  const year = normalizeYearInput(digits.slice(4));

  return `${day}.${month}.${year}`;
}

function normalizeDayInput(value: string): string {
  if (value.length < 2) {
    return Number(value) > 3 ? `0${value}` : value;
  }

  return normalizeCompletedDay(value);
}

function normalizeCompletedDay(value: string): string {
  return clampPaddedNumber(value, 1, 31);
}

function normalizeMonthInput(value: string): string {
  if (value.length < 2) {
    return Number(value) > 1 ? `0${value}` : value;
  }

  return normalizeCompletedMonth(value);
}

function normalizeCompletedMonth(value: string): string {
  return clampPaddedNumber(value, 1, 12);
}

function normalizeYearInput(value: string): string {
  if (value.length < 4) {
    return value;
  }

  const currentYear = new Date().getFullYear();
  const year = clampNumber(Number(value), minYear, currentYear);

  return String(year).padStart(4, '0');
}

function clampPaddedNumber(value: string, min: number, max: number): string {
  return String(clampNumber(Number(value), min, max)).padStart(2, '0');
}

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }

  return Math.min(Math.max(value, min), max);
}
