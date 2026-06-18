'use client';

import Image from 'next/image';
import { useRef } from 'react';

import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

import { ArcanaCalculator } from './arcana-calculator';

export function ArcanaCalculatorSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const noteY = useTransform(scrollYProgress, [0, 0.45, 1], reduceMotion ? [0, 0, 0] : [18, 0, -8]);
  const cardY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [18, -18]);

  return (
    <section
      id="calculator"
      ref={sectionRef}
      className="arcana-section-surface relative isolate overflow-hidden border-b border-border px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16"
    >
      <div
        aria-hidden="true"
        className="arcana-gallery-rail absolute inset-x-0 top-10 -z-20 h-px"
      />
      <div
        aria-hidden="true"
        className="arcana-gallery-rail absolute inset-x-0 bottom-10 -z-20 h-px opacity-70"
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-2.4rem] top-8 hidden aspect-[620/1080] w-28 overflow-hidden rounded-sm border border-border bg-card p-1.5 opacity-35 shadow-[0_18px_38px_rgba(24,28,34,0.16)] sm:block lg:right-[calc(50%-38rem)] lg:w-36"
        style={{ y: cardY }}
      >
        <Image
          src="/images/arcan/01-mah.jpg"
          alt=""
          width={620}
          height={1080}
          aria-hidden="true"
          sizes="9rem"
          className="size-full rounded-sm object-cover grayscale-[0.2]"
        />
      </motion.div>

      <motion.div
        className="mx-auto grid w-full max-w-6xl gap-7 lg:grid-cols-[0.8fr_1.1fr] lg:items-center"
        style={{ y: noteY }}
      >
        <div className="arcana-gallery-label rounded-sm border border-border bg-card py-5 pl-6 pr-5 sm:py-6 sm:pl-7 sm:pr-6">
          <p className="text-sm font-semibold text-primary">Розрахунок Аркану</p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
            Введи дату народження
          </h2>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            День, місяць і рік стають основою розрахунку. Ми складемо цифри, зведемо число до
            діапазону Старших Арканів і покажемо прозору формулу.
          </p>
          <div className="mt-5 grid gap-2 text-sm text-muted-foreground">
            <p className="rounded-sm border border-border bg-background/55 px-3 py-2">
              Приклад: <span className="font-mono font-semibold text-foreground">29.07.1996</span>
            </p>
            <p className="rounded-sm border border-border bg-background/55 px-3 py-2">
              Після розрахунку відкриється короткий результат і повний розбір за 210 грн.
            </p>
          </div>
        </div>

        <ArcanaCalculator />
      </motion.div>
    </section>
  );
}
