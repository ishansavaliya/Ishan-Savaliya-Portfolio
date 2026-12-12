"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSettingsStore } from "@/lib/store/useSettingsStore";
import styles from "./Os.module.css";
import { Search, Sliders, Monitor, Moon, Sun, Settings, Activity } from "lucide-react";
import { useWindowStore } from "@/lib/store/useWindowStore";
import { getApp } from "@/lib/apps/registry";
import { cn } from "@/lib/utils";

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

interface MenuItem {
  label: string;
  shortcut?: string;
  separator?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

export function TopBar({ onSpotlight }: { onSpotlight: () => void }) {
  const now = useClock();
  const { theme, toggleTheme, reducedMotion, setReducedMotion } = useSettingsStore();
  const windows = useWindowStore((s) => s.windows);
  const { openApp, closeWindow, minimizeWindow, toggleMaximize } =
    useWindowStore();

  const active = [...windows]
    .filter((w) => !w.minimized)
    .sort((a, b) => b.z - a.z)[0];
  const activeApp = active ? getApp(active.appId) : undefined;
  const activeTitle = activeApp?.title ?? "Finder";

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node))
        setOpenMenu(null);
    };
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", dismiss);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", dismiss);
    };
  }, []);

  const menus: Record<string, MenuItem[]> = {
    logo: [
      { label: "About This Portfolio", onClick: () => openApp("finder") },
      { label: "", separator: true },
      { label: "System Settings…", onClick: () => openApp("settings") },
      { label: "Launchpad", onClick: () => openApp("launchpad") },
      { label: "", separator: true },
      {
        label: "Contact Ishan",
        onClick: () => openApp("contact"),
      },
      { label: "", separator: true },
      {
        label: "Exit to Classic Portfolio",
        onClick: () => {
          window.location.assign("/");
        },
      },
    ],
    app: [
      { label: "Open Finder", onClick: () => openApp("finder") },
      { label: "", separator: true },
      {
        label: "Hide",
        disabled: !active,
        onClick: () => active && minimizeWindow(active.id),
      },
      {
        label: active?.maximized ? "Restore Window" : "Maximize Window",
        disabled: !active,
        onClick: () => active && toggleMaximize(active.id),
      },
      { label: "", separator: true },
      {
        label: `Close ${activeTitle}`,
        disabled: !active,
        onClick: () => active && closeWindow(active.id),
      },
    ],
    File: [
      { label: "Open Finder", onClick: () => openApp("finder") },
      { label: "Open Terminal", onClick: () => openApp("terminal") },
      { label: "", separator: true },
      {
        label: "Close Window",
        disabled: !active,
        onClick: () => active && closeWindow(active.id),
      },
    ],
    Apps: [
      { label: "All apps", onClick: () => openApp("launchpad") },
      { label: "Resume", onClick: () => openApp("resume") },
      { label: "Notes", onClick: () => openApp("notes") },
      { label: "Browser", onClick: () => openApp("browser") },
    ],
    View: [
      {
        label: active?.maximized ? "Restore Window" : "Maximize Window",
        disabled: !active,
        onClick: () => active && toggleMaximize(active.id),
      },
      { label: "", separator: true },
      { label: "Spotlight…", shortcut: "⌘Space", onClick: onSpotlight },
    ],
    Window: [
      {
        label: "Minimize",
        disabled: !active,
        onClick: () => active && minimizeWindow(active.id),
      },
      {
        label: "Zoom",
        disabled: !active,
        onClick: () => active && toggleMaximize(active.id),
      },
      ...windows.map(win => ({
        label: win.minimized ? `Restore ${win.title}` : win.title,
        onClick: () => openApp(win.appId),
      })),
    ],
    Help: [{ label: "Ask Ishan AI", onClick: () => openApp("ai-assistant") }],
  };

  const date = now
    ? now.toLocaleDateString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
      })
    : "";
  const time = now
    ? now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    : "";

  function renderMenu({
    id,
    label,
    bold,
    isLogo,
  }: {
    id: string;
    label?: string;
    bold?: boolean;
    isLogo?: boolean;
  }) {
    const open = openMenu === id;
    return (
      <div className="relative">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setOpenMenu(open ? null : id);
          }}
          aria-expanded={open}
          onMouseEnter={() => openMenu && openMenu !== "controls" && setOpenMenu(id)}
          className={cn(
            "flex h-8 items-center rounded px-2.5 text-[14px] leading-none transition-colors",
            open ? "bg-white/15" : "hover:bg-white/10",
            bold && "font-semibold"
          )}
        >
          {isLogo ? (
            <span className="flex h-[18px] w-[18px] items-center justify-center overflow-hidden rounded-full">
              <Image
                src="/brand/is-logo-mark.png"
                alt="Ishan OS"
                width={18}
                height={18}
                className="h-[18px] w-[18px] object-cover"
                priority
              />
            </span>
          ) : (
            label
          )}
        </button>
        {open && (
          <div className={styles.menu}>
            {menus[id]?.map((item, i) =>
              item.separator ? (
                <div key={i} className="my-1 h-px bg-glass-border" />
              ) : (
                <button
                  key={i}
                  disabled={item.disabled}
                  onClick={(e) => {
                    e.stopPropagation();
                    item.onClick?.();
                    setOpenMenu(null);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-6 rounded-lg px-3 py-1.5 text-left",
                    item.disabled
                      ? "text-os-muted/50"
                      : "hover:bg-accent hover:text-white"
                  )}
                >
                  <span>{item.label}</span>
                  {item.shortcut && (
                    <span className="text-os-muted">{item.shortcut}</span>
                  )}
                </button>
              )
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={barRef}
      className={styles.bar}
    >
      <div className="flex items-center gap-0.5">
        {renderMenu({ id: "logo", isLogo: true })}
        {renderMenu({ id: "app", label: activeTitle, bold: true })}
        {["File", "Apps", "View", "Window", "Help"].map(id => (
          <div key={id} className={id === "Help" ? "hidden lg:block" : undefined}>
            {renderMenu({ id, label: id })}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3.5 pr-1.5">
        <Link
          href="/"
          title="Back to the classic portfolio"
          className="flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[12px] font-medium leading-none transition hover:bg-white/20"
        >
          <Monitor size={13} />
          <span className="hidden sm:inline">Classic</span>
        </Link>
        <button
          aria-label="Spotlight search"
          onClick={() => { setOpenMenu(null); onSpotlight(); }}
          className="transition-opacity hover:opacity-70"
        >
          <Search size={14} />
        </button>
        <button
          aria-label="Control Center"
          aria-expanded={openMenu === "controls"}
          onClick={() => setOpenMenu(openMenu === "controls" ? null : "controls")}
        >
          <Sliders size={16} />
        </button>
        {openMenu === "controls" && (
          <div className={styles.controls}>
            <strong>Control Center</strong>
            <button aria-pressed={theme === "dark"} onClick={toggleTheme}>
              {theme === "dark" ? <Moon /> : <Sun />} Dark mode
            </button>
            <button aria-pressed={reducedMotion} onClick={() => setReducedMotion(!reducedMotion)}>
              <Activity /> Reduce motion
            </button>
            <button onClick={() => { openApp("settings"); setOpenMenu(null); }}>
              <Settings /> System Settings
            </button>
          </div>
        )}
        <span className="hidden tabular-nums lg:inline">{date}</span>
        <span className="tabular-nums">{time}</span>
      </div>
    </div>
  );
}
