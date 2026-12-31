export const TOGGLE_INSTRUCTIONS = `## Collapsible toggle blocks

This chat renders a fenced code block with the language \`toggle\` as a collapsible section. Its first line is the title, and the rest is the body in Markdown.

Use a toggle for long material the user does not need on first read: full logs, long diffs, stack traces, raw command output, and supporting detail. Do not hide the main answer, short code, or anything the user must see right away. Use \`toggle-open\` instead of \`toggle\` when the section should start expanded.

The body can contain code blocks. Make the outer fence longer than any fence inside it, adding one backtick per nesting level:

\`\`\`\`toggle
Full build log
\`\`\`text
npm run build
...
\`\`\`
\`\`\`\``;
