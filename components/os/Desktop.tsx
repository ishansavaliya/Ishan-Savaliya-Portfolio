"use client";

import { useEffect, useState } from "react";
import styles from "./Os.module.css";
import { APPS } from "@/lib/apps/registry";
import { AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import { useWindowStore } from "@/lib/store/useWindowStore";
import {
  resolveWallpaper,
  useSettingsStore,
} from "@/lib/store/useSettingsStore";
import { TopBar } from "./TopBar";
import { Dock } from "./Dock";
import { Window } from "./Window";
import { BootScreen } from "./BootScreen";
import { LoginScreen } from "./LoginScreen";
import { Spotlight } from "./Spotlight";
import { DesktopIcons } from "./DesktopIcons";

type Stage = "boot" | "login" | "desktop";

export function Desktop() {
  const [stage, setStage] = useState<Stage>(() => {
    if (typeof window === "undefined") return "boot";
    if (new URLSearchParams(window.location.search).has("skip")) return "desktop";
    try {
      return sessionStorage.getItem("ishan-os-logged-in") === "1" ? "desktop" : "boot";
    } catch {
      return "boot";
    }
  });
  const systemReduced = useReducedMotion();
  const reduced = useSettingsStore(s => s.reducedMotion) || !!systemReduced;
  const [spotlight, setSpotlight] = useState(false);
  const windows = useWindowStore((s) => s.windows);
  const openApp = useWindowStore((s) => s.openApp);

  const theme = useSettingsStore((s) => s.theme);
  const wallpaperId = useSettingsStore((s) => s.wallpaperId);
  const customWallpaper = useSettingsStore((s) => s.customWallpaper);
  const background = resolveWallpaper(wallpaperId, customWallpaper);

  // Apply theme to <html> for CSS variables.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (stage !== "desktop") return;
    const fit = useWindowStore.getState().fitWindows;
    fit();
    const auto = new URLSearchParams(window.location.search).get("open");
    const app = Object.values(APPS).find(item => item.id === auto);
    if (app) openApp(app.id);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [stage, openApp]);

  // ⌘+Space / Ctrl+Space → Spotlight.
  useEffect(() => {
    if (stage !== "desktop") return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.code === "Space") {
        e.preventDefault();
        setSpotlight((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage]);

  function handleLogin() {
    try {
      sessionStorage.setItem("ishan-os-logged-in", "1");
    } catch {
      // The desktop also works when session storage is disabled.
    }
    setStage("desktop");
  }

  return (
    <MotionConfig reducedMotion={reduced ? "always" : "user"}>
      <div
        className={styles.desktop}
        data-reduced={reduced}
        style={{ background: customWallpaper ? `${background} center / cover` : background }}
      >
        {stage === "boot" && <BootScreen reduced={reduced} onDone={() => setStage("login")} />}

        <AnimatePresence>
          {stage === "login" && <LoginScreen onLogin={handleLogin} />}
        </AnimatePresence>

        {stage === "desktop" && (
          <>
            <div inert={spotlight}>
              <TopBar onSpotlight={() => setSpotlight(true)} />

              <DesktopIcons onOpen={openApp} onSpotlight={() => setSpotlight(true)} />

              {/* Window layer */}
              <div className="pointer-events-none absolute inset-0 z-10">
                {windows.map((win) => (
                  <Window key={win.id} win={win} reducedMotion={reduced} />
                ))}
              </div>

              <Dock reduced={reduced} />
            </div>
            <Spotlight open={spotlight} onClose={() => setSpotlight(false)} />
          </>
        )}
      </div>
    </MotionConfig>
  );
}
