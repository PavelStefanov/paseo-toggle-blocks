# paseo-toggle-blocks

A [Paseo](https://paseo.sh) plugin that renders collapsible toggle blocks in agent chats.

> **Status:** early work in progress. Nothing to install yet.

## What it does

An agent writes a fenced code block with the `toggle` language. The first line is the title, and the rest is the body in Markdown. Paseo draws the block as a collapsible section instead of plain code:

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

- **Nested code blocks:** make the outer fence longer than the inner one (four backticks outside, three inside), or use `~~~toggle`.
- **Nested toggles:** each level adds one more backtick to its fence.
- **Fallback:** without the plugin, the block shows as an ordinary code block.

The plugin also gives agents a short instruction about when and how to use toggle blocks, so they use them for long logs, diffs and details.

## Requirements

- Paseo 0.23.0 or later on both the daemon and the app (`addCodeBlockRenderer`).
- Plugins enabled on the daemon (**Settings → Plugins → Enable plugins**).

## How it works

- **Client:** `client.addCodeBlockRenderer` handles the `toggle` and `toggle-open` languages and renders the body with Paseo's own `<Markdown>`. It works on desktop, web, iOS and Android, and in every theme.
- **Server:** an `agent.open.before` hook appends the syntax instructions to the agent's system prompt when the provider supports it.

## Known limitations

- The expanded/collapsed state resets when Paseo remounts the block, for example while a reply is streaming.
- On iOS and Android, text selection stops at the block.
