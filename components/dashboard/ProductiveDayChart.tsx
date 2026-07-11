"use client";

import { Card, CardHeader } from "../ui/Card";
import type { WeekdayPoint } from "@/lib/analytics";
import { formatDuration } from "@/lib/utils";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Cell } from "recharts";

export function ProductiveDayChart({
  data,
  bestLabel,
}: {
  data: WeekdayPoint[];
  bestLabel: string | null;
}) {
  return (
    <Card>
      <CardHeader
        title="Most productive day"
        subtitle={bestLabel ? `${bestLabel} is your strongest day` : "Not enough data yet"}
      />
      <div className="h-48 w-full">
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
                    <p className="font-medium text-ink dark:text-ink-dark">{label}</p>
                    <p className="text-muted dark:text-muted-dark">
                      {formatDuration(Number(payload[0].value))}
                    </p>
                  </div>
                );
              }}
            />
            <Bar dataKey="seconds" radius={[6, 6, 0, 0]} maxBarSize={28}>
              {data.map((d) => (
                <Cell
                  key={d.label}
                  fill={d.label === bestLabel ? "#2E9F5B" : "#DBF4E3"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
