import type {
  MajorArcanCalculationBreakdown,
  MajorArcanCalculationResult,
  MajorArcanNumber,
} from './major-arcan.types';

const datePattern = /^(\d{2})\.(\d{2})\.(\d{4})$/;

const calculationErrorMessages = {
  'empty-date': 'Введи дату народження у форматі ДД.ММ.РРРР.',
  'invalid-date': 'Перевір дату: потрібен реальний день, місяць і рік у форматі ДД.ММ.РРРР.',
  'future-date': 'Дата народження не може бути в майбутньому.',
} as const;

export function calculateMajorArcanByDate(input: string): MajorArcanCalculationResult {
  const normalizedInput = input.trim();

  if (!normalizedInput) {
    return {
      ok: false,
      code: 'empty-date',
      message: calculationErrorMessages['empty-date'],
    };
  }

  const parsedDate = parseDate(normalizedInput);

  if (!parsedDate) {
    return {
      ok: false,
      code: 'invalid-date',
      message: calculationErrorMessages['invalid-date'],
    };
  }

  if (isFutureDate(parsedDate)) {
    return {
      ok: false,
      code: 'future-date',
      message: calculationErrorMessages['future-date'],
    };
  }

  const digits = normalizedInput.match(/\d/g)?.map(Number) ?? [];
  const digitSum = digits.reduce((sum, digit) => sum + digit, 0);
  const { resultNumber, reductionSteps, mappedTwentyTwoToZero } =
    reduceToMajorArcanNumber(digitSum);

  const breakdown: MajorArcanCalculationBreakdown = {
    input: normalizedInput,
    digits,
    digitExpression: digits.join(' + '),
    digitSum,
    reductionSteps,
    mappedTwentyTwoToZero,
    resultNumber,
  };

  return {
    ok: true,
    arcanNumber: resultNumber,
    breakdown,
  };
}

function parseDate(input: string): Date | null {
  const match = datePattern.exec(input);

  if (!match) {
    return null;
  }

  const [, dayRaw, monthRaw, yearRaw] = match;
  const day = Number(dayRaw);
  const month = Number(monthRaw);
  const year = Number(yearRaw);

  if (year < 1 || month < 1 || month > 12 || day < 1) {
    return null;
  }

  const date = new Date(year, month - 1, day);

  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }

  return date;
}

function isFutureDate(date: Date): boolean {
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  return date.getTime() > todayStart.getTime();
}

function reduceToMajorArcanNumber(value: number): {
  resultNumber: MajorArcanNumber;
  reductionSteps: readonly string[];
  mappedTwentyTwoToZero: boolean;
} {
  const reductionSteps: string[] = [];
  let reducedValue = value;

  while (reducedValue > 22) {
    const nextValue = reducedValue - 22;
    reductionSteps.push(`${reducedValue} - 22 = ${nextValue}`);
    reducedValue = nextValue;
  }

  if (reducedValue === 22) {
    return {
      resultNumber: 0,
      reductionSteps: [...reductionSteps, '22 мапиться в 0 — Блазень'],
      mappedTwentyTwoToZero: true,
    };
  }

  return {
    resultNumber: reducedValue as MajorArcanNumber,
    reductionSteps,
    mappedTwentyTwoToZero: false,
  };
}
