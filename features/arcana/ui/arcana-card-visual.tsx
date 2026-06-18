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
    className: 'left-0 top-12 scale-90 opacity-80',
  },
  {
    src: '/images/arcan/18-moon.jpg',
    alt: 'Карта Аркан Місяць',
    className: 'right-0 top-14 scale-90 opacity-80',
  },
  {
    src: '/images/arcan/21-world.jpg',
    alt: 'Карта Аркан Світ',
    className: 'left-1/2 top-0 z-10 -translate-x-1/2',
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
        className="arcana-spotlight absolute inset-x-3 top-0 -z-20 h-72 rounded-full blur-sm"
        style={{ opacity: glowOpacity }}
      />

      <div className="arcana-gallery-wall absolute inset-0 -z-30 rounded-sm border border-border" />
      <div className="arcana-gallery-rail absolute inset-x-2 top-[6.2rem] -z-10 h-px" />
      <div className="arcana-gallery-rail absolute inset-x-2 top-[11.2rem] -z-10 h-px opacity-70" />

      <motion.div
        aria-hidden="true"
        className="arcana-gallery-label absolute bottom-4 left-4 z-20 w-44 rounded-sm border border-border py-3 pl-5 pr-3 text-xs leading-5 text-foreground/72"
        style={{ x: eyeX, y: eyeY }}
      >
        <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-primary">
          Формула
        </span>
        <span className="mt-2 block font-mono text-foreground">29 + 07 + 1996</span>
        <span className="mt-1 block font-mono text-foreground/82">= XXI</span>
      </motion.div>

      <div className="absolute bottom-8 right-6 z-10 h-36 w-24 rounded-sm border border-border bg-card p-1.5 shadow-[0_16px_34px_rgba(24,28,34,0.16)]">
        <Image
          src="/svg/card-back.svg"
          alt="Рубашка карти Код Аркану"
          width={720}
          height={1080}
          loading="eager"
          className="size-full rounded-sm object-cover grayscale-[0.35]"
        />
      </div>

      <div className="absolute left-1/2 top-6 h-56 w-full max-w-[22rem] -translate-x-1/2 sm:h-64">
        {previewCards.map((card, index) => (
          <div
            key={card.src}
            className={cn(
              'arcana-card-frame absolute aspect-[620/1080] w-24 overflow-hidden rounded-sm border border-border bg-card p-1.5 sm:w-32',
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
              className="size-full rounded-sm object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
