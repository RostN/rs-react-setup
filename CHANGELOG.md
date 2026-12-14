## 2026-12-14 — Границы кастомного хука useLocalStorage и базовые типы
- **Did:** Создан файл `src/types/weather.ts` с типами `Units`, `Status` и `SavedLocation`.
- **Options considered:** Универсальный хук `useLocalStorage<T>` (работающий с любым ключом и типом) vs специализированный хук только для списка городов (материалы: `docs/hooks.md` → *Custom Hooks*).
- **Decision & justification:** Declined by student — выбран универсальный вариант `useLocalStorage<T>`, но обоснование своими словами пока не дано (Justification still owed).
- **Concepts explained:** Типизация модели данных в TypeScript без использования `any`.
- **TODO:** Добавить тип для текущего результата поиска в `weather.ts`, ответить на вопрос об очистке `useEffect` и написать чистые хелперы в `src/utils/locationHelpers.ts`.
