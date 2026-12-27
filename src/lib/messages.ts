import { MESSAGE_GROUPS, type MessageGroup } from "./content-schemas.ts";

/** Messages in group order, then `order`, then id; empty groups are left out. */
export function byGroup<
  M extends { id: string; data: { group: MessageGroup; order: number } },
>(messages: M[]): { group: MessageGroup; messages: M[] }[] {
  return MESSAGE_GROUPS.map((group) => ({
    group,
    messages: messages
      .filter((m) => m.data.group === group)
      .sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id)),
  })).filter((g) => g.messages.length);
}

/** "pacs.008.001.14" -> "pacs.008" */
export const shortId = (id: string) => id.split(".").slice(0, 2).join(".");

/** The lessons and flows that use a message. */
export function usesOf<
  L extends {
    entry: {
      data: {
        message?: string | undefined;
        alsoMessages: string[];
        tool?: { kind: string; id: string } | undefined;
      };
    };
  },
  F extends {
    data: {
      message: string;
      variants: { steps: { messageId?: string | undefined }[] }[];
    };
  },
>(id: string, lessons: L[], flows: F[]): { lessons: L[]; flows: F[] } {
  return {
    lessons: lessons.filter(
      ({ entry: { data } }) =>
        data.message === id ||
        data.alsoMessages.includes(id) ||
        (data.tool?.kind === "message" && data.tool.id === id),
    ),
    flows: flows.filter(
      ({ data }) =>
        data.message === id ||
        data.variants.some((v) => v.steps.some((s) => s.messageId === id)),
    ),
  };
}
