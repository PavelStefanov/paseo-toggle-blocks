# Setting up toggle-blocks

## 1. Install the plugin

You need Paseo 0.23.0 or later on both the app and the daemon.

1. Enable plugins: **Settings → Plugins → Enable plugins**.
2. Install the plugin in one of two ways:
   - **In the app:** paste `git:PavelStefanov/paseo-toggle-blocks` into **Settings → Plugins → Plugin source** and select **Install plugin**.
   - **In a terminal:**
     ```bash
     paseo plugin add git:PavelStefanov/paseo-toggle-blocks
     ```
3. Check that the plugin is running:
   ```bash
   paseo plugin ls    # toggle-blocks → running
   ```

Toggle blocks now collapse wherever Paseo renders Markdown: agent chats, `.md` file previews, plans and pull request comments.

## 2. Teach agents to write toggle blocks

The plugin adds a short instruction to each agent when its session opens. Whether the agent receives it depends on the provider.

| Agent | What to do |
| ----- | ---------- |
| Claude Code | Nothing |
| Codex (CLI 0.121.0 or later) | Nothing |
| OpenCode, Pi, Oh My Pi, Muse Code | Probably nothing; check the log (step 3) |
| ACP agents: GitHub Copilot, Mistral Vibe, Antigravity, fx, Hoplite, the ACP catalog | Add the instruction manually (below) |
| Provider plugins | Depends on the plugin; check the log |

Agents that are already open receive the instruction before their next prompt. Testing with a new agent is simplest.

### Manual setup

If an agent does not accept instructions from Paseo, put them where the agent reads its own rules.

1. Copy the text from [`agent-instructions.md`](agent-instructions.md).
2. Add it to the agent's instructions file:
   - **One project:** `AGENTS.md` in the repository root. Most agents read it, including Codex, GitHub Copilot and OpenCode.
   - **Every project:** the agent's global instructions file. See the agent's documentation for its location.
   - **Claude Code** reads `CLAUDE.md`, but it does not need manual setup.

Add the instruction only for agents that run in Paseo. In a plain terminal, a toggle block is just a code block.

If the plugin already delivers the instruction to an agent, do not repeat it in `AGENTS.md`, an agent profile or `daemon.appendSystemPrompt`, or the agent receives it twice.

## 3. Check that the agent knows about toggle blocks

1. Open a new agent and send a prompt that produces every variant from [`examples/toggle-demo.md`](../examples/toggle-demo.md):
   ```text
   Show me every toggle block variant in one reply, without running any tools:
   1. A collapsed toggle with plain text inside.
   2. A collapsed toggle with only a code block inside, for example a short test log.
   3. A collapsed toggle with both text and a bash code block.
   4. A toggle-open block that starts expanded.
   5. A toggle with only a title and no body.
   Give each block a short title that says what it shows.
   ```
   Press each title: collapsed blocks expand, and expanded ones collapse.
2. Read the plugin log:
   ```bash
   paseo plugin logs toggle-blocks
   ```
   - `claude: instructions added` means the agent received the instruction.
   - `copilot: provider does not accept instructions, skipped` means that agent needs manual setup (see above).

## Update and remove

```bash
paseo plugin update toggle-blocks    # review and install a newer version
paseo plugin disable toggle-blocks   # turn off: toggle blocks become ordinary code blocks again
paseo plugin remove toggle-blocks    # uninstall
```
