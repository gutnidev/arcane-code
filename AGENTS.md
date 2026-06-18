# AI Agent Rules

Этот файл — точка входа для AI-агента в проекте.  
Цель: минимальный, понятный и токено-эффективный порядок работы.

---

## Default Mode (Fast Path)

По умолчанию использовать только:

1. [`.agents/mcp/mcp-quick-start.md`](.agents/mcp/mcp-quick-start.md)
2. `.agents/rules/11-workflow.rule.md`
3. [`.agents/project-specific-requirements.md`](.agents/project-specific-requirements.md)

Этого достаточно для большинства задач.

---

## Project Context Docs

Если задача связана с реализацией сайта, продуктовой логикой, дизайном, ассетами, Арканами или браузерной проверкой, обязательно прочитать релевантные документы:

1. [`.agents/doc/project-idea.md`](.agents/doc/project-idea.md) — исходные требования и MVP-идея.
2. [`.agents/doc/design-idea.md`](.agents/doc/design-idea.md) — исходная визуальная концепция.
3. [`.agents/doc/site-product-brief.md`](.agents/doc/site-product-brief.md) — конкретизированное описание продукта, UX-flow, контент и важное решение по диапазону `0–21`.
4. [`.agents/doc/assets-and-implementation-notes.md`](.agents/doc/assets-and-implementation-notes.md) — анализ `public`, карты, SVG, визуальная система и технические заметки.
5. [`.agents/doc/implementation-browser-test-plan.md`](.agents/doc/implementation-browser-test-plan.md) — пошаговый план реализации, manual browser-checkpoints и mobile-first критерии.
6. [`.agents/doc/implementation-progress-journal.md`](.agents/doc/implementation-progress-journal.md) — отдельный журнал выполнения; по нему определяется последний принятый пункт плана.
7. [`.agents/doc/execute-next-plan-step-prompt.md`](.agents/doc/execute-next-plan-step-prompt.md) — prompt для выполнения ровно одного следующего пункта плана с проверкой и без обновления журнала до подтверждения пользователя.
8. [`.agents/doc/theme-color-principles.md`](.agents/doc/theme-color-principles.md) — принципы theme colors, shadcn-adaptation, contrast QA и проверки через `@creative-production`, `@product-design`, `@Browser`.

Для задач реализации идти по `implementation-browser-test-plan.md` и обновлять отдельный журнал `implementation-progress-journal.md` после каждого принятого пользователем шага.

Если пользователь ссылается на `execute-next-plan-step-prompt.md`, этот prompt имеет приоритет над общим правилом журнала: выполнять ровно один следующий пункт плана и не обновлять журнал до отдельного подтверждения пользователя.

Запись `План создан` в журнале не считается завершенным пунктом реализации. Если принятых пунктов еще нет, начинать с `## 3. Перед стартом реализации`.

Для достижения цели можно устанавливать любые npm-зависимости, если они нужны для качественного выполнения текущего пункта.

Можно подключать `shadcn/ui` и использовать `shadcn-mcp`, если это ускоряет создание качественных форм, date picker, dialog/modal, accordion/tabs, toast или других UI-блоков. Если используется shadcn, компоненты адаптировать под дизайн проекта и не превращать страницу в стандартный шаблон.

Базовые shadcn-шаблоны в `components/ui/**` не редактировать вручную для продуктовой адаптации. Чтобы адаптировать shadcn-элемент под `Код Аркану`, использовать один из вариантов:

- сделать feature-level wrapper и кастомизировать через props/className;
- полностью скопировать shadcn-шаблон в feature-level файл с новым именем и менять уже копию.

Если задача требует UI-проверки, использовать `@Browser` и проверять responsive по стандартным Tailwind breakpoints: base `<640` (`390x844`), `sm 640`, `md 768`, `lg 1024`, `xl 1280`, `2xl 1536`. Высоту viewport можно подбирать под сценарий, но ширины брейкпоинтов проверять явно.

---

## Conditional Reads (Only If Relevant)

Подключать дополнительные правила только если они релевантны задаче:

- границы модулей, зависимости, импорты: `02-module-boundaries-and-dependency-direction.rule.md`
- организация файлов: `04-file-organization.rule.md`
- rendering/cache/data fetching: `05-data-fetching-rendering-and-cache.rule.md`
- validation/error handling: `06-validation-and-errors.rule.md`
- тестовые правила: `08-tests-and-fixtures.rule.md` (только если задача явно про тесты)
- core principles: `09-core-engineering-principles.rule.md`
- спецификации: `12-feature-spec-separation.rule.md` + `.agents/templates/*.template.md`
- нейминг сущностей/типов: `13-naming-and-semantics.rule.md`, `16-types-taxonomy-and-naming.rule.md`
- дополнительные MCP-сценарии: `.agents/mcp/mcp-recipes.md` (обязательно для браузерных задач; также по явному запросу пользователя)
- skill-файл: `.agents/skills/*/SKILL.md` только при явном совпадении задачи со skill

---

## Fallback Mode (Complex/Conflicting Tasks)

Если задача нетривиальная, конфликтная или не покрывается Fast Path:

1. Прочитать `.agents/rules/RULES_ORDER.md`
2. Прочитать только релевантные файлы из `.agents/rules/*.rule.md` по порядку
3. Применить релевантный skill/template при необходимости

---

## Priority and Conflicts

Приоритет источников:

1. `.agents/mcp/mcp-quick-start.md`
2. `.agents/rules/*.rule.md` (в порядке из `RULES_ORDER.md`)
3. `.agents/project-specific-requirements.md`
4. `.agents/skills/*/SKILL.md` (только при релевантности)
5. `.agents/templates/*.template.md` (только для задач спецификаций)
6. `AGENTS.md` (навигация и policy)

Если правила конфликтуют, выбирать более строгое и более специфичное.

---

## Token Efficiency Policy

- Читать только файлы и секции, которые нужны для текущей задачи.
- Не переходить в Full/Fallback режим без реальной причины.
- Если задача не про тесты, не читать тестовые правила и тестовые файлы.
- Не дублировать чтение одинаковых правил в одном ходе.

---

## Scope

Пакет покрывает Next.js App Router (feature-first), server/client boundaries, cache/rendering, validation/errors, workflow, naming и модульные границы.

Для feature-модулей UI хранится в единой папке `features/<feature>/ui/**`.

Не покрывает конкретную бизнес-логику, конкретный UI-дизайн и доменные решения проекта.
