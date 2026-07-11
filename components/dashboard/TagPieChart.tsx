"use client";

import { Card, CardHeader } from "../ui/Card";
import type { TagSlice } from "@/lib/analytics";
import { formatDuration } from "@/lib/utils";
import { tagColor } from "@/lib/constants";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

export function TagPieChart({ data }: { data: TagSlice[] }) {
  const total = data.reduce((sum, d) => sum + d.seconds, 0);

  if (total === 0) {
    return (
      <Card>
        <CardHeader title="Focus by tag" subtitle="All time" />
        <div className="flex h-56 items-center justify-center text-sm text-muted dark:text-muted-dark">
          No sessions yet
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title="Focus by tag" subtitle="All time" />
      <div className="flex items-center gap-4">
        <div className="h-48 w-48 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="seconds"
                nameKey="label"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                strokeWidth={0}
              >
                {data.map((d) => (
                  <Cell key={d.tag} fill={tagColor(d.tag)} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const p = payload[0];
                  return (
                    <div className="rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark px-3 py-2 text-xs shadow-md">
                      <p className="font-medium text-ink dark:text-ink-dark">{p.name}</p>
                      <p className="text-muted dark:text-muted-dark">
                        {formatDuration(Number(p.value))}
                      </p>
                    </div>
                  );
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          {data.map((d) => (
            <div key={d.tag} className="flex items-center justify-between gap-2 text-sm">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: tagColor(d.tag) }}
                />
                <span className="truncate text-ink dark:text-ink-dark">{d.label}</span>
              </div>
              <span className="shrink-0 tabular-nums text-muted dark:text-muted-dark">
                {Math.round((d.seconds / total) * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
