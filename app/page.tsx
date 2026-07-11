"use client";

import { useState } from "react";
import { Nav, type View } from "@/components/Nav";
import { FocusSessionPanel } from "@/components/session/FocusSessionPanel";
import { History } from "@/components/history/History";
import { Dashboard } from "@/components/dashboard/Dashboard";

export default function Home() {
  const [view, setView] = useState<View>("session");

  return (
    <div className="min-h-screen">
      <Nav view={view} onChange={setView} />
      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8">
        {view === "session" && (
          <div className="mx-auto max-w-md">
            <FocusSessionPanel />
          </div>
        )}
        {view === "history" && <History />}
        {view === "dashboard" && <Dashboard />}
      </main>
    </div>
  );
}
