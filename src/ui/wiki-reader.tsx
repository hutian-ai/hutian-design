import { useRef } from "react";
import { useWikiTableAlignment } from "../hooks/use-wiki-table-alignment.js";
import { CollapsibleNode } from "@lobehub/editor";
import {
  LexicalRenderer,
  type LexicalRendererProps,
} from "@lobehub/editor/renderer";
import type { WikiEditorFeature } from "./wiki-editor.js";
import type { SerializedEditorState } from "lexical";

export interface WikiEditorNode {
  type: string;
  version: number;
  children?: WikiEditorNode[];
  text?: string;
  [key: string]: unknown;
}

export interface WikiEditorData {
  root: WikiEditorNode;
}

const extraNodes = [CollapsibleNode];
const overrides: LexicalRendererProps["overrides"] = {
  collapsible(node, key, children) {
    return (
      <details key={key} open={node.collapsed ? undefined : true}>
        <summary>{node.title}</summary>
        {children?.slice(1)}
      </details>
    );
  },
};

export function WikiReader({
  value,
  features,
}: {
  value: WikiEditorData;
  features?: readonly WikiEditorFeature[];
}) {
  const host = useRef<HTMLDivElement>(null);
  useWikiTableAlignment(host);
  const fold = !features || features.includes("collapsible");
  return (
    <div ref={host}>
      <LexicalRenderer
        className="hutian-wiki-body"
        extraNodes={fold ? extraNodes : undefined}
        overrides={fold ? overrides : undefined}
        value={value as SerializedEditorState}
      />
    </div>
  );
}
