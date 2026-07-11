"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useEffect, useMemo, useState } from "react";
import { TagSelector } from "./TagSelector";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { TAGS } from "@/lib/constants";
import { formatClock, formatDuration } from "@/lib/utils";
import { Pause, Play, Square, Trash2 } from "lucide-react";
import { TagBadge } from "../ui/Badge";

export function FocusSessionPanel() {
  const active = useQuery(api.sessions.getActiveSession);
  const startSession = useMutation(api.sessions.startSession);
  const pauseSession = useMutation(api.sessions.pauseSession);
  const resumeSession = useMutation(api.sessions.resumeSession);
  const endSession = useMutation(api.sessions.endSession);
  const discardSession = useMutation(api.sessions.discardActiveSession);

  const [title, setTitle] = useState("");
  const [tag, setTag] = useState(TAGS[0].value);
  const [starting, setStarting] = useState(false);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active || active.status !== "active") return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);

  const elapsedSeconds = useMemo(() => {
    if (!active) return 0;
    // While paused, freeze the clock at the moment the pause started.
    const clockNow =
      active.status === "paused" && active.currentPauseStart ? active.currentPauseStart : now;
    return Math.max(0, Math.round((clockNow - active.startedAt - active.totalPausedMs) / 1000));
  }, [active, now]);

  if (active === undefined) {
    return (
      <Card className="animate-fade-in">
        <div className="flex h-64 items-center justify-center text-sm text-muted">
          Loading…
        </div>
      </Card>
    );
  }

  if (!active) {
    return (
      <Card className="animate-fade-in">
        <h2 className="text-lg font-semibold text-ink dark:text-ink-dark">
          Start a focus session
        </h2>
        <p className="mt-1 text-sm text-muted dark:text-muted-dark">
          Pick a tag, add an optional title, and begin.
        </p>

        <div className="mt-6 space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted dark:text-muted-dark">
              Title (optional)
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Chapter 4 reading"
              className="w-full rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark px-3.5 py-2.5 text-sm text-ink dark:text-ink-dark placeholder:text-muted/70 focus-ring"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted dark:text-muted-dark">
              Tag
            </label>
            <TagSelector value={tag} onChange={setTag} />
          </div>

          <Button
            size="lg"
            className="w-full"
            disabled={starting}
            onClick={async () => {
              setStarting(true);
              try {
                await startSession({ title: title.trim() || undefined, tag });
                setTitle("");
              } finally {
                setStarting(false);
              }
            }}
          >
            <Play className="h-4 w-4" />
            Start session
          </Button>
        </div>
      </Card>
    );
  }

  const isPaused = active.status === "paused";

  return (
    <Card className="animate-fade-in">
      <div className="flex flex-col items-center py-6">
        <div className="relative mb-6 flex h-40 w-40 items-center justify-center">
          {!isPaused && (
            <span className="absolute inset-0 rounded-full bg-brand-500/20 animate-pulse-ring" />
          )}
          <div
            className={`relative flex h-36 w-36 items-center justify-center rounded-full border-4 ${
              isPaused
                ? "border-border dark:border-border-dark"
                : "border-brand-500"
            } bg-surface dark:bg-surface-dark`}
          >
            <span className="font-mono text-2xl font-semibold tabular-nums text-ink dark:text-ink-dark">
              {formatClock(elapsedSeconds)}
            </span>
          </div>
        </div>

        <div className="mb-1 flex items-center gap-2">
          <TagBadge tag={active.tag} />
          {isPaused && (
            <span className="rounded-full bg-black/[0.05] dark:bg-white/[0.08] px-2.5 py-1 text-xs font-medium text-muted dark:text-muted-dark">
              Paused
            </span>
          )}
        </div>
        {active.title && (
          <p className="mt-1 text-sm font-medium text-ink dark:text-ink-dark">
            {active.title}
          </p>
        )}

        <div className="mt-6 flex items-center gap-3">
          {isPaused ? (
            <Button onClick={() => resumeSession({ id: active._id })}>
              <Play className="h-4 w-4" />
              Resume
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => pauseSession({ id: active._id })}>
              <Pause className="h-4 w-4" />
              Pause
            </Button>
          )}
          <EndSessionButton
            sessionId={active._id}
            defaultTitle={active.title}
            defaultTag={active.tag}
            onEnd={endSession}
          />
          <Button
            variant="ghost"
            size="sm"
            aria-label="Discard session"
            onClick={() => {
              if (confirm("Discard this session without saving it?")) {
                discardSession({ id: active._id });
              }
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        <p className="mt-4 text-xs text-muted dark:text-muted-dark">
          Elapsed so far: {formatDuration(elapsedSeconds)}
        </p>
      </div>
    </Card>
  );
}

function EndSessionButton({
  sessionId,
  defaultTitle,
  defaultTag,
  onEnd,
}: {
  sessionId: Id<"sessions">;
  defaultTitle?: string;
  defaultTag: string;
  onEnd: ReturnType<typeof useMutation<typeof api.sessions.endSession>>;
}) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [title, setTitle] = useState(defaultTitle ?? "");
  const [tag, setTag] = useState(defaultTag);
  const [submitting, setSubmitting] = useState(false);

  if (!open) {
    return (
      <Button variant="primary" onClick={() => setOpen(true)}>
        <Square className="h-4 w-4" />
        End
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="relative w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-surface dark:bg-surface-dark border border-border dark:border-border-dark p-6 shadow-xl animate-scale-in">
        <h3 className="mb-4 text-base font-semibold text-ink dark:text-ink-dark">
          Wrap up this session
        </h3>
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted dark:text-muted-dark">
              Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Optional title"
              className="w-full rounded-xl border border-border dark:border-border-dark bg-canvas dark:bg-canvas-dark px-3.5 py-2.5 text-sm focus-ring"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted dark:text-muted-dark">
              Tag
            </label>
            <TagSelector value={tag} onChange={setTag} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted dark:text-muted-dark">
              Notes (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="What did you get done?"
              className="w-full resize-none rounded-xl border border-border dark:border-border-dark bg-canvas dark:bg-canvas-dark px-3.5 py-2.5 text-sm focus-ring"
            />
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            disabled={submitting}
            onClick={async () => {
              setSubmitting(true);
              try {
                await onEnd({
                  id: sessionId,
                  title: title.trim() || undefined,
                  tag,
                  notes: notes.trim() || undefined,
                });
                setOpen(false);
              } finally {
                setSubmitting(false);
              }
            }}
          >
            Save session
          </Button>
        </div>
      </div>
    </div>
  );
}
