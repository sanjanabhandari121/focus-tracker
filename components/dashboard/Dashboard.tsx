"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useMemo } from "react";
import type { FocusSession } from "@/lib/types";
import {
  computeCoreStats,
  dailyTrend,
  weeklyTrend,
  monthlyTrend,
  tagBreakdown,
  productiveDayOfWeek,
  productiveHourOfDay,
  heatmapData,
  mostProductiveDay,
  mostProductiveHour,
} from "@/lib/analytics";
import { StatsCards } from "./StatsCards";
import { DailyTrendChart } from "./DailyTrendChart";
import { WeeklyTrendChart } from "./WeeklyTrendChart";
import { MonthlyTrendChart } from "./MonthlyTrendChart";
import { TagPieChart } from "./TagPieChart";
import { ProductiveDayChart } from "./ProductiveDayChart";
import { ProductiveHourChart } from "./ProductiveHourChart";
import { CalendarHeatmap } from "./CalendarHeatmap";

export function Dashboard() {
  const sessions = useQuery(api.sessions.listSessions) as FocusSession[] | undefined;

  const analytics = useMemo(() => {
    const list = sessions ?? [];
    return {
      stats: computeCoreStats(list),
      daily: dailyTrend(list),
      weekly: weeklyTrend(list),
      monthly: monthlyTrend(list),
      tags: tagBreakdown(list),
      byDay: productiveDayOfWeek(list),
      byHour: productiveHourOfDay(list),
      heatmap: heatmapData(list),
      bestDay: mostProductiveDay(list),
      bestHour: mostProductiveHour(list),
    };
  }, [sessions]);

  if (sessions === undefined) {
    return <div className="flex h-64 items-center justify-center text-sm text-muted">Loading…</div>;
  }

  if (sessions.length === 0) {
    return (
      <div className="animate-fade-in flex h-64 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border dark:border-border-dark text-center">
        <p className="text-sm font-medium text-ink dark:text-ink-dark">No analytics yet</p>
        <p className="text-xs text-muted dark:text-muted-dark">
          Complete a focus session to start seeing your trends here.
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-5">
      <StatsCards stats={analytics.stats} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <DailyTrendChart data={analytics.daily} />
        <TagPieChart data={analytics.tags} />
        <WeeklyTrendChart data={analytics.weekly} />
        <MonthlyTrendChart data={analytics.monthly} />
        <ProductiveDayChart data={analytics.byDay} bestLabel={analytics.bestDay?.label ?? null} />
        <ProductiveHourChart data={analytics.byHour} bestHour={analytics.bestHour?.hour ?? null} />
      </div>

      <CalendarHeatmap data={analytics.heatmap} />
    </div>
  );
}
