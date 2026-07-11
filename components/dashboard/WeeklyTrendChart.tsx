"use client";

import { Card, CardHeader } from "../ui/Card";
import type { TrendPoint } from "@/lib/analytics";
import { formatDuration } from "@/lib/utils";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";

export function WeeklyTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <Card>
      <CardHeader title="Weekly focus trend" subtitle="Last 10 weeks" />
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="currentColor" className="text-border dark:text-border-dark" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "currentColor" }}
              className="text-muted dark:text-muted-dark"
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "currentColor" }}
              className="text-muted dark:text-muted-dark"
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${Math.round(v / 3600)}h`}
              width={36}
            />
            <Tooltip
              cursor={{ fill: "rgba(46,159,91,0.08)" }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                return (
                  <div className="rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark px-3 py-2 text-xs shadow-md">
                    <p className="font-medium text-ink dark:text-ink-dark">Week of {label}</p>
                    <p className="text-muted dark:text-muted-dark">
                      {formatDuration(Number(payload[0].value))}
                    </p>
                  </div>
                );
              }}
            />
            <Bar dataKey="seconds" fill="#54BE7C" radius={[6, 6, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
