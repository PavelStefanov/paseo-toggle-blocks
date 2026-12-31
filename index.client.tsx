import type { PluginClientContext } from "@getpaseo/plugin/client";
import { ToggleBlockView } from "./client/toggle-block";
import { parseToggle, TOGGLE_LANGUAGES } from "./shared/parse";

export default function contribute(client: PluginClientContext) {
  // Apps older than Paseo 0.23.0 have no addCodeBlockRenderer and keep showing plain code.
  if (!client.addCodeBlockRenderer) return () => {};
  return client.addCodeBlockRenderer({
    id: "toggle",
    languages: TOGGLE_LANGUAGES,
    // A plain function: hooks live in ToggleBlockView.
    render(input) {
      return (
        <ToggleBlockView
          block={parseToggle(input.code, input.language)}
          streaming={input.phase === "streaming"}
          workspaceId={input.context === "global" ? undefined : input.workspaceId}
          theme={input.theme}
          layout={input.layout}
        />
      );
    },
  });
}
