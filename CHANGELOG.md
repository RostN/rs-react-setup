## 2026-12-14 — Очистка эффектов (useEffect cleanup) и расширение типов

- **Did:** В `src/types/weather.ts` добавлен интерфейс `CurrentWeather`.
- **Options considered:** Запросы в `useEffect` без отмены vs отмена через `AbortController` в функции очистки (`docs/hooks.md` → _Basic Hooks: useEffect_).
- **Decision & justification:** Выбран `AbortController` в cleanup-функции `useEffect` для отмены устаревших и дублирующихся запросов (в том числе при двойном вызове в StrictMode).
- **Concepts explained:** Принцип работы `AbortController`, защита от race condition и поведение эффектов в React StrictMode.
- **TODO:** Написать и закоммитить чистые функции в `src/utils/locationHelpers.ts`.
