"use client";

import { useMemo, useState } from "react";
import { Card, CardHeader } from "../ui/Card";
import type { HeatmapDay } from "@/lib/analytics";
import { formatDuration } from "@/lib/utils";

const LEVEL_COLORS_LIGHT = ["#EDF2EE", "#B7E8C7", "#87D6A3", "#54BE7C", "#1F7F47"];
const LEVEL_COLORS_DARK = ["#1B231D", "#194F30", "#1B653A", "#2E9F5B", "#54BE7C"];

function levelFor(seconds: number): number {
  const minutes = seconds / 60;
  if (minutes <= 0) return 0;
  if (minutes < 30) return 1;
  if (minutes < 60) return 2;
  if (minutes < 120) return 3;
  return 4;
}

export function CalendarHeatmap({ data }: { data: HeatmapDay[] }) {
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);

  const columns = useMemo(() => {
    if (data.length === 0) return [];
    const firstDow = new Date(data[0].date).getDay();
    const padded: (HeatmapDay | null)[] = [
      ...Array(firstDow).fill(null),
      ...data,
    ];
    const cols: (HeatmapDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      cols.push(padded.slice(i, i + 7));
    }
    return cols;
  }, [data]);

  const monthLabels = useMemo(() => {
    const labels: { colIndex: number; label: string }[] = [];
    let lastMonth = -1;
    columns.forEach((col, i) => {
      const firstReal = col.find((c) => c !== null);
      if (!firstReal) return;
      const month = new Date(firstReal.date).getMonth();
      if (month !== lastMonth) {
        labels.push({
          colIndex: i,
          label: new Date(firstReal.date).toLocaleDateString(undefined, { month: "short" }),
        });
        lastMonth = month;
      }
    });
    return labels;
  }, [columns]);

  return (
    <Card>
      <CardHeader title="Focus activity" subtitle="Last 12 months" />
      <div className="overflow-x-auto no-scrollbar">
        <div className="inline-block min-w-full">
          <div className="mb-1 flex gap-[3px] pl-6">
            {columns.map((_, i) => {
              const found = monthLabels.find((m) => m.colIndex === i);
              return (
                <div key={i} className="w-[11px] shrink-0 text-[10px] text-muted dark:text-muted-dark">
                  {found ? found.label : ""}
                </div>
              );
            })}
          </div>
          <div className="flex gap-[3px]">
            <div className="mr-1 flex flex-col justify-between py-[1px] text-[9px] text-muted dark:text-muted-dark">
              <span>Sun</span>
              <span>Wed</span>
              <span>Sat</span>
            </div>
            {columns.map((col, i) => (
              <div key={i} className="flex flex-col gap-[3px]">
                {col.map((day, j) =>
                  day ? (
                    <div
                      key={j}
                      onMouseEnter={() => setHovered(day)}
                      onMouseLeave={() => setHovered(null)}
                      className="h-[11px] w-[11px] rounded-[2px] transition-transform duration-100 hover:scale-125"
                      style={{
                        backgroundColor: `var(--heatmap-${levelFor(day.seconds)})`,
                      }}
                    />
                  ) : (
                    <div key={j} className="h-[11px] w-[11px]" />
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        :global(:root) {
          --heatmap-0: ${LEVEL_COLORS_LIGHT[0]};
          --heatmap-1: ${LEVEL_COLORS_LIGHT[1]};
          --heatmap-2: ${LEVEL_COLORS_LIGHT[2]};
          --heatmap-3: ${LEVEL_COLORS_LIGHT[3]};
          --heatmap-4: ${LEVEL_COLORS_LIGHT[4]};
        }
        :global(.dark) {
          --heatmap-0: ${LEVEL_COLORS_DARK[0]};
          --heatmap-1: ${LEVEL_COLORS_DARK[1]};
          --heatmap-2: ${LEVEL_COLORS_DARK[2]};
          --heatmap-3: ${LEVEL_COLORS_DARK[3]};
          --heatmap-4: ${LEVEL_COLORS_DARK[4]};
        }
      `}</style>

      <div className="mt-3 flex items-center justify-between">
        <div className="h-5 text-xs text-muted dark:text-muted-dark">
          {hovered && (
            <span>
              {new Date(hovered.date).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}{" "}
              — {hovered.seconds > 0 ? formatDuration(hovered.seconds) : "no focus time"}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 text-xs text-muted dark:text-muted-dark">
          <span>Less</span>
          {LEVEL_COLORS_LIGHT.map((_, i) => (
            <div
              key={i}
              className="h-[11px] w-[11px] rounded-[2px]"
              style={{ backgroundColor: `var(--heatmap-${i})` }}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </Card>
  );
}
