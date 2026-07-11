"use client";

import type { FocusSession } from "@/lib/types";
import { TagBadge } from "../ui/Badge";
import { formatDuration, formatFriendlyDate, formatTime } from "@/lib/utils";
import { Pencil, Trash2 } from "lucide-react";

export function SessionCard({
  session,
  onEdit,
  onDelete,
}: {
  session: FocusSession;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="group flex items-start justify-between gap-4 rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark p-4 transition-colors duration-150 hover:border-brand-300 dark:hover:border-brand-700">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <TagBadge tag={session.tag} />
          <span className="text-xs text-muted dark:text-muted-dark">
            {formatFriendlyDate(session.startedAt)} · {formatTime(session.startedAt)}
          </span>
        </div>
        {session.title && (
          <p className="mt-2 truncate text-sm font-medium text-ink dark:text-ink-dark">
            {session.title}
          </p>
        )}
        {session.notes && (
          <p className="mt-1 line-clamp-2 text-sm text-muted dark:text-muted-dark">
            {session.notes}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="text-sm font-semibold tabular-nums text-brand-700 dark:text-brand-400">
          {formatDuration(session.duration ?? 0)}
        </span>
        <div className="flex items-center gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
          <button
            onClick={onEdit}
            aria-label="Edit session"
            className="rounded-lg p-1.5 text-muted hover:bg-black/[0.04] dark:hover:bg-white/[0.06] hover:text-ink dark:hover:text-ink-dark focus-ring"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={onDelete}
            aria-label="Delete session"
            className="rounded-lg p-1.5 text-muted hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400 focus-ring"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
