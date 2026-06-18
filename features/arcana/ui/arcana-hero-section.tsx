'use client';

import Image from 'next/image';
import type { MouseEvent } from 'react';

import { motion, useReducedMotion } from 'motion/react';

import { ArcanaCardVisual } from './arcana-card-visual';

const heroHighlights = ['2 хвилини', '22 Старші Аркани', 'Повний розбір за 210 грн'];
const arcanaEase = [0.16, 1, 0.3, 1] as const;

export function ArcanaHeroSection() {
  const shouldReduceMotion = useReducedMotion();
  const copyInitial = shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 };
  const copyAnimate = shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 };
  const cardInitial = shouldReduceMotion ? { opacity: 0 } : { opacity: 0, rotate: -2, y: 18 };
  const cardAnimate = shouldReduceMotion ? { opacity: 1 } : { opacity: 1, rotate: 0, y: 0 };
  const ctaHover = shouldReduceMotion ? undefined : { y: -2 };
  const ctaTap = shouldReduceMotion ? undefined : { y: 0, scale: 0.99 };

  function handleSectionLinkClick(event: MouseEvent<HTMLAnchorElement>, sectionId: string) {
    event.preventDefault();

    document.getElementById(sectionId)?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });

    window.history.pushState(null, '', `#${sectionId}`);
  }

  return (
    <section className="relative isolate overflow-hidden border-b border-border px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <div aria-hidden="true" className="arcana-hero-surface absolute inset-0 -z-20" />
      <div
        aria-hidden="true"
        className="arcana-desk-edge absolute inset-x-0 bottom-0 -z-10 hidden h-24 lg:block"
      />
      <Image
        src="/svg/frames/section-divider.svg"
        alt=""
        width={900}
        height={120}
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-7 -z-10 h-auto w-[34rem] opacity-10"
        priority
      />

      <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,0.94fr)_minmax(22rem,0.78fr)] lg:items-center">
        <motion.div
          className="space-y-6"
          initial={copyInitial}
          animate={copyAnimate}
          transition={{ duration: 0.58, ease: arcanaEase }}
        >
          <div className="inline-flex w-fit items-center gap-2 rounded-md border border-border bg-card/90 px-3 py-2 text-sm font-medium text-foreground/78 shadow-[0_12px_26px_rgba(32,24,20,0.12)]">
            <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
            Символічний розбір за датою народження
          </div>

          <div className="max-w-3xl space-y-4">
            <h1 className="text-4xl font-semibold leading-[1.03] text-foreground sm:text-5xl lg:text-6xl">
              Код Аркану на твоєму столі
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Збери дату народження як особистий код, відкрий свій Старший Аркан і отримай мʼякий
              символічний розбір для саморефлексії.
            </p>
          </div>

          <div className="grid gap-3 xs:grid-cols-2">
            <motion.a
              href="#calculator"
              className="arcana-primary-glow inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 text-center text-sm font-semibold text-primary-foreground transition hover:bg-accent hover:text-accent-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              onClick={(event) => handleSectionLinkClick(event, 'calculator')}
              whileHover={ctaHover}
              whileTap={ctaTap}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            >
              Зібрати дату
            </motion.a>
            <motion.a
              href="#how-it-works"
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-border bg-card/70 px-5 text-center text-sm font-semibold text-foreground transition hover:border-primary/70 hover:bg-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              onClick={(event) => handleSectionLinkClick(event, 'how-it-works')}
              whileHover={ctaHover}
              whileTap={ctaTap}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            >
              Як працює формула
            </motion.a>
          </div>

          <ul className="grid gap-2 text-xs text-foreground/80 xs:grid-cols-3 sm:max-w-xl sm:text-sm lg:max-w-2xl">
            {heroHighlights.map((highlight) => (
              <li
                key={highlight}
                className="flex min-h-10 items-center justify-center rounded-md border border-primary/35 bg-card/92 px-3 py-1.5 text-center font-semibold shadow-[0_8px_18px_rgba(32,24,20,0.08)]"
              >
                {highlight}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          className="mx-auto w-full max-w-[26rem]"
          initial={cardInitial}
          animate={cardAnimate}
          transition={{ duration: 0.74, delay: 0.08, ease: arcanaEase }}
        >
          <ArcanaCardVisual priority />
          <p className="mx-auto mt-3 max-w-sm rounded-md border border-primary/30 bg-card/92 px-3 py-2 text-center text-xs font-medium leading-5 text-foreground/78 shadow-[0_8px_18px_rgba(32,24,20,0.08)] sm:text-sm">
            Карти, формула і результат залишаються на одній зрозумілій траєкторії.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
