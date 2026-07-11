import type { CoreStats } from "@/lib/analytics";
import { formatDuration } from "@/lib/utils";
import { Card } from "../ui/Card";
import { Flame, Trophy, Clock, Calendar, CalendarDays, CalendarRange, ListChecks, Gauge } from "lucide-react";

export function StatsCards({ stats }: { stats: CoreStats }) {
  const items = [
    { label: "Today", value: formatDuration(stats.todaySeconds), icon: Clock },
    { label: "This week", value: formatDuration(stats.weekSeconds), icon: CalendarDays },
    { label: "This month", value: formatDuration(stats.monthSeconds), icon: CalendarRange },
    { label: "Lifetime", value: formatDuration(stats.lifetimeSeconds), icon: Calendar },
    { label: "Current streak", value: `${stats.currentStreak}d`, icon: Flame },
    { label: "Longest streak", value: `${stats.longestStreak}d`, icon: Trophy },
    { label: "Avg. session", value: formatDuration(stats.averageSessionSeconds), icon: Gauge },
    { label: "Total sessions", value: `${stats.totalSessions}`, icon: ListChecks },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map(({ label, value, icon: Icon }) => (
        <Card key={label} className="p-4">
          <div className="flex items-center gap-2 text-muted dark:text-muted-dark">
            <Icon className="h-3.5 w-3.5" />
            <span className="text-xs font-medium">{label}</span>
          </div>
          <p className="mt-2 text-xl font-semibold tabular-nums text-ink dark:text-ink-dark">
            {value}
          </p>
        </Card>
      ))}
    </div>
  );
}
