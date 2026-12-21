// Adapted for Hutian from zai-org/ZCode 82a618d (Apache-2.0). See THIRD_PARTY_NOTICES.md.
import { CONVERSATION_SELECTION_MAX_TEXT_LENGTH } from "./conversationSelectionReference.js";

export type ConversationSelectionGuardResult =
  "eligible" | "ineligible" | "single-limit";

const CONVERSATION_SELECTION_EXCLUDED_SELECTOR = [
  "button",
  "input",
  "textarea",
  "[role='button']",
  "[role='dialog']",
  '[data-slot="aui_composer-shell"]',
  "[data-conversation-selection-tooltip]",
].join(",");

export function hasExcludedConversationSelectionEndpoint(
  startElement: Element | null | undefined,
  endElement: Element | null | undefined,
): boolean {
  return Boolean(
    startElement?.closest(CONVERSATION_SELECTION_EXCLUDED_SELECTOR) ||
    endElement?.closest(CONVERSATION_SELECTION_EXCLUDED_SELECTOR),
  );
}

export function guardConversationSelectionCandidate(input: {
  enabled: boolean;
  sameRow: boolean;
  insideTimeline: boolean;
  excluded: boolean;
  sameSelectableRegion: boolean;
  supportedContent: boolean;
  text: string;
  hasLayout: boolean;
}): ConversationSelectionGuardResult {
  if (
    !input.enabled ||
    !input.sameRow ||
    !input.insideTimeline ||
    input.excluded ||
    !input.sameSelectableRegion ||
    !input.supportedContent ||
    !input.text ||
    !input.hasLayout
  ) {
    return "ineligible";
  }
  return input.text.length > CONVERSATION_SELECTION_MAX_TEXT_LENGTH
    ? "single-limit"
    : "eligible";
}
