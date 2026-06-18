'use client';

import Image from 'next/image';

import { CircleHelp, Clock3, MessageCircle, Send, UserRound } from 'lucide-react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const howItWorksItems = [
  {
    title: 'Введи дату народження',
    description: 'Дата потрібна лише для символічного розрахунку Старшого Аркану.',
  },
  {
    title: 'Ми складаємо всі цифри',
    description: 'Наприклад, 29.07.1996 перетворюється на послідовність цифр.',
  },
  {
    title: 'Зменшуємо до 22 Арканів',
    description: 'Якщо сума більша за 22, віднімаємо 22 до потрібного діапазону.',
  },
  {
    title: 'Показуємо результат',
    description: 'Спершу відкривається короткий результат, а повний розбір можна відкрити окремо.',
  },
];

const upsellItems = [
  {
    icon: UserRound,
    title: 'Особистий розклад',
    description: 'Глибший символічний розбір ситуації без обіцянок точного прогнозу.',
    action: 'Хочу розклад',
  },
  {
    icon: Send,
    title: 'Telegram-канал',
    description: 'Короткі нотатки про Аркани, символічні практики читання та нові матеріали.',
    action: 'Приєднатися',
  },
  {
    icon: Clock3,
    title: 'Консультація 30 хв',
    description: 'Швидкий формат для одного питання або уточнення тем твого Аркану.',
    action: 'Записатися',
  },
  {
    icon: MessageCircle,
    title: 'Консультація 60 хв',
    description: 'Спокійний розбір ширшого контексту, сильних сторін і викликів.',
    action: 'Обрати формат',
  },
];

const faqItems = [
  {
    question: 'Що таке Старший Аркан?',
    answer:
      'У тарологічній традиції Старші Аркани розглядаються як символічні образи, через які описують мотиви, стани та життєві сюжети.',
  },
  {
    question: 'Це нумерологія чи Таро?',
    answer:
      'Це легкий digital-продукт на перетині нумерологічної формули дати та образів Старших Арканів Таро.',
  },
  {
    question: 'Чому віднімається 22?',
    answer:
      'Ми приводимо суму цифр до діапазону 22 Старших Арканів. Якщо результат дорівнює 22, він переходить у 0 — Блазень.',
  },
  {
    question: 'Чи можуть у різних людей бути однакові Аркани?',
    answer:
      'Так. В одній символічній системі один Аркан може відповідати різним людям; тлумачення залежить від контексту прочитання.',
  },
  {
    question: 'Це точний прогноз?',
    answer:
      'Ні. Розбір не передбачає майбутнє і не замінює психологічну, медичну, фінансову або юридичну консультацію.',
  },
  {
    question: 'Що я отримаю після відкриття повного розбору?',
    answer:
      'Після відкриття повного розбору доступні опис Аркану, ключові теми, кабалістичний ключ, текстові блоки та формула розрахунку.',
  },
  {
    question: 'Як отримати особистий розклад?',
    answer:
      'Обери зручний формат нижче: особистий розклад, коротку консультацію або глибший розбір на 60 хвилин.',
  },
];

export function ArcanaLandingSupportSections() {
  return (
    <>
      <section
        id="how-it-works"
        className="relative isolate overflow-hidden border-b border-border bg-background/80 px-4 py-10 sm:px-6 lg:px-8"
      >
        <Image
          src="/svg/symbols/glyph-lines.svg"
          alt=""
          width={480}
          height={480}
          aria-hidden="true"
          className="absolute -left-28 top-4 -z-10 size-72 opacity-10"
        />
        <div className="mx-auto w-full max-w-6xl space-y-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold text-primary">Як це працює</p>
            <h2 className="text-3xl font-semibold leading-tight text-foreground">
              Чотири кроки до символічного ключа
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Формула проста і прозора, щоб результат відчувався не випадковим, а зрозумілим.
            </p>
          </div>

          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {howItWorksItems.map((item, index) => (
              <li
                key={item.title}
                className="arcana-panel-surface rounded-lg border border-border p-4"
              >
                <span className="text-sm font-semibold text-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 text-base font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="arcana-section-surface px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-full max-w-6xl gap-8">
          <section className="space-y-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-sm font-semibold text-primary">Наступні формати</p>
              <h2 className="text-3xl font-semibold leading-tight text-foreground">
                Якщо хочеться глибше
              </h2>
              <p className="text-sm leading-6 text-muted-foreground">
                Обери формат, якщо хочеться продовжити роботу з темами свого Аркану глибше.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {upsellItems.map((item) => {
                const Icon = item.icon;

                return (
                  <article
                    key={item.title}
                    className="arcana-panel-surface flex flex-col rounded-lg border border-border p-4"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary/35 bg-primary/10 text-primary">
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-auto pt-5">
                      <button
                        type="button"
                        className="flex min-h-12 w-full items-center justify-center rounded-lg border border-border bg-background/45 px-4 text-sm font-semibold text-foreground transition hover:border-primary/55 hover:bg-secondary/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {item.action}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-[1fr_0.64fr] lg:items-start">
            <section className="arcana-panel-surface rounded-lg border border-border p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary/35 bg-primary/10 text-primary">
                  <CircleHelp aria-hidden="true" className="size-4" />
                </span>
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-primary">Питання</p>
                  <h2 className="text-3xl font-semibold leading-tight text-foreground">
                    Часті питання
                  </h2>
                </div>
              </div>

              <Accordion type="single" collapsible className="mt-5 gap-3">
                {faqItems.map((item) => (
                  <AccordionItem
                    key={item.question}
                    value={item.question}
                    className="rounded-lg border border-border bg-background/50 px-4 data-[state=open]:border-primary/45 data-[state=open]:bg-primary/10"
                  >
                    <AccordionTrigger className="min-h-14 py-3 text-base font-semibold text-foreground hover:text-primary hover:no-underline">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 text-sm leading-6 text-muted-foreground">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>

            <aside className="arcana-panel-surface rounded-lg border border-border p-5 sm:p-6">
              <p className="text-sm font-semibold text-primary">Важливо</p>
              <h2 className="mt-2 text-2xl font-semibold leading-tight text-foreground">
                Без категоричних обіцянок
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                Цей продукт створений для розваги, саморефлексії та особистого інтересу. Він не є
                психологічною, медичною, фінансовою або юридичною консультацією.
              </p>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
