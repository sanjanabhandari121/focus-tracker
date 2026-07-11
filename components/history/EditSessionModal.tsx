"use client";

import { useEffect, useState } from "react";
import type { FocusSession } from "@/lib/types";
import { Modal } from "../ui/Modal";
import { TagSelector } from "../session/TagSelector";
import { Button } from "../ui/Button";

export function EditSessionModal({
  session,
  onClose,
  onSave,
}: {
  session: FocusSession | null;
  onClose: () => void;
  onSave: (updates: { title?: string; tag: string; notes?: string; duration: number }) => void;
}) {
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("");
  const [notes, setNotes] = useState("");
  const [minutes, setMinutes] = useState(0);

  useEffect(() => {
    if (!session) return;
    setTitle(session.title ?? "");
    setTag(session.tag);
    setNotes(session.notes ?? "");
    setMinutes(Math.round((session.duration ?? 0) / 60));
  }, [session]);

  return (
    <Modal open={!!session} onClose={onClose} title="Edit session">
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted dark:text-muted-dark">
            Title
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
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
            Duration (minutes)
          </label>
          <input
            type="number"
            min={0}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className="w-full rounded-xl border border-border dark:border-border-dark bg-canvas dark:bg-canvas-dark px-3.5 py-2.5 text-sm focus-ring"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted dark:text-muted-dark">
            Notes
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full resize-none rounded-xl border border-border dark:border-border-dark bg-canvas dark:bg-canvas-dark px-3.5 py-2.5 text-sm focus-ring"
          />
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          onClick={() =>
            onSave({
              title: title.trim() || undefined,
              tag,
              notes: notes.trim() || undefined,
              duration: Math.max(0, Math.round(minutes * 60)),
            })
          }
        >
          Save changes
        </Button>
      </div>
    </Modal>
  );
}
