# toggle-blocks — план реализации MVP

Опирается на [ARCHITECTURE.md](ARCHITECTURE.md). Цель MVP: плагин установлен локально, агент пишет `toggle`-блоки, они сворачиваются на десктопе и в тёмной теме.

**Статус:** этапы 0–8 выполнены, выпущена версия v0.1.0.

Каждый этап заканчивается коммитом и проверкой из колонки «Готово, когда».

## Этап 0. Окружение

| # | Шаг | Готово, когда |
| - | --- | ------------- |
| 0.1 | Обновить приложение Paseo и демон до ≥ 0.23.0 (CLI уже 0.23.2) | `paseo daemon status --json` → `localDaemon: running`, `daemonVersion` ≥ 0.23.0 |
| 0.2 | Включить плагины: `pluginsEnabled: true` в `~/.paseo/config.json` → `paseo reload --json` | `appliedPaths` содержит `pluginsEnabled` |
| 0.3 | Закоммитить `docs/` | `docs/` в `main` на GitHub |

## Этап 1. Каркас проекта

1. `paseo plugin init` во временную папку (каталог репозитория уже не пустой), перенести файлы в репозиторий, не затирая `README.md` и `.gitignore`.
2. Удалить пример greeting: `client/greeting.tsx`, `server/greeting.ts`, `shared/greeting.ts` и их регистрации.
3. `paseo-plugin.json`:
   ```json
   {
     "id": "toggle-blocks",
     "name": "Toggle blocks",
     "description": "Collapsible toggle blocks in agent chats",
     "media": [],
     "requirements": { "paseo": ">=0.23.0" }
   }
   ```
   `init` пропишет `>=0.23.2`; снижаем до `>=0.23.0`, потому что `addCodeBlockRenderer` есть в SDK 0.23.0 (проверено по npm-пакету).
4. `package.json`: добавить `vitest` и скрипт `"test": "vitest run"`, оставить `typecheck`.
5. `npm install && npm run typecheck`.

**Готово, когда:** typecheck проходит, а пустой плагин ставится через `paseo plugin install` и в `paseo plugin ls` получает статус `running`.

## Этап 2. Парсер `shared/parse.ts`

Чистая функция без зависимостей от React и Paseo:

```ts
export interface ToggleBlock {
  title: string;
  body: string;        // markdown, может быть пустым
  defaultOpen: boolean;
}
export function parseToggle(code: string, language: string): ToggleBlock;
```

Правила:

- `defaultOpen = language === "toggle-open"`.
- Ведущие пустые строки пропускаются; заголовок — первая непустая строка. С неё срезаются ведущие `#` и пробелы.
- Пустой заголовок → `"Details"`.
- Тело — всё после строки заголовка, с обрезанными пустыми строками в начале и конце. Внутренние отступы не трогаем: от них зависит markdown.
- Переводы строк `\r\n` нормализуются в `\n`.

Тесты `shared/parse.test.ts`:

| Случай | Ожидание |
| ------ | -------- |
| Заголовок + тело | разделены корректно |
| Только заголовок | `body === ""` |
| Пустой блок / одни пробелы | `title === "Details"`, `body === ""` |
| `## Заголовок` | `title === "Заголовок"` |
| Пустые строки до заголовка | пропущены |
| Вложенный ```` ```bash ```` в теле | тело содержит fence без изменений |
| `toggle` / `toggle-open` | `defaultOpen` false / true |
| `\r\n` | нормализовано |
| Незаконченный текст (стриминг, нет `\n`) | `title` = набранная часть, `body === ""` |

**Готово, когда:** `npm test` зелёный.

## Этап 3. Компонент `client/toggle-block.tsx`

```ts
interface ToggleBlockProps {
  block: ToggleBlock;
  streaming: boolean;
  workspaceId?: string;
  theme: PluginTheme;
  layout: PluginLayout;
}
```

- `useState(block.defaultOpen)`.
- **Шапка** — `Pressable`:
  - `accessibilityRole="button"`, `accessibilityState={{ expanded: open }}`, `accessibilityLabel={title}`;
  - шеврон `▸` / `▾`, заголовок `foreground`, `fontWeight: "600"`;
  - при `streaming` справа приглушённая (`foregroundMuted`) пометка `writing…`;
  - если `body` пуст, шеврона нет и нажатие ничего не делает.
- **Тело:** при `open && body` рисуется `<Markdown workspace={workspaceId}>{body}</Markdown>` с левым отступом.
- **Рамка:** `borderWidth: 1`, `borderColor: theme.colors.border`, `borderRadius: 8`, фон `surface1`.
- **Отступы:** 8/12 при `layout.compact`, иначе 10/14.
- **Шрифт:** `theme.fontSize?.base ?? 14`.
- **Только React Native:** никаких HTML-элементов и DOM. Перед коммитом прогоняется `rg`-аудит из документации Paseo.

Решение по стримингу: в отличие от примера Paseo с csv, блок **рисуется сразу**, а не возвращает `null` во время `phase === "streaming"`. Заголовок известен с первой строки, и скачка разметки при закрытии блока не будет.

**Готово, когда:** typecheck проходит, аудит `client/` чистый.

## Этап 4. Регистрация на клиенте `index.client.tsx`

```tsx
export default function contribute(client: PluginClientContext) {
  if (!client.addCodeBlockRenderer) return () => {};
  return client.addCodeBlockRenderer({
    id: "toggle",
    languages: ["toggle", "toggle-open"],
    render(input) {
      const workspaceId = input.context === "global" ? undefined : input.workspaceId;
      return (
        <ToggleBlockView
          block={parseToggle(input.code, input.language)}
          streaming={input.phase === "streaming"}
          workspaceId={workspaceId}
          theme={input.theme}
          layout={input.layout}
        />
      );
    },
  });
}
```

`render` остаётся чистой функцией без хуков: парсинг дешёвый, состояние живёт в компоненте.

**Готово, когда:** после `paseo plugin reload toggle-blocks` превью `examples/toggle-demo.md` (этап 6) показывает свёрнутые блоки.

## Этап 5. Инструкция для агента `server/`

`server/instructions.ts` — текст на английском, около 10 строк:

- когда использовать: длинные логи, полные диффы, stack trace, вспомогательные детали, которые не нужны при первом чтении;
- когда **не** использовать: основной ответ, короткий код, всё, что пользователь должен увидеть сразу;
- синтаксис: первая строка — заголовок, `toggle-open` — развёрнут по умолчанию;
- вложенность: внешний fence длиннее внутреннего (` ```` ` вокруг ` ``` `), на каждый уровень — на один бэктик больше.

`index.server.ts`:

```ts
server.addHook("agent.open.before", async ({ request }) => {
  if (!request.capabilities.appendSystemPrompt) return;
  const current = request.appendSystemPrompt ?? [];
  if (current.includes(TOGGLE_INSTRUCTIONS)) return;
  return { ...request, appendSystemPrompt: [...current, TOGGLE_INSTRUCTIONS] };
});
```

**Готово, когда:** новый агент без подсказки в промпте оборачивает длинный лог в `toggle`, а `paseo plugin logs toggle-blocks` без ошибок.

## Этап 6. Демо-файл `examples/toggle-demo.md`

Покрывает без участия агента:

1. `toggle` — свёрнут;
2. `toggle-open` — развёрнут;
3. тело с таблицей, списком, ссылкой на файл;
4. вложенный блок `bash` (внешний fence из 4 бэктиков);
5. `~~~toggle` с вложенным кодом;
6. toggle внутри toggle (5 → 4 бэктика);
7. только заголовок, без тела;
8. пустой блок;
9. заголовок `## Markdown heading`.

## Этап 7. Ручное тестирование

| Проверка | Где |
| -------- | --- |
| Все 9 случаев демо-файла | превью файла, десктоп |
| Стриминг: блок появляется до закрытия fence, пометка `writing…` исчезает | чат агента («выведи длинный лог в toggle») |
| Агент сам использует toggle | новый агент, обычная просьба с длинным выводом |
| Тёмная и светлая тема | Settings → Appearance |
| Узкое окно (`layout.compact`) | десктоп, сузить окно |
| Мобильный клиент (если подключён) | iOS/Android |
| Ссылка на файл в теле открывает файл | чат агента |
| Выключение плагина → блок показывается обычным кодом | `paseo plugin disable toggle-blocks` |

Найденные баги правятся по циклу: правка → `npm run typecheck && npm test` → `paseo plugin reload toggle-blocks`.

## Этап 8. Оформление

- Обновить `README.md`: статус, установка из Git (`paseo plugin add git:PavelStefanov/paseo-toggle-blocks`), скриншот.
- `OVERVIEW.md` для будущей публикации в реестр, без команд установки.
- Решить вопрос с лицензией.
- Тег `v0.1.0`.

## Риски

| Риск | Что делаем |
| ---- | ---------- |
| Хостовый `<Markdown>` внутри плагина не применяет наш renderer, и вложенные toggle не работают | проверяем на этапе 6 (случай 6); если не работает, в MVP вложенный toggle остаётся кодом, документируем |
| Перемонтирование сбрасывает раскрытый блок | принимаем для MVP; постоянное состояние — после MVP |
| Агент злоупотребляет toggle или игнорирует его | правим текст инструкции на этапе 7 |
| Хук `agent.open.before` переоткрывает агентов при каждом reload плагина | ожидаемо; во время разработки тестируем на отдельном агенте |

## Оценка

Этапы 1–6 — один рабочий заход (~2–3 часа), этап 7 — ещё ~1 час с правками инструкции.
