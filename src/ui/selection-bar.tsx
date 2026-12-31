import type { ReactNode } from "react";
import { ListChecks } from "lucide-react";
import { Checkbox } from "./checkbox.js";
import { Button } from "./button.js";
import { cn } from "../lib/utils.js";

/** Selection scope and actions are supplied by the consuming application. */
function SelectionBar({
  selectedCount,
  totalCount,
  onSelectAll,
  onClear,
  mode,
  disabled = false,
  children,
  description,
  className,
}: {
  selectedCount: number;
  totalCount: number;
  onSelectAll: (selected: boolean) => void;
  onClear: () => void;
  /** With an explicit mode, zero checked rows still allows a user to cancel. */
  mode?: { active: boolean; onEnter: () => void };
  disabled?: boolean;
  children?: ReactNode;
  description?: ReactNode;
  className?: string;
}) {
  const active = mode?.active ?? selectedCount > 0;
  return (
    <div
      data-slot="selection-bar"
      data-inline={mode ? "" : undefined}
      role="group"
      aria-label="列表选择与批量操作"
      className={cn(
        "shrink-0 border-b",
        !mode && "space-y-2 px-3 py-2",
        className,
      )}
    >
      <div className="flex min-h-8 flex-wrap items-center gap-2">
        <label className="flex min-h-8 cursor-pointer select-none items-center gap-2 text-xs">
          <Checkbox
            aria-label={`全选当前列表 ${totalCount} 项`}
            checked={
              selectedCount === 0
                ? false
                : selectedCount === totalCount
                  ? true
                  : "indeterminate"
            }
            disabled={disabled || totalCount === 0}
            onCheckedChange={(value) => onSelectAll(value === true)}
          />
          <span aria-live="polite" className="tabular-nums">
            {active
              ? `已选 ${selectedCount} 项`
              : mode
                ? `全选 ${totalCount} 项`
                : "全选当前列表"}
          </span>
        </label>
        {mode && active && selectedCount > 0 && children}
        {active ? (
          <Button
            size="sm"
            variant="ghost"
            aria-label={mode ? "取消多选" : undefined}
            className={mode ? undefined : "ml-auto"}
            disabled={disabled}
            onClick={onClear}
          >
            取消
          </Button>
        ) : (
          mode && (
            <Button
              size="sm"
              variant="ghost"
              disabled={disabled || !totalCount}
              onClick={mode.onEnter}
            >
              <ListChecks />
              多选
            </Button>
          )
        )}
      </div>
      {!mode && selectedCount > 0 && children && (
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      )}
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

export { SelectionBar };
