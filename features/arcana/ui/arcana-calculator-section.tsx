'use client';

import Image from 'next/image';
import { useRef } from 'react';

import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';

import { ArcanaCalculator } from './arcana-calculator';

type DecorativeArcanaCard = {
  className: string;
  fromRotate: number;
  fromY: number;
  src: string;
  toRotate: number;
  toY: number;
};

const decorativeArcanaCards: readonly DecorativeArcanaCard[] = [
  {
    src: '/images/arcan/17-star.jpg',
    className: 'left-[-3.2rem] top-[7rem] w-24 sm:left-[4%] sm:top-[5rem] sm:w-32 lg:w-40',
    fromY: 52,
    toY: -18,
    fromRotate: -24,
    toRotate: -11,
  },
  {
    src: '/images/arcan/18-moon.jpg',
    className:
      'right-[-3.5rem] top-[4.5rem] w-28 sm:right-[7%] sm:top-[5.5rem] sm:w-36 lg:right-[9%] lg:w-44',
    fromY: 38,
    toY: -22,
    fromRotate: 22,
    toRotate: 9,
  },
  {
    src: '/images/arcan/21-world.jpg',
    className:
      'bottom-[2.8rem] left-[3%] hidden w-28 sm:block sm:w-36 lg:bottom-[5rem] lg:left-[12%] lg:w-44',
    fromY: 34,
    toY: -14,
    fromRotate: 15,
    toRotate: 6,
  },
  {
    src: '/images/arcan/01-mah.jpg',
    className:
      'bottom-[3rem] right-[2%] hidden w-28 md:block lg:bottom-[4.5rem] lg:right-[14%] lg:w-40',
    fromY: 46,
    toY: -16,
    fromRotate: -8,
    toRotate: -17,
  },
];

export function ArcanaCalculatorSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const contentY = useTransform(
    scrollYProgress,
    [0, 0.35, 1],
    reduceMotion ? [0, 0, 0] : [28, 0, -8],
  );
  const contentOpacity = useTransform(scrollYProgress, [0, 0.18, 1], [0.74, 1, 1]);
  const burstScale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    reduceMotion ? [1, 1, 1] : [0.82, 1, 1.08],
  );

  return (
    <section
      id="calculator"
      ref={sectionRef}
      className="arcana-section-surface relative isolate flex min-h-svh items-center overflow-hidden border-b border-border px-4 py-12 sm:px-6 lg:px-8"
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -right-44 top-8 -z-20 size-72 opacity-20 sm:size-96 lg:right-[calc(50%-44rem)]"
        style={{ scale: burstScale }}
      >
        <Image
          src="/svg/effects/gold-radial-burst.svg"
          alt=""
          width={900}
          height={900}
          className="size-full"
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,transparent_0,transparent_14rem,var(--background)_68%)] opacity-75" />
        {decorativeArcanaCards.map((card, index) => (
          <AnimatedArcanaCard
            key={card.src}
            card={card}
            index={index}
            reduceMotion={reduceMotion}
            scrollYProgress={scrollYProgress}
          />
        ))}
      </div>

      <motion.div
        className="mx-auto grid w-full max-w-6xl gap-7 lg:grid-cols-[0.9fr_1.1fr] lg:items-center"
        style={{ opacity: contentOpacity, y: contentY }}
      >
        <div className="max-w-xl space-y-4">
          <p className="text-sm font-semibold text-primary">Калькулятор</p>
          <h2 className="text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
            Введи дату народження
          </h2>
          <p className="text-base leading-7 text-muted-foreground">
            Введи дату у форматі ДД.ММ.РРРР. Ми складемо всі цифри, зведемо число до діапазону
            Старших Арканів і покажемо прозору формулу розрахунку.
          </p>
        </div>

        <ArcanaCalculator />
      </motion.div>
    </section>
  );
}

function AnimatedArcanaCard({
  card,
  index,
  reduceMotion,
  scrollYProgress,
}: {
  card: DecorativeArcanaCard;
  index: number;
  reduceMotion: boolean | null;
  scrollYProgress: MotionValue<number>;
}) {
  const y = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    reduceMotion ? [0, 0, 0] : [card.fromY, 0, card.toY],
  );
  const rotate = useTransform(
    scrollYProgress,
    [0, 0.55, 1],
    reduceMotion
      ? [card.toRotate, card.toRotate, card.toRotate]
      : [card.fromRotate, card.toRotate, card.toRotate],
  );
  const opacity = useTransform(scrollYProgress, [0, 0.22, 0.86, 1], [0.1, 0.34, 0.34, 0.18]);
  const scale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    reduceMotion ? [1, 1, 1] : [0.94 + index * 0.01, 1, 1.02],
  );

  return (
    <motion.div
      className={`absolute aspect-[620/1080] overflow-hidden rounded-lg border border-primary/30 shadow-[0_24px_70px_rgba(0,0,0,0.44)] ${card.className}`}
      style={{ opacity, rotate, scale, y }}
    >
      <Image
        src={card.src}
        alt=""
        width={620}
        height={1080}
        sizes="(min-width: 1024px) 176px, (min-width: 640px) 144px, 112px"
        className="size-full object-cover"
      />
    </motion.div>
  );
}
