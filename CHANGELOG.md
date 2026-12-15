## 2026-12-14 — Очистка эффектов (useEffect cleanup) и расширение типов

- **Did:** В `src/types/weather.ts` добавлен интерфейс `CurrentWeather`.
- **Options considered:** Запросы в `useEffect` без отмены vs отмена через `AbortController` в функции очистки (`docs/hooks.md` → _Basic Hooks: useEffect_).
- **Decision & justification:** Выбран `AbortController` в cleanup-функции `useEffect` для отмены устаревших и дублирующихся запросов (в том числе при двойном вызове в StrictMode).
- **Concepts explained:** Принцип работы `AbortController`, защита от race condition и поведение эффектов в React StrictMode.
- **TODO:** Написать и закоммитить чистые функции в `src/utils/locationHelpers.ts`.

## 2026-12-15 — Архитектура Error Boundary

- **Did:** Выбрана стратегия размещения и восстановления Error Boundary.
- **Options considered:** Верхнеуровневый ErrorBoundary на всё приложение vs локальные границы для отдельных виджетов; кнопка сброса состояния vs перезагрузка страницы (`docs/README.md` → _React — Error Boundary_).
- **Decision & justification:** Declined by student — выбран верхнеуровневый вариант (Вариант 1), но однострочное обоснование своими словами пока не дано (Justification still owed).
- **Concepts explained:** Почему Error Boundary пишется как классовый компонент (хуки не перехватывают ошибки рендера) и как работает `getDerivedStateFromError` + `componentDidCatch`.
- **TODO:** Создать `src/components/ErrorBoundary.tsx` и тестовую кнопку для демонстрации перехвата ошибки.

## 2026-12-15 — Стратегия тестирования (Vitest + RTL)

- **Did:** Определены подходы к покрытию тестами компонентов, хука и чистых хелперов.
- **Options considered:** Тестирование поведения пользователя (RTL + userEvent) и чистых функций vs тестирование деталей реализации; встроенные моки Vitest (`vi.spyOn` / `vi.mock`) vs библиотека MSW (`docs/README.md` → _Testing strategy_).
- **Decision & justification:** Declined by student — выбраны Вариант А (поведение пользователя + юнит-тесты хелперов/хука) и Вариант 1 (встроенные моки Vitest), но однострочное обоснование своими словами пока не дано (Justification still owed).
- **Concepts explained:** Разница между проверкой пользовательского интерфейса по ролям (`getByRole`) и проверкой внутренних деталей реализации; изоляция сетевых запросов через моки.
- **TODO:** Написать тесты для `locationHelpers`, `useLocalStorage`, `weatherApi` и `App`, проверить покрытие (`pnpm coverage` >= 80%).

## 2026-12-15 — Завершение тестов, проверка покрытия и подготовка к деплою

- **Did:** Написаны юнит- и интеграционные тесты (`locationHelpers.test.ts`, `useLocalStorage.test.ts`, `weatherApi.test.ts`, `App.test.tsx`), достигнуто покрытие 92.53% statements / 94.95% lines, исправлен эндпоинт геокодинга Open-Meteo.
- **Options considered:** Покрытие тестами поведения пользователя (RTL + userEvent) с моками `fetch` и модуля `weatherApi` (`docs/README.md` → _Testing strategy_).
- **Decision & justification:** Использованы встроенные моки Vitest (`vi.spyOn` / `vi.mock`) и однопоточный запуск Vitest (`--no-file-parallelism`) для стабильной работы `jsdom` в Node 24.
- **Concepts explained:** Мокирование асинхронных сетевых запросов, проверка состояний загрузки/ошибки по ARIA-ролям и тестирование `ErrorBoundary`.
- **TODO:** Запушить ветку `functional-components_rostn`, задеплоить приложение и открыть Pull Request в `functional-components`.
