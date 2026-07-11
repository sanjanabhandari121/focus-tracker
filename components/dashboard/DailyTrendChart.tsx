"use client";

import { CardHeader, Card } from "../ui/Card";
import type { TrendPoint } from "@/lib/analytics";
import { formatDuration } from "@/lib/utils";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

export function DailyTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <Card>
      <CardHeader title="Daily focus trend" subtitle="Last 14 days" />
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="currentColor" className="text-border dark:text-border-dark" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "currentColor" }}
              className="text-muted dark:text-muted-dark"
              axisLine={false}
              tickLine={false}
              interval={1}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "currentColor" }}
              className="text-muted dark:text-muted-dark"
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${Math.round(v / 60)}m`}
              width={40}
            />
            <Tooltip
              cursor={{ stroke: "#2E9F5B", strokeWidth: 1, strokeDasharray: "4 4" }}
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
            <Line
              type="monotone"
              dataKey="seconds"
              stroke="#2E9F5B"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
