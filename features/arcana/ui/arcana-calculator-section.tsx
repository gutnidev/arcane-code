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
      <div aria-hidden="true" className="arcana-desk-edge absolute inset-x-0 bottom-0 -z-20 h-28" />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-2.4rem] top-8 hidden aspect-[620/1080] w-28 rotate-[10deg] overflow-hidden rounded-lg border border-border bg-card p-1.5 opacity-35 shadow-[0_18px_38px_rgba(32,24,20,0.22)] sm:block lg:right-[calc(50%-38rem)] lg:w-36"
        style={{ y: cardY }}
      >
        <Image
          src="/images/arcan/01-mah.jpg"
          alt=""
          width={620}
          height={1080}
          aria-hidden="true"
          sizes="9rem"
          className="size-full rounded-md object-cover"
        />
      </motion.div>

      <motion.div
        className="mx-auto grid w-full max-w-6xl gap-7 lg:grid-cols-[0.8fr_1.1fr] lg:items-center"
        style={{ y: noteY }}
      >
        <div className="arcana-paper-note rounded-lg border border-border bg-card p-5 sm:p-6">
          <p className="text-sm font-semibold text-primary">Калькулятор</p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
            Збери дату як особистий код
          </h2>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            День, місяць і рік стають трьома картками на столі. Ми складемо цифри, зведемо число до
            діапазону Старших Арканів і покажемо прозору формулу.
          </p>
          <div className="mt-5 grid gap-2 text-sm text-muted-foreground">
            <p className="rounded-md border border-border bg-background/55 px-3 py-2">
              Приклад: <span className="font-mono font-semibold text-foreground">29.07.1996</span>
            </p>
            <p className="rounded-md border border-border bg-background/55 px-3 py-2">
              Після розрахунку відкриється короткий результат і повний розбір за 210 грн.
            </p>
          </div>
        </div>

        <ArcanaCalculator />
      </motion.div>
    </section>
  );
}
