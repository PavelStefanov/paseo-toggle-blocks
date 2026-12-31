Toggle blocks adds collapsible sections to agent chats. Long material such as full logs, diffs, stack traces and raw command output appears as a one-line title that you press to expand.

## How it works

An agent writes a fenced code block with the language `toggle`. The first line becomes the title, and the rest is the body, rendered as normal Markdown with tables, code and file links. A `toggle-open` block starts expanded. To put code inside a toggle, the outer fence uses more backticks than the inner one.

The plugin adds a short instruction to each agent's system prompt so agents know when to use toggle blocks and how to write them. Agents that are already open receive it before their next prompt. Providers that do not accept appended instructions do not learn the syntax, but toggle blocks still render in their chats.

Toggle blocks also render in other Markdown that Paseo shows, such as Markdown file previews, plans and pull request comments.

## Setup

Requires Paseo 0.23.0 or later on both the daemon and the app. There are no settings, accounts or tokens.

## Data and limits

The plugin reads only the text of toggle blocks on screen and makes no network requests of its own. The fixed instruction it appends to each agent's system prompt is sent to that agent's provider along with the rest of the prompt. It contains no user data. Without the plugin, or in an older app, a toggle block shows as an ordinary code block.

The expanded or collapsed state is kept while the app is open and resets after the app restarts. On iOS and Android, text selection stops at the block.
