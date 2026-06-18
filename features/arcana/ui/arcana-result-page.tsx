'use client';

import Image from 'next/image';
import Link from 'next/link';
import { type ReactNode, useEffect, useRef, useState } from 'react';

import {
  ArrowLeft,
  BookOpenText,
  Calculator,
  CheckCircle2,
  Compass,
  Copy,
  Layers3,
  LoaderCircle,
  LockKeyhole,
  Share2,
  Stamp,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import {
  arcanaLastCalculationStorageKey,
  arcanaPaidResultsStorageKey,
} from '../shared/model/common/arcana-session-storage.constant';
import { calculateMajorArcanByDate } from '../shared/model/common/calculate-major-arcan-by-date.util';
import type {
  ArcanBlockId,
  ArcanTextBlock,
  MajorArcanCalculationBreakdown,
  MajorArcanConfig,
  StoredMajorArcanCalculation,
} from '../shared/model/common/major-arcan.types';

type ArcanaResultPageProps = {
  arcan: MajorArcanConfig | null;
  calculationId?: string | null;
};

const lockedPreviewItems = [
  'Сильні сторони',
  'Виклики',
  'Кабалістичний ключ',
  'Тіньові прояви',
  'Розрахунок по кроках',
];

const paymentPreviewItems = [
  {
    title: 'Глибокий опис Аркану',
    description: 'Повний текст без обрізання, з головними сенсами та мʼякими підказками.',
  },
  {
    title: 'Сильні сторони та виклики',
    description: 'Що підтримує твій символічний код і де варто бути уважнішою до себе.',
  },
  {
    title: 'Формула розрахунку',
    description: 'Прозора формула дати народження, суми цифр і фінального Аркану.',
  },
];

const fullResultBlockLabels: Partial<Record<ArcanBlockId, string>> = {
  overview: 'Огляд',
  'explore-senses': 'Сенси',
  'explore-aspects': 'Аспекти',
  'explore-archetype': 'Архетип',
  'spread-meaning': 'Значення в розкладі',
  'destructive-aspects': 'Тіньові прояви',
};

const fullResultBlockOrder: ArcanBlockId[] = [
  'overview',
  'explore-senses',
  'explore-aspects',
  'explore-archetype',
  'spread-meaning',
  'destructive-aspects',
];

const arcanaEase = [0.16, 1, 0.3, 1] as const;
const mockPaymentDelayMs = 920;
const revealOverlayDurationMs = 760;

type MockPaymentState = 'idle' | 'processing' | 'ready';

export function ArcanaResultPage({ arcan, calculationId }: ArcanaResultPageProps) {
  const shouldReduceMotion = useReducedMotion();
  const fullResultRef = useRef<HTMLElement | null>(null);
  const paymentTimeoutRef = useRef<number | null>(null);
  const revealTimeoutRef = useRef<number | null>(null);
  const [hasStoredCalculation, setHasStoredCalculation] = useState(false);
  const [isCardRevealed, setIsCardRevealed] = useState(Boolean(shouldReduceMotion));
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [mockPaymentState, setMockPaymentState] = useState<MockPaymentState>('idle');
  const [isPaidResult, setIsPaidResult] = useState(false);
  const [isFullResultRevealed, setIsFullResultRevealed] = useState(false);
  const [isRevealOverlayVisible, setIsRevealOverlayVisible] = useState(false);
  const [calculationBreakdown, setCalculationBreakdown] =
    useState<MajorArcanCalculationBreakdown | null>(null);

  useEffect(() => {
    if (!arcan) {
      return;
    }

    const resolvedCalculationId = calculationId ?? getStoredCalculationIdForArcan(arcan.number);
    const hasPaidResult = resolvedCalculationId
      ? hasStoredPaidResult(resolvedCalculationId)
      : false;

    setHasStoredCalculation(hasMatchingStoredCalculation(arcan.number));
    setIsPaidResult(hasPaidResult);
    setIsFullResultRevealed(hasPaidResult);
    setCalculationBreakdown(resolveCalculationBreakdown(arcan.number, calculationId));
  }, [arcan, calculationId]);

  useEffect(() => {
    if (!arcan) {
      return;
    }

    if (shouldReduceMotion) {
      setIsCardRevealed(true);
      return;
    }

    setIsCardRevealed(false);

    const revealTimeout = window.setTimeout(() => {
      setIsCardRevealed(true);
    }, 180);

    return () => {
      window.clearTimeout(revealTimeout);
    };
  }, [arcan, shouldReduceMotion]);

  useEffect(() => {
    return () => {
      if (paymentTimeoutRef.current !== null) {
        window.clearTimeout(paymentTimeoutRef.current);
      }

      if (revealTimeoutRef.current !== null) {
        window.clearTimeout(revealTimeoutRef.current);
      }
    };
  }, []);

  if (!arcan) {
    return <ArcanaResultEmptyState />;
  }

  const keywords = arcan.keywords.slice(0, 3);
  const entry = createEntryMotion(shouldReduceMotion);
  const cardEntry = createCardMotion(shouldReduceMotion);
  const resolvedCalculationId = calculationId ?? getStoredCalculationIdForArcan(arcan.number);
  const fullResultBlocks = getFullResultBlocks(arcan.blocks);

  function openMockPayment() {
    if (isPaidResult) {
      scrollToFullResult();
      return;
    }

    if (paymentTimeoutRef.current !== null) {
      window.clearTimeout(paymentTimeoutRef.current);
      paymentTimeoutRef.current = null;
    }

    setMockPaymentState('idle');
    setIsPaymentDialogOpen(true);
  }

  function startMockPayment() {
    if (paymentTimeoutRef.current !== null) {
      window.clearTimeout(paymentTimeoutRef.current);
      paymentTimeoutRef.current = null;
    }

    setMockPaymentState(shouldReduceMotion ? 'ready' : 'processing');

    if (shouldReduceMotion) {
      return;
    }

    paymentTimeoutRef.current = window.setTimeout(() => {
      setMockPaymentState('ready');
      paymentTimeoutRef.current = null;
    }, mockPaymentDelayMs);
  }

  function handlePaymentDialogOpenChange(open: boolean) {
    setIsPaymentDialogOpen(open);

    if (!open) {
      if (paymentTimeoutRef.current !== null) {
        window.clearTimeout(paymentTimeoutRef.current);
        paymentTimeoutRef.current = null;
      }

      setMockPaymentState('idle');
    }
  }

  function revealFullResult() {
    if (resolvedCalculationId) {
      persistPaidResult(resolvedCalculationId);
    }

    setIsPaymentDialogOpen(false);
    setMockPaymentState('idle');
    setIsPaidResult(true);
    setIsFullResultRevealed(true);
    setIsRevealOverlayVisible(!shouldReduceMotion);

    scrollToFullResult();

    if (shouldReduceMotion) {
      return;
    }

    if (revealTimeoutRef.current !== null) {
      window.clearTimeout(revealTimeoutRef.current);
    }

    revealTimeoutRef.current = window.setTimeout(() => {
      setIsRevealOverlayVisible(false);
      revealTimeoutRef.current = null;
    }, revealOverlayDurationMs);
  }

  function scrollToFullResult() {
    window.requestAnimationFrame(() => {
      fullResultRef.current?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
    });
  }

  return (
    <main className="arcana-page-surface min-h-svh overflow-x-hidden bg-background pb-28 text-foreground lg:pb-0">
      <RevealOverlay
        arcan={arcan}
        isVisible={isRevealOverlayVisible}
        shouldReduceMotion={shouldReduceMotion}
      />

      <motion.section
        className="relative isolate overflow-hidden px-4 py-5 sm:px-6 lg:px-8 lg:py-8"
        initial="hidden"
        animate="visible"
      >
        <div aria-hidden="true" className="arcana-gallery-wall absolute inset-0 -z-20" />
        <div
          aria-hidden="true"
          className="arcana-gallery-rail absolute inset-x-0 top-20 -z-10 h-px"
        />
        <div
          aria-hidden="true"
          className="arcana-gallery-rail absolute inset-x-0 bottom-20 -z-10 hidden h-px lg:block"
        />

        <div className="mx-auto grid w-full max-w-6xl gap-7 py-4 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,0.88fr)_minmax(19rem,0.7fr)] lg:items-center lg:py-0">
          <div className="space-y-5 lg:space-y-6">
            <motion.div {...entry(0)}>
              <Link
                href="/#calculator"
                className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-border bg-card/86 px-3 py-2.5 text-sm font-medium leading-6 text-foreground/80 transition hover:border-primary/65 hover:bg-[#fff8eb] hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Повернутися до розрахунку
              </Link>
            </motion.div>

            <motion.div
              {...entry(0.08)}
              className="arcana-gallery-label rounded-sm border border-border bg-card py-5 pl-6 pr-5 sm:py-6 sm:pl-7 sm:pr-6"
            >
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                <Stamp aria-hidden="true" className="size-4" />
                Результат розраховано
              </p>
              <p className="mt-4 text-sm font-semibold uppercase tracking-[0.28em] text-foreground/65">
                {hasStoredCalculation ? 'Розраховано щойно' : 'Короткий результат'}
              </p>
              <h1 className="mt-3 text-4xl font-semibold leading-[1.05] text-foreground sm:text-5xl lg:text-6xl">
                {arcan.roman} — {arcan.title}
              </h1>
              <p className="mt-3 text-xl font-medium text-primary">{arcan.subtitle}</p>
              <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                {arcan.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {keywords.map((keyword) => (
                  <span
                    key={keyword}
                    className="rounded-sm border border-primary/35 bg-card/90 px-3 py-1.5 text-sm font-medium text-foreground"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.div
              {...entry(0.18)}
              className="hidden max-w-xl rounded-sm border border-primary/35 bg-card/82 p-4 shadow-[0_14px_30px_rgba(24,28,34,0.12)] lg:block"
            >
              <p className="text-sm font-semibold text-primary">
                {isPaidResult ? 'Повний розбір уже відкрито' : 'Відкрити повний розбір'}
              </p>
              <button
                type="button"
                onClick={openMockPayment}
                className="arcana-primary-glow mt-3 flex min-h-14 w-full items-center justify-center rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-secondary hover:text-secondary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {isPaidResult ? 'Перейти до повного розбору' : 'Сплатити 210 грн і відкрити розбір'}
              </button>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {isPaidResult
                  ? 'Доступ до повного розбору вже відкрито для цього браузера.'
                  : 'Це тестова оплата без зовнішнього переказу. Після підтвердження повний розбір відкриється на цій сторінці.'}
              </p>
            </motion.div>
          </div>

          <motion.div
            {...cardEntry(0.14)}
            className="mx-auto w-full max-w-[16rem] xs:max-w-[17rem] sm:max-w-xs lg:max-w-sm"
          >
            <ExhibitResultCard arcan={arcan} isCardRevealed={isCardRevealed} />
          </motion.div>
        </div>
      </motion.section>

      <section
        ref={fullResultRef}
        className="arcana-section-surface border-t border-border px-4 py-10 sm:px-6 lg:px-8"
      >
        {isFullResultRevealed ? (
          <div className="mx-auto w-full max-w-6xl">
            <FullResult
              arcan={arcan}
              blocks={fullResultBlocks}
              breakdown={calculationBreakdown}
              keywords={arcan.keywords}
            />
          </div>
        ) : (
          <motion.div {...entry(0.18)} className="mx-auto w-full max-w-6xl">
            <LockedFullResultPreview />
          </motion.div>
        )}
      </section>

      <section className="arcana-section-surface border-t border-border px-4 py-7 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl text-sm leading-6 text-muted-foreground">
          Цей продукт створений для розваги, саморефлексії та особистого інтересу. Він не є
          психологічною, медичною, фінансовою або юридичною консультацією.
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/94 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-12px_28px_rgba(24,28,34,0.12)] backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={openMockPayment}
          className="arcana-primary-glow flex min-h-14 w-full items-center justify-center rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-secondary hover:text-secondary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {isPaidResult || isFullResultRevealed
            ? 'Перейти до повного розбору'
            : 'Відкрити повний розбір за 210 грн'}
        </button>
      </div>

      <MockPaymentDialog
        isOpen={isPaymentDialogOpen}
        paymentState={mockPaymentState}
        onOpenChange={handlePaymentDialogOpenChange}
        onPay={startMockPayment}
        onReveal={revealFullResult}
      />
    </main>
  );
}

function ExhibitResultCard({
  arcan,
  isCardRevealed,
}: {
  arcan: MajorArcanConfig;
  isCardRevealed: boolean;
}) {
  return (
    <div className="relative pb-12">
      <div
        aria-hidden="true"
        className="arcana-spotlight absolute inset-x-[-4rem] top-[-3rem] -z-20 h-80"
      />
      <div
        aria-hidden="true"
        className="arcana-gallery-rail absolute inset-x-[-2rem] top-10 -z-10 h-px"
      />
      <div
        aria-hidden="true"
        className="arcana-gallery-rail absolute inset-x-[-2rem] bottom-16 -z-10 h-px opacity-70"
      />
      <div className="absolute -left-5 bottom-12 h-32 w-20 rounded-sm border border-border bg-card p-1 shadow-[0_16px_30px_rgba(24,28,34,0.16)]">
        <Image
          src="/svg/card-back.svg"
          alt=""
          width={720}
          height={1080}
          aria-hidden="true"
          loading="eager"
          className="size-full rounded-sm object-cover grayscale-[0.35]"
        />
      </div>
      <div className="arcana-exhibit-frame relative aspect-[620/1080] overflow-hidden rounded-sm border border-border bg-card p-2">
        <Image
          src={arcan.image.src}
          alt={arcan.image.alt}
          width={620}
          height={1080}
          loading="eager"
          sizes="(min-width: 1024px) 24rem, (min-width: 640px) 20rem, 18.5rem"
          className="size-full rounded-sm object-cover"
        />
        <AnimatePresence>
          {!isCardRevealed ? (
            <motion.div
              key="card-back"
              className="absolute inset-2 overflow-hidden rounded-sm bg-card"
              initial={{ opacity: 1, x: 0, rotate: 0 }}
              exit={{ opacity: 0, x: 42, rotate: 4 }}
              transition={{ duration: 0.42, ease: 'easeOut' }}
            >
              <Image
                src="/svg/card-back.svg"
                alt=""
                width={720}
                height={1080}
                aria-hidden="true"
                loading="eager"
                className="size-full object-cover grayscale-[0.35]"
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
      <div className="arcana-gallery-label mx-auto mt-5 max-w-56 rounded-sm border border-border py-3 pl-5 pr-3 text-xs leading-5 text-muted-foreground">
        <span className="block font-semibold uppercase tracking-[0.2em] text-primary">
          Аркан {arcan.roman}
        </span>
        <span className="mt-1 block font-semibold text-foreground">
          {arcan.roman} — {arcan.title}
        </span>
      </div>
    </div>
  );
}

function ArcanaResultEmptyState() {
  return (
    <main className="arcana-page-surface flex min-h-svh items-center px-4 py-12 text-foreground sm:px-6 lg:px-8">
      <section className="arcana-gallery-label mx-auto w-full max-w-xl rounded-sm border border-border py-6 pl-7 pr-6 text-center">
        <p className="text-sm font-semibold text-primary">Результат не знайдено</p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight text-foreground">
          Спочатку розрахуй свій Аркан
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Посилання на результат має містити коректний номер Аркану від 0 до 21.
        </p>
        <Link
          href="/#calculator"
          className="arcana-primary-glow mt-6 inline-flex min-h-12 items-center justify-center rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-secondary hover:text-secondary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Розрахувати Аркан
        </Link>
      </section>
    </main>
  );
}

function LockedFullResultPreview() {
  return (
    <div className="grid gap-6 lg:grid-cols-[0.92fr_0.8fr]">
      <div className="arcana-archive-panel rounded-sm border border-border py-5 pl-6 pr-5 sm:py-6 sm:pl-7 sm:pr-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-primary/35 bg-primary/10 text-primary">
            <LockKeyhole aria-hidden="true" className="size-4" />
          </span>
          <div className="space-y-2">
            <p className="text-sm font-semibold text-primary">Повний розбір готовий</p>
            <h2 className="text-2xl font-semibold leading-tight text-foreground sm:text-3xl">
              Детальні блоки відкриваються після оплати
            </h2>
            <p className="text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
              Після тестової оплати відкриються повний опис Аркану, сильні сторони, виклики та
              формула розрахунку.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {lockedPreviewItems.map((item, index) => (
            <div
              key={item}
              className="relative max-h-36 overflow-y-auto rounded-sm border border-border bg-background/58 p-4 overscroll-contain [scrollbar-gutter:stable]"
            >
              <p className="relative text-sm font-semibold text-foreground">{item}</p>
              <div className="relative mt-3 space-y-2 blur-[3px]">
                <div className="h-2 rounded-full bg-muted-foreground/35" />
                <div className="h-2 w-3/4 rounded-full bg-muted-foreground/25" />
              </div>
              <span className="relative mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                <LockKeyhole aria-hidden="true" className="size-3" />
                Закрито
              </span>
              <span className="sr-only">Блок {index + 1} буде доступний після оплати.</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {paymentPreviewItems.map((item) => (
          <article
            key={item.title}
            className="arcana-panel-surface max-h-36 overflow-y-auto rounded-sm border border-border p-4 overscroll-contain [scrollbar-gutter:stable]"
          >
            <p className="text-base font-semibold text-foreground">{item.title}</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

function FullResult({
  arcan,
  blocks,
  breakdown,
  keywords,
}: {
  arcan: MajorArcanConfig;
  blocks: ArcanTextBlock[];
  breakdown: MajorArcanCalculationBreakdown | null;
  keywords: readonly string[];
}) {
  const shouldReduceMotion = useReducedMotion();
  const fullResultArticleRef = useRef<HTMLElement | null>(null);
  const floatingCardRef = useRef<HTMLElement | null>(null);
  const [floatingCardStartY, setFloatingCardStartY] = useState(0);
  const [floatingCardTravelY, setFloatingCardTravelY] = useState(0);
  const { scrollY } = useScroll();
  const floatingCardY = useSpring(
    useTransform(scrollY, (latestScrollY) => {
      const rawOffset = latestScrollY - floatingCardStartY + 24;

      return Math.min(Math.max(rawOffset, 0), floatingCardTravelY);
    }),
    {
      damping: 28,
      mass: 0.8,
      stiffness: 130,
    },
  );

  useEffect(() => {
    const articleElement = fullResultArticleRef.current;
    const cardElement = floatingCardRef.current;

    if (!articleElement || !cardElement) {
      return;
    }

    function updateFloatingCardTravel() {
      const currentArticleElement = fullResultArticleRef.current;
      const currentCardElement = floatingCardRef.current;

      if (!currentArticleElement || !currentCardElement) {
        setFloatingCardTravelY(0);
        return;
      }

      if (window.matchMedia('(max-width: 1023px)').matches) {
        setFloatingCardStartY(0);
        setFloatingCardTravelY(0);
        return;
      }

      const articleHeight = currentArticleElement.getBoundingClientRect().height;
      const cardHeight = currentCardElement.getBoundingClientRect().height;
      const articleTop = window.scrollY + currentArticleElement.getBoundingClientRect().top;

      setFloatingCardStartY(articleTop);
      setFloatingCardTravelY(Math.max(0, articleHeight - cardHeight));
    }

    updateFloatingCardTravel();

    const resizeObserver = new ResizeObserver(updateFloatingCardTravel);

    resizeObserver.observe(articleElement);
    resizeObserver.observe(cardElement);
    window.addEventListener('resize', updateFloatingCardTravel);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateFloatingCardTravel);
    };
  }, [blocks, breakdown, keywords]);

  return (
    <article
      ref={fullResultArticleRef}
      className="grid gap-6 lg:grid-cols-[minmax(17rem,0.62fr)_minmax(0,1fr)] lg:items-start"
    >
      <motion.aside
        ref={floatingCardRef}
        className="arcana-panel-surface rounded-sm border border-border p-4 sm:p-5 lg:self-start"
        data-arcana-floating-result-card=""
        style={{ y: shouldReduceMotion ? 0 : floatingCardY }}
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-primary">
          <CheckCircle2 aria-hidden="true" className="size-4" />
          Повний розбір відкрито
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-[10rem_minmax(0,1fr)] lg:block">
          <div className="arcana-exhibit-frame relative mx-auto aspect-[620/1080] w-full max-w-[13rem] overflow-hidden rounded-sm border border-border bg-card p-1.5 sm:max-w-none lg:max-w-[15rem]">
            <Image
              src={arcan.image.src}
              alt={arcan.image.alt}
              width={620}
              height={1080}
              loading="eager"
              sizes="(min-width: 1024px) 15rem, (min-width: 640px) 10rem, 13rem"
              className="size-full rounded-sm object-cover"
            />
          </div>

          <div className="min-w-0 space-y-3 lg:mt-5">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-foreground/65">
                Аркан {arcan.roman}
              </p>
              <h2 className="mt-2 text-3xl font-semibold leading-tight text-foreground">
                {arcan.title}
              </h2>
              <p className="mt-1 text-base font-medium text-primary">{arcan.subtitle}</p>
            </div>

            <p className="text-sm leading-6 text-muted-foreground">{arcan.description}</p>

            <div className="flex flex-wrap gap-2">
              {keywords.map((keyword) => (
                <span
                  key={keyword}
                  className="rounded-sm border border-primary/35 bg-card/90 px-3 py-1 text-xs font-semibold text-foreground"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        </div>
      </motion.aside>

      <div className="space-y-4">
        <section className="arcana-archive-panel rounded-sm border border-border py-5 pl-6 pr-5 sm:py-6 sm:pl-7 sm:pr-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-primary/35 bg-primary/10 text-primary">
              <BookOpenText aria-hidden="true" className="size-4" />
            </span>
            <div className="space-y-2">
              <p className="text-sm font-semibold text-primary">Повний розбір</p>
              <h2 className="text-2xl font-semibold leading-tight text-foreground sm:text-3xl">
                {arcan.roman} — {arcan.title}
              </h2>
              <p className="text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                Блоки нижче можна відкривати по черзі, щоб читання залишалося спокійним і
                структурованим.
              </p>
            </div>
          </div>

          <CabalisticKeyCard arcan={arcan} />
          <FullResultAccordion blocks={blocks} />
        </section>

        <CalculationBreakdownCard arcan={arcan} breakdown={breakdown} />
        <FullResultCta arcan={arcan} />
      </div>
    </article>
  );
}

function CabalisticKeyCard({ arcan }: { arcan: MajorArcanConfig }) {
  return (
    <section className="mt-6 rounded-sm border border-primary/35 bg-primary/10 p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-sm border border-primary/40 bg-background/55 text-3xl font-semibold text-primary">
          {arcan.cabalisticKey.letter}
        </div>
        <div className="min-w-0 space-y-3">
          <div>
            <p className="text-sm font-semibold text-primary">Кабалістичний ключ</p>
            <h3 className="text-xl font-semibold leading-tight text-foreground">
              {arcan.cabalisticKey.letterName}
            </h3>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">{arcan.cabalisticKey.summary}</p>
          <div className="flex flex-wrap gap-2">
            {arcan.cabalisticKey.themes.map((theme) => (
              <span
                key={theme}
                className="rounded-sm border border-border bg-background/58 px-3 py-1 text-xs font-semibold text-foreground"
              >
                {theme}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function FullResultAccordion({ blocks }: { blocks: ArcanTextBlock[] }) {
  return (
    <Accordion type="single" collapsible defaultValue={blocks[0]?.id} className="mt-5 gap-3">
      {blocks.map((block) => (
        <AccordionItem
          key={block.id}
          value={block.id}
          className="rounded-sm border border-border bg-background/50 px-4 data-[state=open]:border-primary/45 data-[state=open]:bg-card"
        >
          <AccordionTrigger className="min-h-14 py-3 text-base font-semibold text-foreground hover:text-primary hover:no-underline">
            {fullResultBlockLabels[block.id] ?? block.title}
          </AccordionTrigger>
          <AccordionContent className="max-h-[42svh] overflow-y-auto overscroll-contain pb-4 pr-2 text-sm leading-6 text-muted-foreground [scrollbar-gutter:stable] sm:max-h-80 lg:max-h-96">
            <div className="space-y-4">
              {block.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {block.items?.length ? (
                <KeywordList
                  icon={<Compass aria-hidden="true" className="size-4" />}
                  items={block.items}
                />
              ) : null}
              {block.reversedItems?.length ? (
                <KeywordList
                  icon={<Layers3 aria-hidden="true" className="size-4" />}
                  items={block.reversedItems}
                  tone="shadow"
                />
              ) : null}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

function KeywordList({
  icon,
  items,
  tone = 'light',
}: {
  icon: ReactNode;
  items: readonly string[];
  tone?: 'light' | 'shadow';
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-sm border border-primary/25 bg-card/70 px-3 text-xs font-semibold text-foreground data-[tone=shadow]:border-secondary/55 data-[tone=shadow]:bg-secondary/15"
          data-tone={tone}
        >
          {icon}
          {item}
        </span>
      ))}
    </div>
  );
}

type ShareActionState = 'idle' | 'copied' | 'shared' | 'error';

function FullResultCta({ arcan }: { arcan: MajorArcanConfig }) {
  const [shareActionState, setShareActionState] = useState<ShareActionState>('idle');
  const shareText = `Мій Старший Аркан: ${arcan.roman} — ${arcan.title}. ${arcan.subtitle}`;

  async function copyResult() {
    try {
      await copyTextToClipboard(`${shareText}\n${window.location.href}`);
      setShareActionState('copied');
    } catch {
      setShareActionState('error');
    }
  }

  async function shareResult() {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Код Аркану',
          text: shareText,
          url: window.location.href,
        });
        setShareActionState('shared');
        return;
      }

      await copyResult();
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        setShareActionState('idle');
        return;
      }

      setShareActionState('error');
    }
  }

  const shareActionMessage = {
    idle: 'Скопіюй посилання або поділись результатом у зручному додатку.',
    copied: 'Результат скопійовано.',
    shared: 'Системне меню поширення відкрито.',
    error: 'Не вдалося виконати дію. Спробуй ще раз.',
  }[shareActionState];

  return (
    <section className="arcana-panel-surface rounded-sm border border-border p-5 sm:p-6">
      <p className="text-sm font-semibold text-primary">Наступний крок</p>
      <h3 className="mt-2 text-2xl font-semibold leading-tight text-foreground">
        Зберегти цей результат
      </h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Можна перейти до особистого формату або зберегти цей Аркан як символічну точку для
        подальшого читання.
      </p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          className="arcana-primary-glow flex min-h-12 items-center justify-center rounded-sm bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-secondary hover:text-secondary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Хочу особистий розклад
        </button>
        <button
          type="button"
          className="flex min-h-12 items-center justify-center rounded-sm border border-border bg-card/70 px-5 text-sm font-semibold text-foreground transition hover:border-primary/55 hover:bg-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Приєднатися до Telegram
        </button>
      </div>

      <div className="mt-5 border-t border-border pt-5">
        <p className="text-sm font-semibold text-foreground">Зберегти результат</p>
        <p className="mt-1 text-sm leading-6 text-muted-foreground" aria-live="polite">
          {shareActionMessage}
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={copyResult}
            className="flex min-h-12 items-center justify-center gap-2 rounded-sm border border-border bg-card/70 px-5 text-sm font-semibold text-foreground transition hover:border-primary/55 hover:bg-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {shareActionState === 'copied' ? (
              <CheckCircle2 aria-hidden="true" className="size-4" />
            ) : (
              <Copy aria-hidden="true" className="size-4" />
            )}
            Скопіювати результат
          </button>
          <button
            type="button"
            onClick={shareResult}
            className="flex min-h-12 items-center justify-center gap-2 rounded-sm border border-border bg-card/70 px-5 text-sm font-semibold text-foreground transition hover:border-primary/55 hover:bg-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Share2 aria-hidden="true" className="size-4" />
            Поділитися
          </button>
        </div>
      </div>
    </section>
  );
}

async function copyTextToClipboard(value: string) {
  if (!navigator.clipboard || !window.isSecureContext) {
    throw new Error('Clipboard API is unavailable.');
  }

  await navigator.clipboard.writeText(value);
}

function CalculationBreakdownCard({
  arcan,
  breakdown,
}: {
  arcan: MajorArcanConfig;
  breakdown: MajorArcanCalculationBreakdown | null;
}) {
  if (!breakdown) {
    return (
      <section className="arcana-panel-surface rounded-sm border border-border p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-primary/35 bg-primary/10 text-primary">
            <Calculator aria-hidden="true" className="size-4" />
          </span>
          <div className="space-y-2">
            <p className="text-sm font-semibold text-primary">Як ми це розрахували</p>
            <h3 className="text-2xl font-semibold leading-tight text-foreground">
              Розрахунок доступний після введення дати
            </h3>
            <p className="text-sm leading-6 text-muted-foreground">
              Відкрий результат через калькулятор, щоб побачити формулу з датою народження, сумою
              цифр і кроками зменшення до Старшого Аркану.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const reductionSteps = breakdown.reductionSteps.length
    ? breakdown.reductionSteps
    : ['Сума вже потрапляє в діапазон Старших Арканів.'];

  return (
    <section className="arcana-archive-panel rounded-sm border border-border py-5 pl-6 pr-5 sm:py-6 sm:pl-7 sm:pr-6">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-primary/35 bg-primary/10 text-primary">
          <Calculator aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0 space-y-2">
          <p className="text-sm font-semibold text-primary">Формула розрахунку</p>
          <h3 className="text-2xl font-semibold leading-tight text-foreground">
            Як ми отримали твій Аркан
          </h3>
          <p className="text-sm leading-6 text-muted-foreground">
            Ми складаємо всі цифри дати народження, а потім зменшуємо суму до діапазону 22 Старших
            Арканів. У цій системі 22 мапиться в 0 — Блазень.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3">
        <FormulaRow label="Дата" value={breakdown.input} />
        <FormulaRow label="Цифри" value={`${breakdown.digitExpression} = ${breakdown.digitSum}`} />
        {reductionSteps.map((step) => (
          <FormulaRow key={step} label="Крок" value={step} />
        ))}
        <FormulaRow label="Твій Аркан" value={`${arcan.roman} — ${arcan.title}`} isResult />
      </div>
    </section>
  );
}

function FormulaRow({
  isResult = false,
  label,
  value,
}: {
  isResult?: boolean;
  label: string;
  value: string;
}) {
  return (
    <div
      className="grid gap-2 rounded-sm border border-border bg-background/55 p-3 data-[result=true]:border-primary/45 data-[result=true]:bg-primary/10 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-center"
      data-result={isResult}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </p>
      <p className="min-w-0 break-words text-sm font-semibold leading-6 text-foreground sm:text-base">
        {value}
      </p>
    </div>
  );
}

function MockPaymentDialog({
  isOpen,
  onPay,
  onOpenChange,
  onReveal,
  paymentState,
}: {
  isOpen: boolean;
  onPay: () => void;
  onOpenChange: (open: boolean) => void;
  onReveal: () => void;
  paymentState: MockPaymentState;
}) {
  const isIdle = paymentState === 'idle';
  const isProcessing = paymentState === 'processing';
  const isReady = paymentState === 'ready';

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="arcana-panel-surface max-h-[calc(100dvh-1rem)] w-[calc(100vw-1.5rem)] overflow-y-auto border-border bg-popover p-4 shadow-[0_30px_90px_rgba(24,28,34,0.26)] sm:max-w-md sm:p-6"
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold leading-tight text-foreground">
            {isReady ? 'Оплату підтверджено' : 'Оплата повного розбору'}
          </DialogTitle>
          <DialogDescription className="text-sm leading-6 text-muted-foreground">
            Це тестова оплата без зовнішнього переказу. Після підтвердження повний розбір
            відкриється на цій сторінці.
          </DialogDescription>
        </DialogHeader>

        <div className="relative isolate min-w-0 overflow-hidden rounded-sm border border-primary/35 bg-card p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">До сплати</p>
              <p className="text-2xl font-semibold text-primary">210 грн</p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 rounded-sm border border-border bg-background/72 p-3 text-sm leading-6 text-muted-foreground">
            <p className="font-semibold text-foreground">Що входить у повний розбір:</p>
            <ul className="grid gap-2">
              <li>Повний опис Аркану без скорочення.</li>
              <li>Сильні сторони, виклики та тіньові прояви.</li>
              <li>Формула розрахунку за датою народження.</li>
            </ul>
          </div>

          {isReady ? (
            <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-primary">
              <CheckCircle2 aria-hidden="true" className="size-4" />
              Оплата пройшла. Можна відкрити результат.
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={isReady ? onReveal : onPay}
          disabled={isProcessing}
          className="arcana-primary-glow flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-primary px-3 text-center text-sm font-semibold text-primary-foreground transition hover:bg-secondary hover:text-secondary-foreground disabled:cursor-wait disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-5"
        >
          {isProcessing ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              Обробляємо оплату...
            </>
          ) : null}
          {isIdle ? 'Оплатити 210 грн' : null}
          {isReady ? 'Показати повний розбір' : null}
        </button>
      </DialogContent>
    </Dialog>
  );
}

function RevealOverlay({
  arcan,
  isVisible,
  shouldReduceMotion,
}: {
  arcan: MajorArcanConfig;
  isVisible: boolean;
  shouldReduceMotion: boolean | null;
}) {
  return (
    <AnimatePresence>
      {isVisible ? (
        <motion.div
          className="fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-background/88 px-6 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          aria-hidden="true"
        >
          <motion.div
            className="rounded-sm border border-border bg-card p-4"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 22, rotate: -2 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.48, ease: arcanaEase }}
          >
            <div className="arcana-exhibit-frame relative aspect-[620/1080] w-36 overflow-hidden rounded-sm border border-border bg-card p-1.5 sm:w-44">
              <Image
                src={arcan.image.src}
                alt=""
                width={620}
                height={1080}
                className="size-full rounded-sm object-cover"
              />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function hasMatchingStoredCalculation(arcanNumber: MajorArcanConfig['number']) {
  try {
    const rawValue =
      window.localStorage.getItem(arcanaLastCalculationStorageKey) ??
      window.sessionStorage.getItem(arcanaLastCalculationStorageKey);

    if (!rawValue) {
      return false;
    }

    const storedCalculation = JSON.parse(rawValue) as Partial<StoredMajorArcanCalculation>;

    return storedCalculation.arcanNumber === arcanNumber;
  } catch {
    return false;
  }
}

function getStoredCalculationIdForArcan(arcanNumber: MajorArcanConfig['number']) {
  try {
    const rawValue =
      window.localStorage.getItem(arcanaLastCalculationStorageKey) ??
      window.sessionStorage.getItem(arcanaLastCalculationStorageKey);

    if (!rawValue) {
      return null;
    }

    const storedCalculation = JSON.parse(rawValue) as Partial<StoredMajorArcanCalculation>;

    if (
      storedCalculation.arcanNumber !== arcanNumber ||
      typeof storedCalculation.breakdown?.input !== 'string'
    ) {
      return null;
    }

    return storedCalculation.breakdown.input;
  } catch {
    return null;
  }
}

function hasStoredPaidResult(calculationId: string) {
  return readPaidResultIds().includes(calculationId);
}

function persistPaidResult(calculationId: string) {
  try {
    const paidResults = new Set(readPaidResultIds());

    paidResults.add(calculationId);

    window.localStorage.setItem(arcanaPaidResultsStorageKey, JSON.stringify([...paidResults]));
  } catch {
    // Payment persistence is a progressive enhancement for the saved-result flow.
  }
}

function readPaidResultIds(): string[] {
  try {
    const rawValue = window.localStorage.getItem(arcanaPaidResultsStorageKey);

    if (!rawValue) {
      return [];
    }

    const parsedValue = JSON.parse(rawValue);

    if (!Array.isArray(parsedValue)) {
      return [];
    }

    return parsedValue.filter((value): value is string => {
      return typeof value === 'string' && /^\d{2}\.\d{2}\.\d{4}$/.test(value);
    });
  } catch {
    return [];
  }
}

function getFullResultBlocks(blocks: readonly ArcanTextBlock[]) {
  return fullResultBlockOrder
    .map((blockId) => blocks.find((block) => block.id === blockId))
    .filter((block): block is ArcanTextBlock => Boolean(block));
}

function resolveCalculationBreakdown(
  arcanNumber: MajorArcanConfig['number'],
  calculationId?: string | null,
) {
  if (calculationId) {
    const calculatedResult = calculateMajorArcanByDate(calculationId);

    if (calculatedResult.ok && calculatedResult.arcanNumber === arcanNumber) {
      return calculatedResult.breakdown;
    }
  }

  try {
    const rawValue =
      window.localStorage.getItem(arcanaLastCalculationStorageKey) ??
      window.sessionStorage.getItem(arcanaLastCalculationStorageKey);

    if (!rawValue) {
      return null;
    }

    const storedCalculation = JSON.parse(rawValue) as Partial<StoredMajorArcanCalculation>;

    if (storedCalculation.arcanNumber !== arcanNumber) {
      return null;
    }

    return storedCalculation.breakdown ?? null;
  } catch {
    return null;
  }
}

function createEntryMotion(shouldReduceMotion: boolean | null) {
  return (delay = 0) => ({
    initial: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 },
    animate: shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 },
    transition: { duration: 0.54, delay, ease: arcanaEase },
  });
}

function createCardMotion(shouldReduceMotion: boolean | null) {
  return (delay = 0) => ({
    initial: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 },
    animate: shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 },
    transition: { duration: 0.7, delay, ease: arcanaEase },
  });
}
