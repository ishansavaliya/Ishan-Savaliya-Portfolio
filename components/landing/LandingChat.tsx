"use client";

import { useState } from "react";
import { Sparkles, X } from "lucide-react";
import dynamic from "next/dynamic";

const AIAssistant = dynamic(
  () => import("@/components/apps/ai/AIAssistant").then((m) => m.AIAssistant),
  { ssr: false, loading: () => <p className="p-5 text-sm" role="status">Opening chat…</p> }
);

/**
 * Floating "Ishan AI" chat widget for the static landing page. Reuses the same
 * AIAssistant component (and /api/chat backend) as the OS app — opens in a
 * bottom-right panel instead of a window.
 */
export function LandingChat() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* panel */}
      {open && (
        <div className="fixed bottom-24 right-5 z-[120] flex h-[min(560px,75vh)] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-glass-border bg-[var(--glass-bg-strong)] shadow-2xl backdrop-blur-xl">
          <AIAssistant />
        </div>
      )}

      {/* launcher */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close Ishan AI" : "Ask Ishan AI"}
        className="fixed bottom-5 right-5 z-[120] flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-white shadow-lg ring-2 ring-[var(--os-bg)]"
      >
        {open ? <X size={22} /> : <Sparkles size={22} />}
      </button>
    </>
  );
}
