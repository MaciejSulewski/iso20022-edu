// The tool a lesson's front matter names: its page and the link wording.
type Kind = "message" | "flow" | "mapping";

/** Path relative to the page base. */
export const toolPath = (tool: { kind: Kind; id: string }) =>
  `${tool.kind}s/${tool.id}/`;

/** ui.en.json key of the lesson page's tool link text. */
export const toolLabelKey = (kind: Kind) =>
  kind === "flow"
    ? ("lesson.toolFlow" as const)
    : kind === "mapping"
      ? ("lesson.toolMapping" as const)
      : ("lesson.tool" as const);
