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

const previewCards = [
  {
    src: '/images/arcan/17-star.jpg',
    alt: 'Карта Аркан Зірка',
    className: '-left-7 top-8 rotate-[-14deg]',
  },
  {
    src: '/images/arcan/18-moon.jpg',
    alt: 'Карта Аркан Місяць',
    className: 'right-0 top-3 rotate-[8deg]',
  },
  {
    src: '/images/arcan/21-world.jpg',
    alt: 'Карта Аркан Світ',
    className: 'left-8 top-0 rotate-[-2deg]',
  },
] as const;

export function ArcanaCardVisual({
  className,
  eyeX,
  eyeY,
  glowOpacity,
  priority = false,
}: ArcanaCardVisualProps) {
  return (
    <div className={cn('relative isolate aspect-[4/3] min-h-[16rem]', className)}>
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-6 bottom-2 -z-10 h-10 rounded-full bg-foreground/18 blur-xl"
        style={{ opacity: glowOpacity }}
      />

      <div className="arcana-desk-edge absolute inset-x-0 bottom-0 -z-20 h-28 rounded-lg shadow-[0_18px_36px_rgba(32,24,20,0.22)]" />

      <motion.div
        aria-hidden="true"
        className="arcana-paper-note absolute left-2 top-8 h-28 w-36 rotate-[-5deg] rounded-md border border-border bg-card p-3 text-xs leading-5 text-foreground/72"
        style={{ x: eyeX, y: eyeY }}
      >
        <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-primary">
          Формула
        </span>
        <span className="mt-2 block font-mono text-foreground">29 + 07 + 1996</span>
        <span className="mt-1 block font-mono text-foreground/82">= XXI</span>
      </motion.div>

      <div className="absolute bottom-8 right-6 h-36 w-24 rotate-[12deg] rounded-lg border border-border bg-card p-1.5 shadow-[0_16px_34px_rgba(32,24,20,0.26)]">
        <Image
          src="/svg/card-back.svg"
          alt="Рубашка карти Код Аркану"
          width={720}
          height={1080}
          loading="eager"
          className="size-full rounded-md object-cover"
        />
      </div>

      <div className="absolute bottom-14 left-1/2 h-52 w-32 -translate-x-1/2 sm:h-60 sm:w-36">
        {previewCards.map((card, index) => (
          <div
            key={card.src}
            className={cn(
              'arcana-card-frame absolute aspect-[620/1080] w-28 overflow-hidden rounded-lg border border-border bg-card p-1.5 sm:w-32',
              card.className,
            )}
            style={{ zIndex: index + 1 }}
          >
            <Image
              src={card.src}
              alt={card.alt}
              width={620}
              height={1080}
              priority={priority && index === 2}
              sizes="(min-width: 640px) 8rem, 7rem"
              className="size-full rounded-md object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
