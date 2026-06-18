import Image from 'next/image';
import type { MotionValue } from 'motion/react';
import { motion } from 'motion/react';

import { cn } from '@/lib/utils';

type ArcanaCardVisualProps = {
  className?: string;
  eyeX?: MotionValue<number>;
  eyeY?: MotionValue<number>;
  glowOpacity?: MotionValue<number>;
  priority?: boolean;
};

export function ArcanaCardVisual({
  className,
  eyeX,
  eyeY,
  glowOpacity,
  priority = false,
}: ArcanaCardVisualProps) {
  return (
    <div className={cn('relative isolate aspect-[2/3]', className)}>
      <motion.div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -z-10 w-[150%] -translate-x-1/2 -translate-y-1/2"
        style={{ opacity: glowOpacity }}
      >
        <Image
          src="/svg/effects/gold-radial-burst.svg"
          alt=""
          width={900}
          height={900}
          aria-hidden="true"
          className="h-auto w-full"
        />
      </motion.div>
      <Image
        src="/svg/symbols/magic-circle.svg"
        alt=""
        width={240}
        height={240}
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -z-10 h-auto w-[118%] -translate-x-1/2 -translate-y-1/2 opacity-20"
      />

      <div className="arcana-card-frame relative h-full overflow-hidden rounded-lg border border-primary/45 bg-card p-2 shadow-[0_28px_90px_rgba(0,0,0,0.52)]">
        <Image
          src="/svg/card-back.svg"
          alt="Рубашка карти Код Аркану"
          width={720}
          height={1080}
          priority={priority}
          className="h-full w-full rounded-md object-cover"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-md ring-1 ring-primary/25"
        />
        <motion.div
          aria-hidden="true"
          className="absolute left-1/2 top-7 w-16 -translate-x-1/2 opacity-50 sm:w-20"
          style={{ x: eyeX, y: eyeY }}
        >
          <Image
            src="/svg/symbols/arcane-eye.svg"
            alt=""
            width={180}
            height={100}
            aria-hidden="true"
            className="h-auto w-full"
          />
        </motion.div>
      </div>
    </div>
  );
}
