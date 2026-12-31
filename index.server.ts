import type { PluginServerContext } from "@getpaseo/plugin/server";
import { TOGGLE_INSTRUCTIONS } from "./server/instructions";

export default function contribute(server: PluginServerContext) {
  server.addHook("agent.open.before", async ({ request }) => {
    if (!request.capabilities.appendSystemPrompt) return undefined;
    const current = request.appendSystemPrompt ?? [];
    if (current.includes(TOGGLE_INSTRUCTIONS)) return undefined;
    return { ...request, appendSystemPrompt: [...current, TOGGLE_INSTRUCTIONS] };
  });
  return () => {};
}
