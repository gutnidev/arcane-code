export type MajorArcanNumber =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21;

export type ArcanBlockId =
  | 'overview'
  | 'cabalistic-key'
  | 'explore-senses'
  | 'explore-aspects'
  | 'explore-archetype'
  | 'spread-meaning'
  | 'destructive-aspects';

export type ArcanTextBlock = {
  id: ArcanBlockId;
  title: string;
  paragraphs: readonly string[];
  items?: readonly string[];
  reversedItems?: readonly string[];
};

export type ArcanImage = {
  src: `/images/arcan/${string}.jpg`;
  alt: string;
};

export type CabalisticKey = {
  letterName: string;
  letter: string;
  themes: readonly string[];
  summary: string;
};

export type MajorArcanConfig = {
  number: MajorArcanNumber;
  roman: string;
  slug: string;
  image: ArcanImage;
  title: string;
  subtitle: string;
  description: string;
  cabalisticKey: CabalisticKey;
  keywords: readonly string[];
  blocks: readonly ArcanTextBlock[];
};

export type MajorArcanCalculationBreakdown = {
  input: string;
  digits: readonly number[];
  digitExpression: string;
  digitSum: number;
  reductionSteps: readonly string[];
  mappedTwentyTwoToZero: boolean;
  resultNumber: MajorArcanNumber;
};

export type MajorArcanCalculationErrorCode = 'empty-date' | 'invalid-date' | 'future-date';

export type MajorArcanCalculationSuccess = {
  ok: true;
  arcanNumber: MajorArcanNumber;
  breakdown: MajorArcanCalculationBreakdown;
};

export type StoredMajorArcanCalculation = {
  arcanNumber: MajorArcanNumber;
  breakdown: MajorArcanCalculationBreakdown;
  createdAt: string;
};

export type MajorArcanCalculationFailure = {
  ok: false;
  code: MajorArcanCalculationErrorCode;
  message: string;
};

export type MajorArcanCalculationResult =
  | MajorArcanCalculationSuccess
  | MajorArcanCalculationFailure;
