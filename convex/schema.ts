import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  sessions: defineTable({
    // optional label the user gives the session
    title: v.optional(v.string()),
    // one of the values in lib/constants.ts (TAGS)
    tag: v.string(),
    // freeform notes, added at the end of a session
    notes: v.optional(v.string()),
    // lifecycle of a session
    status: v.union(
      v.literal("active"),
      v.literal("paused"),
      v.literal("completed")
    ),
    // ms timestamp when the session was first started
    startedAt: v.number(),
    // ms timestamp of the most recent pause, if currently paused
    currentPauseStart: v.optional(v.number()),
    // accumulated paused time in ms, excluding any in-progress pause
    totalPausedMs: v.number(),
    // ms timestamp when the session was ended
    endedAt: v.optional(v.number()),
    // final focused duration in seconds (only set once completed)
    duration: v.optional(v.number()),
    // ms timestamp when the row was created (same as startedAt)
    createdAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_createdAt", ["createdAt"]),
});
