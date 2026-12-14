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
