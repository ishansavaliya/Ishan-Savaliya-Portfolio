"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { getContent } from "@/lib/content";
import { cn } from "@/lib/utils";

const c = getContent();

interface Note {
  id: string;
  title: string;
  body: string;
  updatedAt: number;
  readonly?: boolean;
}

const STORAGE_KEY = "ishan-os-notes";

/** Ishan's pinned notes (read-only defaults shown to every visitor). */
const PINNED: Note[] = [
  {
    id: "pin-now",
    title: "What I'm building now",
    readonly: true,
    updatedAt: 0,
    body: [c.profile.summary, ...(c.experience.find((e) => e.current)?.highlights ?? [])].join("\n\n"),
  },
  {
    id: "pin-stack",
    title: "My go-to stack",
    readonly: true,
    updatedAt: 0,
    body: `Frontend: ${c.skills.find((s) => s.id === "frontend")?.skills.map((k) => k.name).join(", ")}\n\nBackend: ${c.skills.find((s) => s.id === "backend")?.skills.map((k) => k.name).join(", ")}\n\nDatabases: ${c.skills.find((s) => s.id === "databases")?.skills.map((k) => k.name).join(", ")}`,
  },
];

export function Notes() {
  const [userNotes, setUserNotes] = useState<Note[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [activeId, setActiveId] = useState<string>(PINNED[0].id);
  const previousNotes = useRef(userNotes);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Opening the pinned profile must never overwrite a visitor's saved notes.
  useEffect(() => {
    if (previousNotes.current === userNotes) return;
    previousNotes.current = userNotes;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userNotes));
      } catch {
        // Keep edits in memory if the browser blocks storage.
      }
    }, 300);
  }, [userNotes]);

  const all = [...PINNED, ...userNotes];
  const active = all.find((n) => n.id === activeId) ?? PINNED[0];

  function addNote() {
    const id = `note-${Date.now()}`;
    setUserNotes((n) => [
      { id, title: "New note", body: "", updatedAt: Date.now() },
      ...n,
    ]);
    setActiveId(id);
  }

  function updateActive(patch: Partial<Note>) {
    if (active.readonly) return;
    setUserNotes((notes) =>
      notes.map((n) =>
        n.id === active.id ? { ...n, ...patch, updatedAt: Date.now() } : n
      )
    );
  }

  function deleteNote(id: string) {
    setUserNotes((notes) => notes.filter((n) => n.id !== id));
    if (activeId === id) setActiveId(PINNED[0].id);
  }

  return (
    <div className="flex h-full">
      <aside className="flex w-52 shrink-0 flex-col border-r border-glass-border">
        <div className="flex items-center justify-between px-4 py-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-os-muted">
            Notes
          </span>
          <button
            onClick={addNote}
            className="rounded p-1 text-accent-yellow hover:bg-white/10"
            title="New note"
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="os-scroll flex-1 overflow-y-auto px-2">
          {all.map((n) => (
            <div
              key={n.id}
              className={cn(
                "group mb-1 flex w-full items-center justify-between rounded-xl",
                activeId === n.id ? "bg-[color:var(--accent-pink)]/15" : "hover:bg-white/5"
              )}
            >
              <button
                className="min-w-0 flex-1 px-3 py-3 text-left"
                onClick={() => setActiveId(n.id)}
                aria-pressed={activeId === n.id}
              >
                <div className="truncate text-sm font-medium">
                  {n.title || "Untitled"}
                </div>
                <div className="truncate text-xs text-os-muted">
                  {n.readonly ? "Pinned · Ishan" : n.body.slice(0, 32) || "No text"}
                </div>
              </button>
              {!n.readonly && (
                <button
                  aria-label={`Delete ${n.title || "untitled note"}`}
                  onClick={() => deleteNote(n.id)}
                  className="mr-1 shrink-0 rounded p-1 text-os-muted opacity-60 hover:opacity-100"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </aside>

      <div className="os-scroll selectable flex min-w-0 flex-1 flex-col overflow-y-auto p-5 @min-[680px]:p-8">
        {active.readonly ? (
          <>
            <h1 className="text-2xl font-semibold">{active.title}</h1>
            <div className="mt-1 text-sm text-os-muted">Pinned by Ishan</div>
            <p className="mt-5 whitespace-pre-wrap leading-relaxed text-os-fg/85">
              {active.body}
            </p>
          </>
        ) : (
          <>
            <input
              value={active.title}
              onChange={(e) => updateActive({ title: e.target.value })}
              aria-label="Note title"
              placeholder="Title"
              className="bg-transparent text-2xl font-semibold outline-none placeholder:text-os-muted"
            />
            <div className="mt-1 text-xs text-os-muted">
              Saved locally on your device
            </div>
            <textarea
              value={active.body}
              onChange={(e) => updateActive({ body: e.target.value })}
              aria-label="Note contents"
              placeholder="Start typing…"
              className="mt-4 min-h-28 flex-1 resize-none bg-transparent leading-relaxed text-os-fg/85 outline-none placeholder:text-os-muted"
            />
          </>
        )}
      </div>
    </div>
  );
}
