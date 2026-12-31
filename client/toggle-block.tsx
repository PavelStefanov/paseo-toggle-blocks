import type { PluginHostProps } from "@getpaseo/plugin/client";
import { Markdown } from "@getpaseo/plugin/client/ui";
import { useCallback, useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { ToggleBlock } from "../shared/parse";
import { readOpen, writeOpen } from "./open-state";

interface ToggleBlockViewProps {
  block: ToggleBlock;
  /** Identifies this block across remounts, so its open state survives them. */
  stateKey: string;
  streaming: boolean;
  workspaceId?: string;
  theme: PluginHostProps["theme"];
  layout: PluginHostProps["layout"];
}

export function ToggleBlockView({
  block,
  stateKey,
  streaming,
  workspaceId,
  theme,
  layout,
}: ToggleBlockViewProps) {
  const [open, setOpen] = useState(() => readOpen(stateKey) ?? block.defaultOpen);
  const expandable = block.body !== "";
  const expanded = open && expandable;
  const toggle = useCallback(() => {
    setOpen((value) => {
      writeOpen(stateKey, !value);
      return !value;
    });
  }, [stateKey]);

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
        // The chat makes assistant text selectable. A press that starts a text selection is
        // cancelled on web, so the header opts out of selection.
        userSelect: "none" as const,
        cursor: expandable ? ("pointer" as const) : ("auto" as const),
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
  }, [theme, layout.compact, expandable]);

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={block.title}
        accessibilityState={expandable ? { expanded } : undefined}
        disabled={!expandable}
        onPress={toggle}
        style={styles.header}
      >
        <Text selectable={false} style={styles.chevron}>
          {expandable ? (expanded ? "▾" : "▸") : ""}
        </Text>
        <Text selectable={false} style={styles.title}>
          {block.title}
        </Text>
        {streaming ? (
          <Text selectable={false} style={styles.status}>
            writing…
          </Text>
        ) : null}
      </Pressable>
      {expanded ? (
        <View style={styles.body}>
          <Markdown workspace={workspaceId}>{block.body}</Markdown>
        </View>
      ) : null}
    </View>
  );
}
