"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { useWindowStore } from "@/lib/store/useWindowStore";
import { APPS, DOCK_ORDER } from "@/lib/apps/registry";
import { AppGlyph } from "@/components/os/icons";
import type { AppId } from "@/types/os";

/** Full-screen Launchpad grid of all apps. */
export function Launchpad() {
  const { openApp, windows, closeWindow } = useWindowStore();

  // The launchpad's own window id (so we can close it after launching an app).
  const selfId = windows.find((w) => w.appId === "launchpad")?.id;

  const ids: AppId[] = [
    ...DOCK_ORDER.filter((id) => id !== "launchpad"),
    "resume",
  ];
  const [query, setQuery] = useState("");
  const apps = ids.map(id => APPS[id]).filter(app =>
    (app.title + " " + app.id).toLowerCase().includes(query.trim().toLowerCase())
  );

  function launch(id: AppId) {
    openApp(id);
    if (selfId) closeWindow(selfId);
  }

  return (
    <div className="os-scroll h-full overflow-y-auto p-6 @min-[650px]:p-10">
      <label className="mx-auto mb-7 flex max-w-xs items-center gap-2 rounded-full border border-glass-border bg-white/8 px-4 py-2">
        <Search size={16} />
        <input
          aria-label="Find an app"
          placeholder="Find an app"
          className="w-full bg-transparent text-sm"
          value={query}
          onChange={event => setQuery(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter" && apps.length) launch(apps[0].id);
            if (event.key === "Escape") setQuery("");
          }}
        />
      </label>
      {!apps.length && <p role="status" className="text-center text-sm text-os-muted">No matching apps</p>}
      <div className="mx-auto grid w-full max-w-3xl grid-cols-2 gap-3 @min-[440px]:grid-cols-3 @min-[660px]:grid-cols-5">
        {apps.map((app) => (
          <button
            key={app.id}
            onClick={() => launch(app.id)}
            className="group flex flex-col items-center gap-2 rounded-2xl px-2 py-4 hover:bg-white/10"
          >
            <span className="transition-transform group-hover:scale-110">
              <AppGlyph appId={app.id} size={72} />
            </span>
            <span className="text-[13px] font-medium text-os-fg">
              {app.title}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
