"use client";

import { ThemeToggle } from "./ThemeToggle";
import { Tabs, type TabItem } from "./ui/Tabs";
import { LayoutGrid, ListChecks, Timer } from "lucide-react";

export type View = "session" | "history" | "dashboard";

const items: TabItem[] = [
  { value: "session", label: "Focus", icon: <Timer className="h-3.5 w-3.5" /> },
  { value: "history", label: "History", icon: <ListChecks className="h-3.5 w-3.5" /> },
  { value: "dashboard", label: "Dashboard", icon: <LayoutGrid className="h-3.5 w-3.5" /> },
];

export function Nav({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border dark:border-border-dark bg-canvas/80 dark:bg-canvas-dark/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 py-3.5">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-lg bg-brand-600" />
          <span className="text-sm font-semibold tracking-tight text-ink dark:text-ink-dark">
            Focus
          </span>
        </div>
        <Tabs items={items} value={view} onChange={(v) => onChange(v as View)} />
        <ThemeToggle />
      </div>
    </header>
  );
}
