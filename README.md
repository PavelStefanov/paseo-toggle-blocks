# paseo-toggle-blocks

A [Paseo](https://paseo.sh) plugin that renders collapsible toggle blocks in agent chats.

Agents keep long logs, diffs and stack traces out of the way: the chat shows a one-line title, and you expand it only when you need the details.

> Инструкция на русском: [docs/SETUP.ru.md](docs/SETUP.ru.md)

## Requirements

- Paseo 0.23.0 or later on both the daemon and the app.

## Install

1. Enable plugins: **Settings → Plugins → Enable plugins**.
2. Install the plugin:
   - **In the app:** paste `git:PavelStefanov/paseo-toggle-blocks` into **Settings → Plugins → Plugin source** and select **Install plugin**.
   - **In a terminal:**
     ```bash
     paseo plugin add git:PavelStefanov/paseo-toggle-blocks
     ```
3. Check that `paseo plugin ls` shows `toggle-blocks` as `running`.

## Set up agents

The plugin adds a short instruction to each agent when its session opens. Whether the agent receives it depends on the provider:

| Agent | What to do |
| ----- | ---------- |
| Claude Code | Nothing |
| Codex (CLI 0.121.0 or later) | Nothing |
| OpenCode, Pi, Oh My Pi, Muse Code | Probably nothing; check the log below |
| ACP agents: GitHub Copilot, Mistral Vibe, Antigravity, fx, Hoplite, the ACP catalog | Add the instruction manually |
| Provider plugins | Depends on the plugin; check the log |

Agents that are already open receive the instruction before their next prompt.

**Manual setup.** Copy [`docs/agent-instructions.md`](docs/agent-instructions.md) into the agent's own instructions: `AGENTS.md` in the project root for one project (most agents read it), or the agent's global instructions file for every project. Add it only for agents that run in Paseo; in a plain terminal a toggle block is just a code block. Do not repeat it for agents that already get it from the plugin, or they receive it twice.

**Check.** Open a new agent, ask for something with long output, then run:

```bash
paseo plugin logs toggle-blocks
```

`claude: instructions added` means the agent got the instruction. `copilot: provider does not accept instructions, skipped` means that agent needs manual setup.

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

- **Title:** the first non-empty line. Leading `#` marks are removed. An empty block gets the title "Details".
- **Nested code blocks:** make the outer fence longer than the inner one (four backticks outside, three inside), or use `~~~toggle`.
- **Nested toggles:** each level adds one more backtick to its fence.
- **Fallback:** without the plugin, or in an older app, the block shows as an ordinary code block.

You can write toggle blocks yourself too, in any Markdown that Paseo renders: Markdown file previews, plans and pull request comments.

See [`examples/toggle-demo.md`](examples/toggle-demo.md) for every supported case.

## How it works

- **Client:** `client.addCodeBlockRenderer` handles the `toggle` and `toggle-open` languages and renders the body with Paseo's own `<Markdown>`, so tables, code and file links look the same as in the chat. It works on desktop, web, iOS and Android, in light and dark themes.
- **Server:** an `agent.open.before` hook appends a short instruction to the agent's system prompt when the provider supports it. The instruction explains when to use toggle blocks and how to nest code fences.

The plugin sends no data anywhere and needs no settings or accounts.

## Known limitations

- The expanded or collapsed state resets when Paseo remounts the block, for example while a reply is streaming.
- On iOS and Android, text selection stops at the block.
- Providers that do not accept appended system prompts never learn the syntax. Their messages still render toggle blocks that you or other agents write.

## Development

```bash
npm install
npm run typecheck
npm test
paseo plugin install /absolute/path/to/paseo-toggle-blocks
```

After each change, run `paseo plugin reload toggle-blocks`. Read the daemon-side output with `paseo plugin logs toggle-blocks`.

| Path | Contents |
| ---- | -------- |
| `index.client.tsx` | Registers the code block renderer |
| `client/toggle-block.tsx` | The collapsible block component |
| `shared/parse.ts` | Splits a block into title and body |
| `index.server.ts`, `server/instructions.ts` | The agent instruction hook |
| `docs/` | Setup guide in Russian, agent instructions, architecture notes |

## License

[MIT](LICENSE)
