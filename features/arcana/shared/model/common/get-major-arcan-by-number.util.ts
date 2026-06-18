import { majorArcana } from './major-arcana.config';
import type { MajorArcanConfig, MajorArcanNumber } from './major-arcan.types';

const majorArcanaByNumber = majorArcana.reduce(
  (acc, arcan) => {
    acc[arcan.number] = arcan;
    return acc;
  },
  {} as Record<MajorArcanNumber, MajorArcanConfig>,
);

export function getMajorArcanByNumber(number: MajorArcanNumber): MajorArcanConfig {
  return majorArcanaByNumber[number];
}
