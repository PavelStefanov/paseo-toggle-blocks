import type { PluginServerContext } from "@getpaseo/plugin/server";
import { TOGGLE_INSTRUCTIONS } from "./server/instructions";

export default function contribute(server: PluginServerContext) {
  server.addHook("agent.open.before", async ({ request }) => {
    if (request.purpose !== "interactive") return undefined;
    if (!request.capabilities.appendSystemPrompt) {
      // Shown in `paseo plugin logs toggle-blocks` so users can tell which providers need manual setup.
      console.log(`[toggle-blocks] ${request.provider}: provider does not accept instructions, skipped`);
      return undefined;
    }
    const current = request.appendSystemPrompt ?? [];
    if (current.includes(TOGGLE_INSTRUCTIONS)) return undefined;
    console.log(`[toggle-blocks] ${request.provider}: instructions added`);
    return { ...request, appendSystemPrompt: [...current, TOGGLE_INSTRUCTIONS] };
  });
  return () => {};
}
