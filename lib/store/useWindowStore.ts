"use client";

import { create } from "zustand";
import type { AppId, WindowInstance } from "@/types/os";
import { getApp } from "@/lib/apps/registry";

const TOP_BAR_HEIGHT = 36;
const DOCK_RESERVE = 96;

let idCounter = 0;
function nextId() {
  idCounter += 1;
  return `win-${idCounter}`;
}

interface WindowState {
  windows: WindowInstance[];
  fitWindows: () => void;
  topZ: number;
  /** Open an app: focuses an existing window, or creates a new one. */
  openApp: (appId: AppId) => void;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  toggleMaximize: (id: string) => void;
  restoreWindow: (id: string) => void;
  moveWindow: (id: string, x: number, y: number) => void;
  resizeWindow: (
    id: string,
    geom: { x: number; y: number; width: number; height: number }
  ) => void;
}

type Geometry = Pick<WindowInstance, "x" | "y" | "width" | "height">;

function workspace(): Geometry {
  const width = typeof window === "undefined" ? 1440 : window.innerWidth;
  const height = typeof window === "undefined" ? 900 : window.innerHeight;
  return { x: 0, y: TOP_BAR_HEIGHT, width, height: Math.max(1, height - TOP_BAR_HEIGHT - DOCK_RESERVE) };
}

function fit(rect: Geometry): Geometry {
  const area = workspace();
  const width = Math.min(rect.width, area.width);
  const height = Math.min(rect.height, area.height);
  return {
    width, height,
    x: Math.max(0, Math.min(rect.x, area.width - width)),
    y: Math.max(area.y, Math.min(rect.y, area.y + area.height - height)),
  };
}

export const useWindowStore = create<WindowState>((set, get) => ({
  windows: [],
  topZ: 1,

  fitWindows: () => set(({ windows }) => ({
    windows: windows.map(w => ({ ...w, ...(w.maximized ? workspace() : fit(w)) })),
  })),

  openApp: (appId) => {
    const { windows, topZ } = get();
    const existing = windows.find((w) => w.appId === appId);
    if (existing) {
      // Un-minimize and bring to front.
      const z = topZ + 1;
      set({
        topZ: z,
        windows: windows.map((w) =>
          w.id === existing.id ? { ...w, minimized: false, z } : w
        ),
      });
      return;
    }

    const def = getApp(appId);
    if (!def) return;

    const area = workspace();
    const offset = (windows.length % 5) * 24;
    const { x, y, width, height } = fit({
      ...def.defaultSize,
      x: (area.width - def.defaultSize.width) / 2 + offset,
      y: area.y + (area.height - def.defaultSize.height) / 2 + offset,
    });
    const z = topZ + 1;

    set({
      topZ: z,
      windows: [
        ...windows,
        {
          id: nextId(),
          appId,
          title: def.title,
          x,
          y,
          width,
          height,
          z,
          minimized: false,
          maximized: false,
        },
      ],
    });
  },

  closeWindow: (id) =>
    set((s) => ({ windows: s.windows.filter((w) => w.id !== id) })),

  focusWindow: (id) =>
    set((s) => {
      if (s.windows.some(w => w.id === id && w.z === s.topZ)) return s;
      const z = s.topZ + 1;
      return {
        topZ: z,
        windows: s.windows.map((w) => (w.id === id ? { ...w, z } : w)),
      };
    }),

  minimizeWindow: (id) =>
    set((s) => ({
      windows: s.windows.map((w) =>
        w.id === id ? { ...w, minimized: true } : w
      ),
    })),

  restoreWindow: (id) =>
    set((s) => {
      const z = s.topZ + 1;
      return {
        topZ: z,
        windows: s.windows.map((w) =>
          w.id === id ? { ...w, minimized: false, z } : w
        ),
      };
    }),

  toggleMaximize: (id) =>
    set((s) => {
      return {
        windows: s.windows.map((w) => {
          if (w.id !== id) return w;
          if (w.maximized && w.prevGeometry) {
            return { ...w, maximized: false, ...fit(w.prevGeometry) };
          }
          return {
            ...w,
            maximized: true,
            prevGeometry: {
              x: w.x,
              y: w.y,
              width: w.width,
              height: w.height,
            },
            ...workspace(),
          };
        }),
      };
    }),

  moveWindow: (id, x, y) =>
    set((s) => ({
      windows: s.windows.map((w) => (w.id === id ? { ...w, ...fit({ ...w, x, y }) } : w)),
    })),

  resizeWindow: (id, geom) =>
    set((s) => ({
      windows: s.windows.map((w) => (w.id === id ? { ...w, ...fit(geom) } : w)),
    })),
}));

export { TOP_BAR_HEIGHT, DOCK_RESERVE };
