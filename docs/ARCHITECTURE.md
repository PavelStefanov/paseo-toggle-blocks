# toggle-blocks architecture

A Paseo plugin that renders collapsible toggle blocks in agent chats.

## Syntax

An agent writes a fenced code block with the `toggle` language. The first line is the title, and the rest is the body in Markdown:

`````markdown
````toggle
Full build log
The body supports **any Markdown**: lists, tables, file links.

```bash
npm run build
```
````
`````

| Fence language | Initial state |
| -------------- | ------------- |
| `toggle`       | collapsed     |
| `toggle-open`  | expanded      |

Rules:

- The title is the first non-empty line, with leading `#` marks and spaces removed. An empty title becomes "Details".
- **Code inside a toggle:** the outer fence is longer than the inner one (four backticks outside, three inside), or the toggle uses `~~~toggle`.
- **Body:** text, code, or both. Toggles inside toggles are out of scope.
- **Why the title is in the body** and not in the info string (` ```toggle Title `): the API passes the renderer only the first word of the info string (`language`).

## Compatibility

- `client.addCodeBlockRenderer` first shipped in **Paseo 0.23.0**. SDK 0.22.4 does not have it, as checked in the `@getpaseo/plugin` npm package.
- The `workspace` prop of `<Markdown>`, which resolves file links in the body, needs an app newer than 0.22.4.
- Manifest: `"requirements": { "paseo": ">=0.23.0" }`.
- Without the plugin, or in an older app, a toggle block shows as an ordinary code block.

## Repository layout

```text
paseo-toggle-blocks/
  paseo-plugin.json            # id: toggle-blocks, requirements.paseo >=0.23.0
  OVERVIEW.md                  # registry listing page
  README.md
  package.json / tsconfig.json
  index.client.tsx             # registers the code block renderer
  index.server.ts              # registers the agent.open.before hook
  client/toggle-block.tsx      # the ToggleBlockView component (React Native)
  client/open-state.ts         # open/closed state that survives remounts
  shared/parse.ts              # parseToggle(code, language) → { title, body, defaultOpen }
  shared/parse.test.ts         # parser unit tests
  server/instructions.ts       # the instruction text for agents
  server/instructions.test.ts  # keeps docs/agent-instructions.md in sync
  docs/                        # setup guide, agent instructions, this file
  examples/toggle-demo.md      # every case, for a manual check in the file preview
```

## Client

`index.client.tsx`:

```ts
client.addCodeBlockRenderer({
  id: "toggle",
  languages: ["toggle", "toggle-open"],
  render: (input) => <ToggleBlockView {...} />,   // no hooks inside render
});
```

`ToggleBlockView`:

- **Header:** a `Pressable` (`accessibilityRole="button"`, `accessibilityState={{ expanded }}`) with a `▸`/`▾` chevron and the title.
- **Body:** `<Markdown workspace={workspaceId}>{body}</Markdown>`, shown only while expanded.
- **State:** the initial state comes from `language`. After that it lives in `client/open-state.ts`, keyed by the agent or workspace, the language and a hash of the title and body, so it survives Paseo remounting the block.
- **Selection:** the header opts out of text selection (`userSelect: "none"`). The chat makes assistant text selectable, and on web a press that starts a text selection is cancelled.
- **Styles:** colors from `theme.colors` (`surface1` background, `border`, `foreground`, `foregroundMuted`), font sizes from `theme.fontSize` with fallbacks, and padding from `layout.compact`.
- **Streaming** (`phase === "streaming"`): the block renders right away with a `writing…` label next to the title, and the body updates as text arrives.
- **Context:** `workspaceId` comes from the `"agent"` and `"workspace"` contexts; `"global"` renders without `workspace`.

## Server

`index.server.ts` registers an `agent.open.before` hook:

- If `request.capabilities.appendSystemPrompt` is `true`, it appends the instruction from `server/instructions.ts`: when to use a toggle (long logs, diffs and details not needed on first read), the syntax, and how to put a code block inside.
- Otherwise it returns `undefined`, which keeps the request unchanged.
- It logs one line per interactive session open, so `paseo plugin logs toggle-blocks` shows which providers received the instruction.
- The instruction stays short (about ten lines) to keep the context small.

Side effect: installing or reloading the plugin reopens open agents before their next prompt, as with any `agent.open.before` hook.

## Known limitations

- The open/closed state lives in the app's memory and resets after the app restarts.
- On iOS and Android, text selection stops at the block. On desktop and web, copying across it copies the original Markdown.
- An agent may still skip the syntax; the instruction text is the lever.

## Development loop

1. `npm install && npm run typecheck && npm test`
2. `paseo plugin install /absolute/path/to/paseo-toggle-blocks`, then check that `paseo plugin ls` shows `running`.
3. Check:
   - every case in `examples/toggle-demo.md` in the file preview;
   - the prompt from [SETUP.md](SETUP.md) in a new agent, including streaming;
   - dark theme, a narrow window, a mobile client.
4. After each change: `npm run typecheck && npm test`, then `paseo plugin reload toggle-blocks`.

## Ideas

- A setting to turn the agent instruction on or off (`addSettingsScreen` and `registerSettings`).
- Expand all and collapse all buttons.
- Screenshots and a registry submission.
