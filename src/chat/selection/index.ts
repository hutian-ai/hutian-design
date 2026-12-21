// Adapted for Hutian from zai-org/ZCode 82a618d (Apache-2.0). See THIRD_PARTY_NOTICES.md.
export { SelectionCommentEditor } from "./SelectionCommentEditor.js";
export {
  AnnotationNumber,
  annotationVariant,
  type AnnotationNumberVariant,
} from "./AnnotationNumber.js";
export {
  ConversationAnnotationMarks,
  type AnnotationMarkItem,
} from "./ConversationAnnotationMarks.js";
export {
  ANNOTATION_UNDO_MS,
  deleteConversationAnnotationWithUndo,
  useConversationAnnotationScope,
} from "./annotationActions.js";
export {
  describeSelectionTextAnchor,
  readSelectionText,
  selectionCodeSignature,
} from "./textAnchor.js";
