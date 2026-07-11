"use client";

import { TAGS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function TagSelector({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (tag: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {TAGS.map((tag) => {
        const active = tag.value === value;
        return (
          <button
            key={tag.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(tag.value)}
            className={cn(
              "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors duration-150 focus-ring disabled:opacity-50",
              active
                ? "border-transparent text-white"
                : "border-border dark:border-border-dark text-ink dark:text-ink-dark hover:bg-black/[0.03] dark:hover:bg-white/[0.06]"
            )}
            style={active ? { backgroundColor: tag.color } : undefined}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: active ? "white" : tag.color }}
            />
            {tag.label}
          </button>
        );
      })}
    </div>
  );
}
