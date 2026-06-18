import { majorArcanNumbers } from './major-arcan-numbers.constant';
import type { MajorArcanNumber } from './major-arcan.types';

export function isMajorArcanNumber(value: number): value is MajorArcanNumber {
  return majorArcanNumbers.includes(value as MajorArcanNumber);
}
