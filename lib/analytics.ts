import type { FocusSession } from "./types";
import { addDaysToKey, dateKey } from "./utils";
import { WEEKDAY_LABELS, tagLabel } from "./constants";

function startOfWeek(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay(); // 0 = Sunday
  date.setDate(date.getDate() - day);
  date.setHours(0, 0, 0, 0);
  return date;
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export interface CoreStats {
  todaySeconds: number;
  weekSeconds: number;
  monthSeconds: number;
  lifetimeSeconds: number;
  currentStreak: number;
  longestStreak: number;
  averageSessionSeconds: number;
  totalSessions: number;
}

export function computeCoreStats(sessions: FocusSession[]): CoreStats {
  const now = new Date();
  const todayKey = dateKey(now);
  const weekStart = startOfWeek(now);
  const monthStart = startOfMonth(now);

  let todaySeconds = 0;
  let weekSeconds = 0;
  let monthSeconds = 0;
  let lifetimeSeconds = 0;

  const daysWithSessions = new Set<string>();

  for (const s of sessions) {
    const dur = s.duration ?? 0;
    lifetimeSeconds += dur;

    const started = new Date(s.startedAt);
    daysWithSessions.add(dateKey(started));

    if (dateKey(started) === todayKey) todaySeconds += dur;
    if (started >= weekStart) weekSeconds += dur;
    if (started >= monthStart) monthSeconds += dur;
  }

  const { currentStreak, longestStreak } = computeStreaks(daysWithSessions);

  const totalSessions = sessions.length;
  const averageSessionSeconds = totalSessions > 0 ? lifetimeSeconds / totalSessions : 0;

  return {
    todaySeconds,
    weekSeconds,
    monthSeconds,
    lifetimeSeconds,
    currentStreak,
    longestStreak,
    averageSessionSeconds,
    totalSessions,
  };
}

function computeStreaks(daysWithSessions: Set<string>): {
  currentStreak: number;
  longestStreak: number;
} {
  if (daysWithSessions.size === 0) return { currentStreak: 0, longestStreak: 0 };

  const sortedDays = Array.from(daysWithSessions).sort();

  // Longest streak: longest run of consecutive calendar days present in the set.
  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < sortedDays.length; i++) {
    if (addDaysToKey(sortedDays[i - 1], 1) === sortedDays[i]) {
      run += 1;
    } else {
      run = 1;
    }
    longestStreak = Math.max(longestStreak, run);
  }

  // Current streak: count back from today (or yesterday, if today has no
  // session logged yet so an in-progress day doesn't break the streak).
  const todayKey = dateKey(new Date());
  let cursor = daysWithSessions.has(todayKey) ? todayKey : addDaysToKey(todayKey, -1);
  let currentStreak = 0;
  while (daysWithSessions.has(cursor)) {
    currentStreak += 1;
    cursor = addDaysToKey(cursor, -1);
  }

  return { currentStreak, longestStreak };
}

export interface TrendPoint {
  label: string;
  seconds: number;
}

/** Focus time per day for the last `days` days (including today). */
export function dailyTrend(sessions: FocusSession[], days = 14): TrendPoint[] {
  const totals = new Map<string, number>();
  for (const s of sessions) {
    const key = dateKey(s.startedAt);
    totals.set(key, (totals.get(key) ?? 0) + (s.duration ?? 0));
  }

  const points: TrendPoint[] = [];
  const todayKey = dateKey(new Date());
  for (let i = days - 1; i >= 0; i--) {
    const key = addDaysToKey(todayKey, -i);
    const d = new Date(key);
    points.push({
      label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      seconds: totals.get(key) ?? 0,
    });
  }
  return points;
}

/** Focus time per week for the last `weeks` weeks. */
export function weeklyTrend(sessions: FocusSession[], weeks = 10): TrendPoint[] {
  const now = new Date();
  const currentWeekStart = startOfWeek(now);

  const buckets: { start: Date; seconds: number }[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const start = new Date(currentWeekStart);
    start.setDate(start.getDate() - i * 7);
    buckets.push({ start, seconds: 0 });
  }

  for (const s of sessions) {
    const started = new Date(s.startedAt);
    for (let i = buckets.length - 1; i >= 0; i--) {
      const bucketEnd = new Date(buckets[i].start);
      bucketEnd.setDate(bucketEnd.getDate() + 7);
      if (started >= buckets[i].start && started < bucketEnd) {
        buckets[i].seconds += s.duration ?? 0;
        break;
      }
    }
  }

  return buckets.map((b) => ({
    label: b.start.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    seconds: b.seconds,
  }));
}

/** Focus time per month for the last `months` months. */
export function monthlyTrend(sessions: FocusSession[], months = 8): TrendPoint[] {
  const now = new Date();
  const buckets: { year: number; month: number; seconds: number }[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ year: d.getFullYear(), month: d.getMonth(), seconds: 0 });
  }

  for (const s of sessions) {
    const started = new Date(s.startedAt);
    const bucket = buckets.find(
      (b) => b.year === started.getFullYear() && b.month === started.getMonth()
    );
    if (bucket) bucket.seconds += s.duration ?? 0;
  }

  return buckets.map((b) => ({
    label: new Date(b.year, b.month, 1).toLocaleDateString(undefined, {
      month: "short",
      year: "2-digit",
    }),
    seconds: b.seconds,
  }));
}

export interface TagSlice {
  tag: string;
  label: string;
  seconds: number;
}

export function tagBreakdown(sessions: FocusSession[]): TagSlice[] {
  const totals = new Map<string, number>();
  for (const s of sessions) {
    totals.set(s.tag, (totals.get(s.tag) ?? 0) + (s.duration ?? 0));
  }
  return Array.from(totals.entries())
    .map(([tag, seconds]) => ({ tag, label: tagLabel(tag), seconds }))
    .sort((a, b) => b.seconds - a.seconds);
}

export interface WeekdayPoint {
  label: string;
  seconds: number;
}

/** Total focus time grouped by day-of-week (Sun..Sat), for "most productive day". */
export function productiveDayOfWeek(sessions: FocusSession[]): WeekdayPoint[] {
  const totals = new Array(7).fill(0) as number[];
  for (const s of sessions) {
    const day = new Date(s.startedAt).getDay();
    totals[day] += s.duration ?? 0;
  }
  return WEEKDAY_LABELS.map((label, i) => ({ label, seconds: totals[i] }));
}

export interface HourPoint {
  hour: number;
  label: string;
  seconds: number;
}

/** Total focus time grouped by hour-of-day (0..23), for "most productive hour". */
export function productiveHourOfDay(sessions: FocusSession[]): HourPoint[] {
  const totals = new Array(24).fill(0) as number[];
  for (const s of sessions) {
    const hour = new Date(s.startedAt).getHours();
    totals[hour] += s.duration ?? 0;
  }
  return totals.map((seconds, hour) => ({
    hour,
    label:
      hour === 0
        ? "12am"
        : hour < 12
        ? `${hour}am`
        : hour === 12
        ? "12pm"
        : `${hour - 12}pm`,
    seconds,
  }));
}

export interface HeatmapDay {
  date: string; // yyyy-MM-dd
  seconds: number;
}

/** Per-day totals for the last `days` days, oldest first, for the calendar heatmap. */
export function heatmapData(sessions: FocusSession[], days = 371): HeatmapDay[] {
  const totals = new Map<string, number>();
  for (const s of sessions) {
    const key = dateKey(s.startedAt);
    totals.set(key, (totals.get(key) ?? 0) + (s.duration ?? 0));
  }

  const todayKey = dateKey(new Date());
  const result: HeatmapDay[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const key = addDaysToKey(todayKey, -i);
    result.push({ date: key, seconds: totals.get(key) ?? 0 });
  }
  return result;
}

export function mostProductiveDay(sessions: FocusSession[]): WeekdayPoint | null {
  const data = productiveDayOfWeek(sessions);
  const withSessions = data.filter((d) => d.seconds > 0);
  if (withSessions.length === 0) return null;
  return withSessions.reduce((best, d) => (d.seconds > best.seconds ? d : best));
}

export function mostProductiveHour(sessions: FocusSession[]): HourPoint | null {
  const data = productiveHourOfDay(sessions);
  const withSessions = data.filter((d) => d.seconds > 0);
  if (withSessions.length === 0) return null;
  return withSessions.reduce((best, d) => (d.seconds > best.seconds ? d : best));
}
