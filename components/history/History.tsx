"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useMemo, useState } from "react";
import { SessionCard } from "./SessionCard";
import { EditSessionModal } from "./EditSessionModal";
import type { FocusSession } from "@/lib/types";
import { TAGS } from "@/lib/constants";
import { cn, dateKey } from "@/lib/utils";
import { Search } from "lucide-react";

export function History() {
  const sessions = useQuery(api.sessions.listSessions);
  const updateSession = useMutation(api.sessions.updateSession);
  const deleteSession = useMutation(api.sessions.deleteSession);

  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [editing, setEditing] = useState<FocusSession | null>(null);

  const filtered = useMemo(() => {
    if (!sessions) return [];
    const q = search.trim().toLowerCase();
    return (sessions as FocusSession[]).filter((s) => {
      if (tagFilter !== "all" && s.tag !== tagFilter) return false;
      if (q) {
        const haystack = `${s.title ?? ""} ${s.notes ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      const key = dateKey(s.startedAt);
      if (from && key < from) return false;
      if (to && key > to) return false;
      return true;
    });
  }, [sessions, search, tagFilter, from, to]);

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or notes…"
            className="w-full rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark py-2.5 pl-9 pr-3.5 text-sm focus-ring"
          />
        </div>
        <select
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
          className="rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark px-3.5 py-2.5 text-sm text-ink dark:text-ink-dark focus-ring"
        >
          <option value="all">All tags</option>
          {TAGS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark px-3 py-2.5 text-sm text-ink dark:text-ink-dark focus-ring"
          />
          <span className="text-xs text-muted">to</span>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark px-3 py-2.5 text-sm text-ink dark:text-ink-dark focus-ring"
          />
        </div>
      </div>

      {sessions === undefined ? (
        <div className="flex h-40 items-center justify-center text-sm text-muted">Loading…</div>
      ) : filtered.length === 0 ? (
        <EmptyState hasSessions={sessions.length > 0} />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((s) => (
            <SessionCard
              key={s._id}
              session={s as FocusSession}
              onEdit={() => setEditing(s as FocusSession)}
              onDelete={() => {
                if (confirm("Delete this session? This can't be undone.")) {
                  deleteSession({ id: s._id });
                }
              }}
            />
          ))}
        </div>
      )}

      <EditSessionModal
        session={editing}
        onClose={() => setEditing(null)}
        onSave={async (updates) => {
          if (!editing) return;
          await updateSession({ id: editing._id, ...updates });
          setEditing(null);
        }}
      />
    </div>
  );
}

function EmptyState({ hasSessions }: { hasSessions: boolean }) {
  return (
    <div
      className={cn(
        "flex h-40 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border dark:border-border-dark text-center"
      )}
    >
      <p className="text-sm font-medium text-ink dark:text-ink-dark">
        {hasSessions ? "No sessions match your filters" : "No sessions yet"}
      </p>
      <p className="text-xs text-muted dark:text-muted-dark">
        {hasSessions ? "Try clearing search or filters." : "Start your first focus session to see it here."}
      </p>
    </div>
  );
}
