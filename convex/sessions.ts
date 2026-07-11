import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Returns the single session that is currently active or paused, if any.
 * The UI uses this to restore an in-progress timer after a page refresh.
 */
export const getActiveSession = query({
  args: {},
  handler: async (ctx) => {
    const active = await ctx.db
      .query("sessions")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .first();
    if (active) return active;

    const paused = await ctx.db
      .query("sessions")
      .withIndex("by_status", (q) => q.eq("status", "paused"))
      .first();
    return paused ?? null;
  },
});

/** Returns every completed session, most recent first. */
export const listSessions = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("sessions")
      .withIndex("by_status", (q) => q.eq("status", "completed"))
      .order("desc")
      .collect();
  },
});

export const startSession = mutation({
  args: {
    title: v.optional(v.string()),
    tag: v.string(),
  },
  handler: async (ctx, args) => {
    const existingActive = await ctx.db
      .query("sessions")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .first();
    const existingPaused = await ctx.db
      .query("sessions")
      .withIndex("by_status", (q) => q.eq("status", "paused"))
      .first();
    if (existingActive || existingPaused) {
      throw new Error("A focus session is already in progress.");
    }

    const now = Date.now();
    return await ctx.db.insert("sessions", {
      title: args.title && args.title.length > 0 ? args.title : undefined,
      tag: args.tag,
      status: "active",
      startedAt: now,
      totalPausedMs: 0,
      createdAt: now,
    });
  },
});

export const pauseSession = mutation({
  args: { id: v.id("sessions") },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.id);
    if (!session || session.status !== "active") return;
    await ctx.db.patch(args.id, {
      status: "paused",
      currentPauseStart: Date.now(),
    });
  },
});

export const resumeSession = mutation({
  args: { id: v.id("sessions") },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.id);
    if (!session || session.status !== "paused") return;
    const pausedMs = session.currentPauseStart
      ? Date.now() - session.currentPauseStart
      : 0;
    await ctx.db.patch(args.id, {
      status: "active",
      totalPausedMs: session.totalPausedMs + pausedMs,
      currentPauseStart: undefined,
    });
  },
});

export const endSession = mutation({
  args: {
    id: v.id("sessions"),
    title: v.optional(v.string()),
    tag: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.id);
    if (!session) return;

    const now = Date.now();
    let totalPausedMs = session.totalPausedMs;
    if (session.status === "paused" && session.currentPauseStart) {
      totalPausedMs += now - session.currentPauseStart;
    }
    const durationSeconds = Math.max(
      0,
      Math.round((now - session.startedAt - totalPausedMs) / 1000)
    );

    await ctx.db.patch(args.id, {
      status: "completed",
      endedAt: now,
      totalPausedMs,
      currentPauseStart: undefined,
      duration: durationSeconds,
      title: args.title !== undefined ? args.title : session.title,
      tag: args.tag ?? session.tag,
      notes: args.notes !== undefined ? args.notes : session.notes,
    });
  },
});

/** Discards an in-progress session without recording it (e.g. started by mistake). */
export const discardActiveSession = mutation({
  args: { id: v.id("sessions") },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.id);
    if (!session || session.status === "completed") return;
    await ctx.db.delete(args.id);
  },
});

export const updateSession = mutation({
  args: {
    id: v.id("sessions"),
    title: v.optional(v.string()),
    tag: v.optional(v.string()),
    notes: v.optional(v.string()),
    duration: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, ...rest } = args;
    const updates: Record<string, unknown> = {};
    if (rest.title !== undefined) updates.title = rest.title;
    if (rest.tag !== undefined) updates.tag = rest.tag;
    if (rest.notes !== undefined) updates.notes = rest.notes;
    if (rest.duration !== undefined) updates.duration = rest.duration;
    await ctx.db.patch(id, updates);
  },
});

export const deleteSession = mutation({
  args: { id: v.id("sessions") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
