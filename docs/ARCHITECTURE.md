# toggle-blocks — архитектура MVP

Плагин Paseo, который рисует в чате агента сворачиваемые блоки («toggle»).

## Синтаксис

Агент пишет обычный fenced-блок с языком `toggle`. Первая строка — заголовок, остальное — тело в Markdown:

`````markdown
````toggle
Подробный лог сборки
Тело — **любой markdown**: списки, таблицы, ссылки на файлы.

```bash
npm run build
```
````
`````

| Язык блока    | Начальное состояние |
| ------------- | ------------------- |
| `toggle`      | свёрнут             |
| `toggle-open` | развёрнут           |

Правила:

- Заголовок — первая непустая строка; ведущие `#` и пробелы срезаются. Пустой заголовок → «Details».
- **Вложенные блоки кода**: внешний fence длиннее внутреннего (` ```` ` снаружи, ` ``` ` внутри) или `~~~toggle`.
- **Вложенные toggle** работают сами: тело рендерится хостовым `<Markdown>`, к нему применяются те же renderer'ы. Каждый уровень вложенности — на один бэктик длиннее.
- Почему заголовок в теле, а не в info string (` ```toggle Заголовок `): API отдаёт renderer'у только первое слово info string (`language`), остальное недоступно.

## Совместимость

- `client.addCodeBlockRenderer` появился в **Paseo 0.23.0** (в SDK 0.22.4 его нет — проверено по npm-пакету `@getpaseo/plugin`).
- Проп `workspace` у `<Markdown>` (ссылки на файлы в теле) требует приложение новее 0.22.4.
- Манифест: `"requirements": { "paseo": ">=0.23.0" }`.
- Без плагина или на старом приложении блок показывается обычным кодом — ничего не ломается.

## Структура репозитория

```text
paseo-toggle-blocks/
  paseo-plugin.json        # id: toggle-blocks, requirements.paseo >=0.23.0
  OVERVIEW.md              # страница в реестре (позже)
  README.md
  package.json / tsconfig.json
  index.client.tsx         # регистрирует code block renderer
  index.server.ts          # регистрирует хук agent.open.before
  client/toggle-block.tsx  # компонент ToggleBlock (React Native)
  shared/parse.ts          # parseToggle(code) → { title, body } — чистая функция
  shared/parse.test.ts     # юнит-тесты парсера
  server/instructions.ts   # текст инструкции для агента
  examples/toggle-demo.md  # фикстура для ручного теста через превью файла
```

## Клиент

`index.client.tsx`:

```ts
client.addCodeBlockRenderer({
  id: "toggle",
  languages: ["toggle", "toggle-open"],
  render: (input) => <ToggleBlock {...} />,   // без хуков внутри render
});
```

`ToggleBlock`:

- Шапка: `Pressable` (`accessibilityRole="button"`, `accessibilityState={{ expanded }}`) с шевроном `▸/▾` и заголовком.
- Тело: `<Markdown workspace={workspaceId}>{body}</Markdown>`, видно только при `expanded`.
- Начальное состояние берётся из `language`; дальше — `useState`.
- Стили: цвета из `theme.colors` (`surface1` фон, `border`, `foreground`, `foregroundMuted`), шрифты из `theme.fontSize` с фолбэками, отступы от `layout.compact`.
- Стриминг (`phase === "streaming"`): блок рисуется сразу, рядом с заголовком пометка «writing…». Тело обновляется по мере поступления текста.
- `context` берём для `workspaceId` (`"agent"` / `"workspace"`), в `"global"` — без `workspace`.

## Сервер

`index.server.ts` — хук `agent.open.before`:

- Если `request.capabilities.appendSystemPrompt === true`, добавляет инструкцию из `server/instructions.ts`: когда использовать toggle (длинные логи, диффы, детали, которые не нужны при первом чтении), синтаксис, правило длины fence для вложенности.
- Иначе возвращает `undefined` (запрос без изменений).
- Инструкция короткая (~10 строк), чтобы не раздувать контекст.

Побочный эффект: при install/reload плагина открытые агенты переоткроются перед следующим промптом (так работает любой `agent.open.before`).

## Известные ограничения MVP

- Состояние «открыт/закрыт» сбрасывается, когда Paseo перемонтирует блок (во время стриминга и в момент завершения ответа). В MVP не храним.
- На iOS/Android выделение текста останавливается на блоке; на десктопе/вебе копируется исходный markdown.
- Агент может не воспользоваться синтаксисом — это качество инструкции, итерируем по результатам.

## Локальный тест

1. Обновить Paseo (приложение + демон) до ≥ 0.23.0.
2. Включить плагины на демоне (`pluginsEnabled: true` в `~/.paseo/config.json` → `paseo reload --json`).
3. `npm install && npm run typecheck`
4. `paseo plugin install /Users/droppi/Projects/Paseo/paseo-toggle-blocks` → `paseo plugin ls` = `running`.
5. Проверки:
   - открыть `examples/toggle-demo.md` в превью файла — все случаи без участия агента: свёрнут/развёрнут, вложенный код, вложенный toggle, пустой заголовок, незакрытый блок;
   - попросить агента «покажи лог в toggle» — стриминг и инструкция из хука;
   - тёмная тема, узкое окно, мобильный клиент.
6. Правка → `npm run typecheck` → `paseo plugin reload toggle-blocks`.

## После MVP

- Сохранять состояние блока (ключ — хэш заголовка+тела в `useTabState`/локальном сторе).
- Настройка вкл/выкл инструкции для агента (`addSettingsScreen` + `registerSettings`).
- Кнопки «Развернуть/свернуть все».
- `OVERVIEW.md`, скриншоты, публикация (GitHub → реестр).
