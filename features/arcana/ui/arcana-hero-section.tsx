'use client';

import Image from 'next/image';

import { motion, useReducedMotion } from 'motion/react';

import { majorArcana } from '../shared/model/common/major-arcana.config';
import type { MajorArcanConfig } from '../shared/model/common/major-arcan.types';
import { ArcanaCalculator } from './arcana-calculator';

const leftWall = [
  majorArcana[1],
  majorArcana[2],
  majorArcana[3],
  majorArcana[5],
  majorArcana[9],
] as MajorArcanConfig[];

const rightWall = [
  majorArcana[21],
  majorArcana[17],
  majorArcana[19],
  majorArcana[18],
  majorArcana[20],
] as MajorArcanConfig[];

const arcanaEase = [0.16, 1, 0.3, 1] as const;

export function ArcanaHeroSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative isolate min-h-svh overflow-hidden border-b border-[#dccfb9] bg-[#f7f1e7] text-[#25283a]">
      <CorridorDepth />

      <header className="fixed inset-x-0 top-0 z-50 border-b border-[#dccfb9]/70 bg-[#fbf6eb]/82 px-4 py-3 text-[#25283a] shadow-[0_10px_32px_rgba(151,113,54,0.10)] backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full border border-[#c8ad7d] bg-white/72 text-[#b98b3f] shadow-[0_10px_28px_rgba(151,113,54,0.16)]">
              ◉
            </span>
            <div>
              <p className="text-2xl font-semibold leading-none tracking-[-0.03em] text-[#25283a] sm:text-3xl">
                Код Аркану
              </p>
              <p className="mt-1 hidden text-xs font-semibold uppercase tracking-[0.22em] text-[#9a7c4a] sm:block">
                твій шлях • твій код • твій аркан
              </p>
            </div>
          </div>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-[#5f6170] lg:flex">
            <a href="#calculator" className="transition hover:text-[#25283a]">
              Дата
            </a>
            <a href="#how-it-works" className="transition hover:text-[#25283a]">
              Як працює
            </a>
            <a href="#how-it-works" className="transition hover:text-[#25283a]">
              Аркани
            </a>
          </nav>
          <a
            href="#calculator"
            className="rounded-full border border-[#c8ad7d] bg-white/70 px-4 py-2.5 text-sm font-semibold text-[#25283a] shadow-[0_10px_24px_rgba(151,113,54,0.12)] transition hover:bg-white sm:px-5"
          >
            Почати
          </a>
        </div>
      </header>

      <DecorativeWall exhibits={leftWall} side="left" />
      <DecorativeWall exhibits={rightWall} side="right" />

      <div className="relative z-20 mx-auto flex min-h-svh w-full max-w-7xl flex-col items-center justify-center px-4 pb-10 pt-24 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-3xl text-center"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: arcanaEase }}
        >
          <div className="mx-auto mb-4 flex w-fit items-center gap-5 text-[#c49a56]">
            <span className="h-px w-28 bg-gradient-to-r from-transparent to-[#c49a56]" />
            <span className="text-xs font-semibold uppercase tracking-[0.34em]">
              Персональний розрахунок
            </span>
            <span className="h-px w-28 bg-gradient-to-l from-transparent to-[#c49a56]" />
          </div>

          <h1 className="text-5xl font-semibold leading-[0.92] tracking-[-0.04em] text-[#262a3f] sm:text-7xl lg:text-8xl">
            Обери дату народження
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base font-medium leading-7 text-[#68616a] sm:text-lg">
            Введи дату народження, щоб отримати свій Старший Аркан, коротке тлумачення і повний
            розбір за формулою.
          </p>
        </motion.div>

        <motion.div
          id="calculator"
          className="relative mt-8 w-full max-w-3xl scroll-mt-28"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.72, delay: 0.08, ease: arcanaEase }}
        >
          <div className="absolute inset-x-[-3rem] top-1/2 -z-10 h-28 -translate-y-1/2 rounded-full bg-[#f9f1de]/80 blur-2xl" />
          <ArcanaCalculator variant="corridor" />
        </motion.div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-40 bg-gradient-to-t from-[#f7f1e7] via-[#f7f1e7]/78 to-transparent" />
    </section>
  );
}

function CorridorDepth() {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.95),rgba(247,241,231,0.72)_34%,rgba(229,218,198,0.54)_100%)]" />
      <div className="absolute left-1/2 top-0 h-full w-[72rem] -translate-x-1/2 bg-[linear-gradient(90deg,rgba(201,178,139,0.42),transparent_18%,transparent_82%,rgba(201,178,139,0.42))]" />
      <div className="absolute left-1/2 top-[8%] h-[58%] w-[76rem] -translate-x-1/2 rounded-b-[50%] border-x border-t border-white/82 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.86),transparent_70%)] shadow-[0_0_80px_rgba(255,255,255,0.72)_inset]" />
      <div className="absolute left-1/2 top-[4%] h-[72%] w-[46rem] -translate-x-1/2 rounded-b-[50%] border-x border-white/72 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.76)_48%,transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-[46%] bg-[linear-gradient(90deg,rgba(183,163,132,0.36)_0_1px,transparent_1px),linear-gradient(180deg,rgba(255,255,255,0.62),rgba(218,204,181,0.58))] bg-[length:7.4rem_100%,auto]" />
      <div className="absolute bottom-0 left-1/2 h-[46%] w-[48rem] -translate-x-1/2 bg-[linear-gradient(115deg,transparent_0_49.7%,rgba(176,151,111,0.36)_50%,transparent_50.3%),linear-gradient(65deg,transparent_0_49.7%,rgba(176,151,111,0.36)_50%,transparent_50.3%)]" />
      <div className="absolute left-0 top-0 h-full w-[34%] bg-[linear-gradient(105deg,rgba(188,169,142,0.5),rgba(255,255,255,0.58)_38%,transparent_78%)]" />
      <div className="absolute right-0 top-0 h-full w-[34%] bg-[linear-gradient(255deg,rgba(188,169,142,0.5),rgba(255,255,255,0.58)_38%,transparent_78%)]" />
      <div className="absolute left-[9%] top-0 h-full w-16 rotate-[12deg] bg-white/62 blur-md" />
      <div className="absolute right-[9%] top-0 h-full w-16 rotate-[-12deg] bg-white/62 blur-md" />
    </div>
  );
}

function DecorativeWall({
  exhibits,
  side,
}: {
  exhibits: MajorArcanConfig[];
  side: 'left' | 'right';
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-[15%] z-10 hidden h-[62%] w-[38rem] lg:block"
      data-side={side}
      style={{
        left: side === 'left' ? '-8rem' : undefined,
        right: side === 'right' ? '-8rem' : undefined,
        perspective: '1200px',
      }}
    >
      {exhibits.map((exhibit, index) => {
        const depth = index / Math.max(exhibits.length - 1, 1);
        const scale = 1 - depth * 0.42;
        const y = 2 + depth * 36;
        const x = depth * 19;
        const zIndex = exhibits.length - index;

        return (
          <div
            key={exhibit.number}
            className="absolute top-0 aspect-[620/1080] w-40 rounded-[1.1rem] border border-[#dcc59a] bg-[#fffaf0] p-2 shadow-[0_22px_45px_rgba(128,97,57,0.22)] xl:w-48"
            style={{
              zIndex,
              transform:
                side === 'left'
                  ? `translate(${x}rem, ${y}rem) scale(${scale}) rotateY(58deg)`
                  : `translate(-${x}rem, ${y}rem) scale(${scale}) rotateY(-58deg)`,
              transformOrigin: side === 'left' ? 'left center' : 'right center',
              left: side === 'left' ? 0 : undefined,
              right: side === 'right' ? 0 : undefined,
              opacity: 1 - depth * 0.38,
              filter: depth > 0.55 ? 'blur(1px)' : undefined,
            }}
          >
            <div className="grid h-full rounded-[0.85rem] border border-[#d8bd87] bg-[#fdf6e9] p-2">
              <p className="text-center text-xl font-semibold leading-none text-[#6d5731]">
                {exhibit.roman}
              </p>
              <div className="mt-2 overflow-hidden rounded-[0.55rem] border border-[#d8bd87]">
                <Image
                  src={exhibit.image.src}
                  alt=""
                  width={620}
                  height={1080}
                  sizes="12rem"
                  className="size-full object-cover"
                />
              </div>
              <p className="mt-2 truncate text-center text-sm font-semibold uppercase tracking-[0.08em] text-[#6d5731]">
                {exhibit.title}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
