'use client';

import Image from 'next/image';
import type { MouseEvent, PointerEvent } from 'react';
import { useCallback, useEffect, useRef } from 'react';
import { animate } from 'motion';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

import { ArcanaCardVisual } from './arcana-card-visual';

const heroHighlights = ['2 хвилини', '22 Старші Аркани', 'Короткий результат'];
const heroVisibleSnapThreshold = 0.4;
const snapAnimationDurationMs = 760;

export function ArcanaHeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const snapInProgressRef = useRef(false);
  const snapSettleTimeoutRef = useRef<number | null>(null);
  const scrollAnimationControlsRef = useRef<{ stop: () => void } | null>(null);
  const previousScrollBehaviorRef = useRef<string | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const cardRotateX = useSpring(useTransform(pointerY, [-1, 1], [4, -4]), {
    stiffness: 90,
    damping: 26,
    mass: 0.8,
  });
  const cardRotateY = useSpring(useTransform(pointerX, [-1, 1], [-5, 5]), {
    stiffness: 90,
    damping: 26,
    mass: 0.8,
  });
  const eyeX = useSpring(useTransform(pointerX, [-1, 1], [-7, 7]), {
    stiffness: 80,
    damping: 24,
    mass: 0.7,
  });
  const eyeY = useSpring(useTransform(pointerY, [-1, 1], [-4, 4]), {
    stiffness: 80,
    damping: 24,
    mass: 0.7,
  });
  const glowOpacity = useSpring(useTransform(pointerX, [-1, 0, 1], [0.34, 0.52, 0.42]), {
    stiffness: 70,
    damping: 28,
  });
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroContentY = useTransform(scrollYProgress, [0, 0.72, 1], [0, -34, -72]);
  const heroContentOpacity = useTransform(scrollYProgress, [0, 0.72, 1], [1, 0.82, 0]);
  const heroCardScale = useTransform(scrollYProgress, [0, 0.65, 1], [1, 1.045, 0.92]);
  const heroCardY = useTransform(scrollYProgress, [0, 1], [0, -46]);
  const copyInitial = shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 };
  const copyAnimate = shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 };
  const cardInitial = shouldReduceMotion ? { opacity: 0 } : { opacity: 0, rotate: -2, y: 22 };
  const cardAnimate = shouldReduceMotion ? { opacity: 1 } : { opacity: 1, rotate: 0, y: 0 };
  const ctaHover = shouldReduceMotion ? undefined : { scale: 1.025, y: -3 };
  const ctaTap = shouldReduceMotion ? undefined : { scale: 0.985, y: 0 };

  const enableInstantProgrammaticScroll = useCallback(() => {
    if (previousScrollBehaviorRef.current !== null) {
      return;
    }

    previousScrollBehaviorRef.current = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
  }, []);

  const restoreProgrammaticScrollBehavior = useCallback(() => {
    if (previousScrollBehaviorRef.current === null) {
      return;
    }

    document.documentElement.style.scrollBehavior = previousScrollBehaviorRef.current;
    previousScrollBehaviorRef.current = null;
  }, []);

  const stopScrollAnimation = useCallback(() => {
    if (scrollAnimationControlsRef.current === null) {
      restoreProgrammaticScrollBehavior();
      return;
    }

    scrollAnimationControlsRef.current.stop();
    scrollAnimationControlsRef.current = null;
    restoreProgrammaticScrollBehavior();
  }, [restoreProgrammaticScrollBehavior]);

  const animateScrollTo = useCallback(
    (top: number) => {
      stopScrollAnimation();
      enableInstantProgrammaticScroll();

      if (shouldReduceMotion) {
        window.scrollTo(0, top);
        restoreProgrammaticScrollBehavior();
        return;
      }

      const startY = window.scrollY;

      if (Math.abs(top - startY) <= 1) {
        window.scrollTo(0, top);
        restoreProgrammaticScrollBehavior();
        return;
      }

      scrollAnimationControlsRef.current = animate(startY, top, {
        duration: snapAnimationDurationMs / 1000,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (latest) => window.scrollTo(0, latest),
        onComplete: () => {
          window.scrollTo(0, top);
          scrollAnimationControlsRef.current = null;
          restoreProgrammaticScrollBehavior();
        },
      });
    },
    [
      enableInstantProgrammaticScroll,
      restoreProgrammaticScrollBehavior,
      shouldReduceMotion,
      stopScrollAnimation,
    ],
  );

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const section = document.getElementById(sectionId);

      if (!section) {
        return;
      }

      const top = window.scrollY + section.getBoundingClientRect().top;

      animateScrollTo(top);
      window.history.pushState(null, '', `#${sectionId}`);
    },
    [animateScrollTo],
  );

  const scrollToHero = useCallback(() => {
    animateScrollTo(0);
    window.history.pushState(null, '', window.location.pathname);
  }, [animateScrollTo]);

  const snapToSection = useCallback(
    (sectionId: 'calculator' | 'hero') => {
      if (snapInProgressRef.current) {
        return;
      }

      if (snapSettleTimeoutRef.current !== null) {
        window.clearTimeout(snapSettleTimeoutRef.current);
        snapSettleTimeoutRef.current = null;
      }

      snapInProgressRef.current = true;
      window.requestAnimationFrame(() => {
        if (sectionId === 'hero') {
          scrollToHero();
          return;
        }

        scrollToSection(sectionId);
      });
      window.setTimeout(
        () => {
          snapInProgressRef.current = false;
        },
        shouldReduceMotion ? 120 : snapAnimationDurationMs + 180,
      );
    },
    [scrollToHero, scrollToSection, shouldReduceMotion],
  );

  const snapToCalculator = useCallback(() => {
    snapToSection('calculator');
  }, [snapToSection]);

  const snapToHero = useCallback(() => {
    snapToSection('hero');
  }, [snapToSection]);

  useEffect(() => {
    const heroElement = heroRef.current;
    const calculatorElement = document.getElementById('calculator');

    if (!heroElement || !calculatorElement) {
      return;
    }

    const currentHeroElement = heroElement;
    const currentCalculatorElement = calculatorElement;
    let lastScrollY = window.scrollY;

    function getHeroEndY() {
      return currentHeroElement.offsetTop + currentHeroElement.offsetHeight;
    }

    function getCalculatorStartY() {
      return window.scrollY + currentCalculatorElement.getBoundingClientRect().top;
    }

    function isInHeroSnapZone() {
      return window.scrollY < getHeroEndY() * 0.96;
    }

    function isHeroVisibleEnoughForSnapUp() {
      const currentScrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const heroEndY = getHeroEndY();
      const visibleHeroHeight = Math.max(0, heroEndY - currentScrollY);

      return visibleHeroHeight / viewportHeight >= heroVisibleSnapThreshold;
    }

    function isBetweenHeroAndCalculator() {
      const currentScrollY = window.scrollY;
      const heroEndY = getHeroEndY();
      const calculatorStartY = getCalculatorStartY();

      return currentScrollY > 4 && currentScrollY < Math.max(heroEndY, calculatorStartY) - 4;
    }

    function handleWheel(event: WheelEvent) {
      const isScrollingDownFromHero = event.deltaY > 0 && isInHeroSnapZone();
      const isScrollingUpToVisibleHero = event.deltaY < 0 && isHeroVisibleEnoughForSnapUp();

      if (!isScrollingDownFromHero && !isScrollingUpToVisibleHero) {
        return;
      }

      event.preventDefault();

      if (snapInProgressRef.current) {
        return;
      }

      if (isScrollingUpToVisibleHero) {
        snapToHero();
        return;
      }

      snapToCalculator();
    }

    function handleScroll() {
      if (snapInProgressRef.current) {
        lastScrollY = window.scrollY;
        return;
      }

      const currentScrollY = window.scrollY;
      const scrollingUp = currentScrollY < lastScrollY;
      const shouldSettleBetweenScreens = isBetweenHeroAndCalculator();

      if (!shouldSettleBetweenScreens) {
        if (snapSettleTimeoutRef.current !== null) {
          window.clearTimeout(snapSettleTimeoutRef.current);
          snapSettleTimeoutRef.current = null;
        }
        lastScrollY = currentScrollY;
        return;
      }

      if (snapSettleTimeoutRef.current !== null) {
        window.clearTimeout(snapSettleTimeoutRef.current);
      }

      snapSettleTimeoutRef.current = window.setTimeout(() => {
        snapSettleTimeoutRef.current = null;
        if (scrollingUp) {
          if (!isHeroVisibleEnoughForSnapUp()) {
            return;
          }

          snapToHero();
          return;
        }

        snapToCalculator();
      }, 180);
      lastScrollY = currentScrollY;
    }

    function handleTouchStart(event: TouchEvent) {
      touchStartYRef.current = event.touches[0]?.clientY ?? null;
    }

    function handleTouchMove(event: TouchEvent) {
      const startY = touchStartYRef.current;
      const currentY = event.touches[0]?.clientY;
      const isSwipeUp = startY !== null && currentY !== undefined && startY - currentY > 4;
      const isSwipeDown = startY !== null && currentY !== undefined && currentY - startY > 4;

      if (
        (!isSwipeUp || !isInHeroSnapZone()) &&
        (!isSwipeDown || !isHeroVisibleEnoughForSnapUp())
      ) {
        return;
      }

      event.preventDefault();

      if (snapInProgressRef.current) {
        return;
      }

      touchStartYRef.current = null;

      if (isSwipeDown) {
        snapToHero();
        return;
      }

      snapToCalculator();
    }

    function handleKeyDown(event: KeyboardEvent) {
      const scrollDownKeys = ['ArrowDown', 'PageDown', ' '];
      const scrollUpKeys = ['ArrowUp', 'PageUp'];
      const isScrollingDownFromHero = scrollDownKeys.includes(event.key) && isInHeroSnapZone();
      const isScrollingUpFromCalculator =
        scrollUpKeys.includes(event.key) && isHeroVisibleEnoughForSnapUp();

      if (!isScrollingDownFromHero && !isScrollingUpFromCalculator) {
        return;
      }

      event.preventDefault();

      if (snapInProgressRef.current) {
        return;
      }

      if (isScrollingUpFromCalculator) {
        snapToHero();
        return;
      }

      snapToCalculator();
    }

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
      if (snapSettleTimeoutRef.current !== null) {
        window.clearTimeout(snapSettleTimeoutRef.current);
      }
      stopScrollAnimation();
    };
  }, [snapToCalculator, snapToHero, stopScrollAnimation]);

  function handleSectionLinkClick(event: MouseEvent<HTMLAnchorElement>, sectionId: string) {
    event.preventDefault();
    scrollToSection(sectionId);
  }

  function handleSectionLinkPointerUp(event: PointerEvent<HTMLAnchorElement>, sectionId: string) {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    scrollToSection(sectionId);
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (shouldReduceMotion) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width - 0.5) * 2);
    pointerY.set(((event.clientY - rect.top) / rect.height - 0.5) * 2);
  }

  function handlePointerLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <section
      ref={heroRef}
      className="relative isolate min-h-svh overflow-hidden border-b border-border"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div aria-hidden="true" className="arcana-hero-surface absolute inset-0 -z-10" />
      <motion.div
        aria-hidden="true"
        className="absolute -right-28 top-6 -z-10 size-72 opacity-10 sm:size-96"
        animate={
          shouldReduceMotion ? undefined : { rotate: [0, -1.5, 0], x: [0, -12, 0], y: [0, 8, 0] }
        }
        transition={{ duration: 14, ease: 'easeInOut', repeat: Infinity }}
      >
        <Image
          src="/svg/symbols/glyph-lines.svg"
          alt=""
          width={480}
          height={480}
          aria-hidden="true"
          className="size-full"
        />
      </motion.div>
      <motion.div
        aria-hidden="true"
        className="absolute left-4 top-24 -z-10 size-12 opacity-20 sm:left-10 sm:size-16 lg:left-[calc(50%-32rem)]"
        animate={
          shouldReduceMotion ? undefined : { rotate: [0, 2, 0], x: [0, 7, 0], y: [0, -10, 0] }
        }
        transition={{ duration: 8, ease: 'easeInOut', repeat: Infinity }}
      >
        <Image
          src="/svg/symbols/crescent-moon.svg"
          alt=""
          width={120}
          height={120}
          aria-hidden="true"
          loading="eager"
          className="size-full"
        />
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-28 bg-gradient-to-b from-transparent via-background/35 to-background"
        style={{ opacity: heroContentOpacity }}
      />

      <div className="mx-auto grid min-h-svh w-full max-w-6xl content-center gap-4 px-4 py-5 sm:gap-5 sm:px-6 sm:py-8 md:grid-cols-[minmax(0,1fr)_minmax(250px,0.56fr)] md:items-center lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 lg:px-8 lg:py-12">
        <motion.div
          className="z-10 flex flex-col gap-5 sm:gap-6"
          initial={copyInitial}
          animate={copyAnimate}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          style={shouldReduceMotion ? undefined : { y: heroContentY, opacity: heroContentOpacity }}
        >
          <div className="flex w-fit items-center gap-2 rounded-lg border border-border bg-card/70 px-3 py-2 text-sm text-primary shadow-[0_0_28px_rgba(226,178,84,0.08)] backdrop-blur">
            <Image src="/svg/symbols/star-8.svg" alt="" width={18} height={18} aria-hidden="true" />
            <span>Символічний розбір за датою народження</span>
          </div>

          <div className="space-y-4">
            <h1 className="max-w-3xl text-3xl font-semibold leading-tight text-foreground sm:text-5xl lg:text-6xl">
              Розкрий свій особистий Код Аркану
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Введи дату народження й отримай персональний Старший Аркан: короткий результат,
              символічний розбір сильних сторін і мʼяке запрошення до саморефлексії без категоричних
              прогнозів.
            </p>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 xs:grid-cols-2">
              <motion.a
                href="#calculator"
                className="arcana-primary-glow inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 text-center text-sm font-semibold text-primary-foreground transition hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                onClick={(event) => handleSectionLinkClick(event, 'calculator')}
                onPointerUp={(event) => handleSectionLinkPointerUp(event, 'calculator')}
                whileHover={ctaHover}
                whileTap={ctaTap}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              >
                Розрахувати Аркан
              </motion.a>
              <motion.a
                href="#how-it-works"
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-border px-5 text-center text-sm font-semibold text-foreground transition hover:border-primary/70 hover:bg-secondary/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                onClick={(event) => handleSectionLinkClick(event, 'how-it-works')}
                onPointerUp={(event) => handleSectionLinkPointerUp(event, 'how-it-works')}
                whileHover={ctaHover}
                whileTap={ctaTap}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              >
                Як це працює
              </motion.a>
            </div>

            <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground sm:text-sm">
              {heroHighlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-center gap-3 before:size-1 before:rounded-full before:bg-primary/75 first:before:hidden"
                >
                  {highlight}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        <div className="z-10 mx-auto w-full max-w-[min(58vw,250px)] sm:max-w-[min(38vw,248px)] md:max-w-[300px] lg:max-w-none">
          <motion.div
            initial={cardInitial}
            animate={cardAnimate}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
            style={
              shouldReduceMotion
                ? undefined
                : {
                    rotateX: cardRotateX,
                    rotateY: cardRotateY,
                    scale: heroCardScale,
                    transformPerspective: 900,
                    y: heroCardY,
                  }
            }
          >
            <ArcanaCardVisual
              eyeX={shouldReduceMotion ? undefined : eyeX}
              eyeY={shouldReduceMotion ? undefined : eyeY}
              glowOpacity={shouldReduceMotion ? undefined : glowOpacity}
              priority
            />
          </motion.div>
          <p className="mt-3 hidden text-center text-xs leading-5 text-muted-foreground sm:block">
            Після розрахунку відкриється твоя карта та короткий опис результату.
          </p>
        </div>
      </div>

      <motion.a
        href="#calculator"
        aria-label="Перейти до калькулятора"
        className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 text-primary/80 transition hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:inline-flex"
        onClick={(event) => handleSectionLinkClick(event, 'calculator')}
        onPointerUp={(event) => handleSectionLinkPointerUp(event, 'calculator')}
        animate={shouldReduceMotion ? undefined : { opacity: [0.58, 1, 0.58], y: [0, 6, 0] }}
        transition={{ duration: 1.8, ease: 'easeInOut', repeat: Infinity }}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
      >
        <span
          aria-hidden="true"
          className="arcana-scroll-cue-icon relative block size-7 rounded-full border border-primary/45"
        />
      </motion.a>
    </section>
  );
}
