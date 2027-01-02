# Third-party notices

Hutian Design is distributed under the [MIT License](LICENSE). Third-party code retains its original copyright and license notices.

| Source | Use | License notice |
| --- | --- | --- |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | Adapted base component source | [MIT © 2023 shadcn](notices/shadcn-ui-LICENSE.txt) |
| [Radix UI](https://github.com/radix-ui/primitives) | Accessible component primitives | [MIT © 2022 WorkOS](notices/radix-ui-LICENSE.txt) |
| [assistant-ui](https://github.com/assistant-ui/assistant-ui) | Adapted chat components and runtime integration | [Package MIT notice](notices/assistant-ui-LICENSE.txt), [registry MIT notice](notices/assistant-ui-registry-LICENSE.txt) |
| [Beautiful UI](https://github.com/slev12397/beautiful-ui) | ThinkingState and ToolChips | [MIT © 2026 Shane Levine](src/beautiful-ui/NOTICE.md) |
| Beautiful UI ContextCards | Adapted citation components | [MIT and adaptation notes](src/beautiful-ui/NOTICE-context-cards.md) |
| [Dice UI](https://github.com/sadmann7/diceui) | FileUpload and supporting hooks | [MIT © 2024 Sadman Sakib](src/ui/NOTICE-dice-ui.md) |
| [FullCalendar](https://github.com/fullcalendar/fullcalendar) | Forma calendar view composition and React integration | [MIT © 2026 Adam Shaw](notices/fullcalendar-LICENSE.txt) |
| [Video.js](https://github.com/videojs/video.js) | React playback components and controls for chat video previews | [Apache-2.0 © Video.js contributors](notices/videojs-LICENSE.txt) |
| [React Flow](https://github.com/xyflow/xyflow) | Member and runtime relationship canvas | [MIT © 2019-2025 webkid GmbH](notices/react-flow-LICENSE.txt) |

Fixed source revisions and changes for Beautiful UI and Dice UI remain documented beside the adapted source. Other npm dependencies retain the licenses included in their distributions; see the package manifest and lockfile for the exact versions used.

## ZCode conversation selections

The files in `src/chat/selection/` adapt [zai-org/ZCode](https://github.com/zai-org/ZCode/tree/82a618d43999f50b22115cfba5d602ec2c6b9e8b/packages/ui/src) at 82a618d43999f50b22115cfba5d602ec2c6b9e8b under [Apache License 2.0](notices/ZCode-LICENSE.txt). See [upstream notice](notices/ZCode-NOTICE.md). Sources come from selection-comment, hooks/useTextSelection, lib/conversationSelection*, v4/ConversationSelectionTooltip, v4/SelectionActionMenu and i18n/locales/zh-CN. Changes include Matrix event anchors, separate quote and annotation commands, room and discussion scopes, shared controls, tokens and local messages. The original license continues to apply to these portions.

## ZCode side pane

The tab state transitions, overview, launcher and tab styles in `src/chat/workspace/`, `src/chat/output-workspace.tsx` and `src/styles/output-workspace.css` adapt [ZCode's UI](https://github.com/zai-org/ZCode/tree/82a618d43999f50b22115cfba5d602ec2c6b9e8b/packages/ui/src) at 82a618d under [Apache License 2.0](notices/ZCode-LICENSE.txt). See [upstream notice](notices/ZCode-NOTICE.md). Sources include app-shell/sidePaneTabSearch, SidePaneTabTrigger, SidePaneTabOverview, new-tab-launcher, plugin-ui/components/PluginUiLauncherItems, side-pane-full-view/model and ConversationHost, hooks/useAppPanels and lib/workspaceSidePane. Hutian uses room-scoped references, authorized files, browser navigation and persistent Matrix conversations.

## Cindy

Private chat editing adapts [longPasteText.ts, PastedTextChipNode.tsx, ComposerListNodes.ts, composerVim.ts and ChatInput.tsx](https://github.com/makecindy/cindy/tree/v0.1.218/apps/desktop/src/renderer/components/new-chat), Copyright 2026 XD Inc., [Apache License 2.0](notices/Cindy-LICENSE.txt). The adaptations use assistant-ui and Lexical, keep text in the existing draft, and scope Vim settings and registers by conversation.

The chat send control adapts [SendDeliveryTip.tsx and SendButton.tsx](https://github.com/makecindy/cindy/tree/v0.1.218/apps/desktop/src/renderer/components/new-chat) and related styles from Cindy v0.1.218. The menu uses hutianOS design tokens and delegates delivery to the host application. Copyright 2026 XD Inc. [Apache License 2.0](notices/Cindy-LICENSE.txt).

The optional theme rules in `src/styles/appearance.css` adapt [ChatBubble.tsx](https://github.com/makecindy/cindy/blob/v0.1.212/apps/desktop/src/renderer/components/chat/ChatBubble.tsx) and [globals.css](https://github.com/makecindy/cindy/blob/v0.1.212/apps/desktop/src/renderer/styles/globals.css) from Cindy v0.1.212 (XD Inc., Apache-2.0). They use the design system’s chat slots, prefixed color variables and shared wallpaper surface.

The opt-in text fade in `src/assistant-ui/rehype-stream-word-fade.ts`, `src/assistant-ui/stream-fade.tsx` and `src/styles/chat.css` adapts [rehypeStreamWordFade.ts](https://github.com/makecindy/cindy/blob/ac1bb38cef9b53ef2f06cd29d8c39d88d8a19d87/apps/desktop/src/renderer/components/chat/rehypeStreamWordFade.ts), [StreamFadeSpan.tsx](https://github.com/makecindy/cindy/blob/ac1bb38cef9b53ef2f06cd29d8c39d88d8a19d87/apps/desktop/src/renderer/components/chat/StreamFadeSpan.tsx) and [globals.css](https://github.com/makecindy/cindy/blob/ac1bb38cef9b53ef2f06cd29d8c39d88d8a19d87/apps/desktop/src/renderer/styles/globals.css) from Cindy v0.1.206 for assistant-ui and mounted, append-only execution text. Copyright 2026 XD Inc. [Notice and Apache License 2.0](notices/Cindy-LICENSE.txt).

The account card and menu in `src/ui/workbench.tsx` and `src/styles/workbench.css` adapt [Cindy v0.1.206 UserInfoSection](https://github.com/makecindy/cindy/blob/ac1bb38cef9b53ef2f06cd29d8c39d88d8a19d87/apps/desktop/src/renderer/components/sidebar/UserInfoSection.tsx) to caller-provided account details and shortcuts, rail previews and mobile drawers. Copyright 2026 XD Inc. [Notice and Apache License 2.0](notices/Cindy-LICENSE.txt).

The settings sections, cards and rows in `src/ui/settings.tsx` adapt [Cindy v0.1.206 settings-rows](https://github.com/makecindy/cindy/blob/ac1bb38cef9b53ef2f06cd29d8c39d88d8a19d87/apps/desktop/src/renderer/components/ui/settings-rows.tsx) to the Hutian Field components, labels and theme tokens. Copyright 2026 XD Inc. [Notice and Apache License 2.0](notices/Cindy-LICENSE.txt).

The chat question rail in `src/assistant-ui/message-nav-rail-model.ts` and `src/assistant-ui/message-nav-rail.tsx` adapts the layout, positioning and preview behavior of [messageNavRailModel.ts](https://github.com/makecindy/cindy/blob/v0.1.206/apps/desktop/src/renderer/components/chat/messageNavRailModel.ts) and [MessageNavRail.tsx](https://github.com/makecindy/cindy/blob/v0.1.206/apps/desktop/src/renderer/components/chat/MessageNavRail.tsx) from Cindy v0.1.206. Modified for assistant-ui and application-supplied message references. Copyright 2026 XD Inc. [Notice and Apache License 2.0](notices/Cindy-LICENSE.txt).

The optional palettes in `src/ui/appearance-themes.ts` adapt core colors from [Cindy v0.1.206 built-in themes](https://github.com/makecindy/cindy/tree/ac1bb38cef9b53ef2f06cd29d8c39d88d8a19d87/apps/desktop/src/renderer/themes/builtin) to Hutian semantic colors and contrast thresholds. Copyright 2026 XD Inc. [Notice and Apache License 2.0](notices/Cindy-LICENSE.txt).
