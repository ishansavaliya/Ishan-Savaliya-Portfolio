"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import styles from "./Os.module.css";
import { Search } from "lucide-react";
import { APPS, DOCK_ORDER } from "@/lib/apps/registry";
import { useWindowStore } from "@/lib/store/useWindowStore";
import { AppGlyph } from "./icons";
import type { AppId } from "@/types/os";

interface Result {
  id: string;
  title: string;
  subtitle: string;
  appId: AppId;
  action: () => void;
}

export function Spotlight({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && <SearchPanel onClose={onClose} />}
    </AnimatePresence>
  );
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const selectedRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const openApp = useWindowStore((s) => s.openApp);

  const allResults = useMemo<Result[]>(() => {
    const appResults = DOCK_ORDER.concat(
      (["resume"] as AppId[]).filter((id) => !DOCK_ORDER.includes(id))
    ).map((id) => {
      const app = APPS[id];
      return {
        id: `app-${id}`,
        title: app.title,
        subtitle: "Application",
        appId: id,
        action: () => {
          openApp(id);
          onClose();
        },
      };
    });
    return appResults;
  }, [openApp, onClose]);

  const results = useMemo(() => {
    if (!query.trim()) return allResults;
    const q = query.trim().toLowerCase();
    return allResults.filter((r) => (r.title + " " + r.appId).toLowerCase().includes(q));
  }, [query, allResults]);

  useEffect(() => {
    const previous = document.activeElement;
    inputRef.current?.focus();
    return () => {
      if (previous instanceof HTMLElement && document.activeElement === document.body) {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: "nearest" });
  }, [selected, query]);

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Tab") {
      e.preventDefault();
      inputRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelected((s) => Math.max(0, Math.min(s + 1, results.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelected((s) => Math.max(s - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      results[selected]?.action();
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  }

  return (
    <motion.div
      className={styles.overlay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.12 }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.97, y: -8 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.97, y: -8 }}
        transition={{ duration: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
        className={styles.spotlight} role="dialog" aria-modal="true" aria-label="Spotlight"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <Search size={20} className="text-os-muted" />
          <input
            ref={inputRef}
            value={query}
            aria-label="Search apps"
            role="combobox"
            aria-controls="os-results"
            aria-expanded={results.length > 0}
            aria-activedescendant={results[selected]?.id}
            onChange={(e) => { setQuery(e.target.value); setSelected(0); }}
            onKeyDown={handleKey}
            placeholder="Search apps"
            className="selectable w-full bg-transparent text-lg outline-none placeholder:text-os-muted"
          />
        </div>
        {!results.length && <p className="p-5 text-sm text-os-muted">No apps found. Try Finder or Resume.</p>}
        <div id="os-results" role="listbox" aria-label="Apps" className="os-scroll max-h-[48vh] overflow-y-auto border-t border-glass-border p-2">
          {results.map((r, i) => (
            <button
              key={r.id}
              id={r.id}
              ref={i === selected ? selectedRef : undefined}
              role="option"
              tabIndex={-1}
              aria-selected={i === selected}
              onMouseEnter={() => setSelected(i)}
              onClick={r.action}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-2 text-left ${
                i === selected ? "bg-accent text-white" : ""
              }`}
            >
              <AppGlyph appId={r.appId} size={32} />
              <span className="flex flex-col">
                <span className="text-sm font-medium">{r.title}</span>
                <span
                  className={`text-xs ${
                    i === selected ? "text-white/80" : "text-os-muted"
                  }`}
                >
                  {r.subtitle}
                </span>
              </span>
            </button>
          ))}
        </div>
        <div className="border-t border-glass-border px-5 py-2 text-xs text-os-muted">↑ ↓ Select　 ↵ Open　 Esc Close</div>
      </motion.div>
    </motion.div>
  );
}
