import type { Id } from "@/convex/_generated/dataModel";

export type SessionStatus = "active" | "paused" | "completed";

export interface FocusSession {
  _id: Id<"sessions">;
  _creationTime: number;
  title?: string;
  tag: string;
  notes?: string;
  status: SessionStatus;
  startedAt: number;
  currentPauseStart?: number;
  totalPausedMs: number;
  endedAt?: number;
  duration?: number;
  createdAt: number;
}

export interface DateFilter {
  from?: string; // yyyy-mm-dd
  to?: string; // yyyy-mm-dd
}
