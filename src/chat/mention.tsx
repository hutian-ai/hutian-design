"use client";

/** Shared appearance for a selected member in the composer and sent text. */
export function ChatMention({
  id,
  label,
  ariaLabel = `提及 ${label}`,
  onActivate,
}: {
  id: string;
  label: string;
  ariaLabel?: string;
  onActivate?: () => void;
}) {
  const className =
    "aui-directive-chip mx-0.5 inline-flex items-baseline gap-0.5 rounded border border-primary/20 bg-primary/10 px-1 text-sm text-foreground";
  const content = (
    <>
      <span className="text-primary">@</span>
      {label}
    </>
  );
  if (onActivate)
    return (
      <button
        type="button"
        data-slot="chat-mention-chip"
        data-member-id={id}
        className={`${className} cursor-pointer hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        onClick={onActivate}
      >
        {content}
      </button>
    );
  return (
    <span
      data-slot="chat-mention-chip"
      data-member-id={id}
      className={className}
      aria-label={ariaLabel}
    >
      {content}
    </span>
  );
}
