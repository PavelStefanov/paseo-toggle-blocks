import type { PluginHostProps } from "@getpaseo/plugin/client";
import { Markdown } from "@getpaseo/plugin/client/ui";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { ToggleBlock } from "../shared/parse";

interface ToggleBlockViewProps {
  block: ToggleBlock;
  streaming: boolean;
  workspaceId?: string;
  theme: PluginHostProps["theme"];
  layout: PluginHostProps["layout"];
}

export function ToggleBlockView({ block, streaming, workspaceId, theme, layout }: ToggleBlockViewProps) {
  const [open, setOpen] = useState(block.defaultOpen);
  const expandable = block.body !== "";
  const expanded = open && expandable;

  const styles = useMemo(() => {
    const fontSize = theme.fontSize?.base ?? 14;
    const paddingVertical = layout.compact ? 8 : 10;
    const paddingHorizontal = layout.compact ? 12 : 14;
    return {
      container: {
        marginVertical: 4,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: 8,
        backgroundColor: theme.colors.surface1,
        overflow: "hidden" as const,
      },
      header: {
        flexDirection: "row" as const,
        alignItems: "center" as const,
        gap: 8,
        paddingVertical,
        paddingHorizontal,
      },
      chevron: { width: 12, color: theme.colors.foregroundMuted, fontSize },
      title: { flex: 1, color: theme.colors.foreground, fontSize, fontWeight: "600" as const },
      status: { color: theme.colors.foregroundMuted, fontSize: theme.fontSize?.sm ?? 12 },
      body: {
        paddingHorizontal,
        paddingBottom: paddingVertical,
        borderTopWidth: 1,
        borderTopColor: theme.colors.border,
        paddingTop: paddingVertical,
      },
    };
  }, [theme, layout.compact]);

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={block.title}
        accessibilityState={expandable ? { expanded } : undefined}
        disabled={!expandable}
        onPress={() => setOpen((value) => !value)}
        style={styles.header}
      >
        <Text style={styles.chevron}>{expandable ? (expanded ? "▾" : "▸") : ""}</Text>
        <Text style={styles.title}>{block.title}</Text>
        {streaming ? <Text style={styles.status}>writing…</Text> : null}
      </Pressable>
      {expanded ? (
        <View style={styles.body}>
          <Markdown workspace={workspaceId}>{block.body}</Markdown>
        </View>
      ) : null}
    </View>
  );
}
