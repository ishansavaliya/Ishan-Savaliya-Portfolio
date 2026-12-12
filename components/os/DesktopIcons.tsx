"use client";

import Image from "next/image";
import { ArrowUpRight, Search } from "lucide-react";
import { getContent } from "@/lib/content";
import styles from "./Os.module.css";
import { AppGlyph } from "./icons";
import type { AppId } from "@/types/os";

const ICONS: { appId: AppId; label: string }[] = [
  { appId: "finder", label: "About Ishan" },
  { appId: "vscode", label: "VS Code" },
  { appId: "contact", label: "Contact Me" },
  { appId: "browser", label: "Browser" },
  { appId: "ai-assistant", label: "Ask Ishan AI" },
];

export function DesktopIcons({ onOpen, onSpotlight }: {
  onOpen: (id: AppId) => void;
  onSpotlight: () => void;
}) {
  const { profile } = getContent();
  return (
    <>
      <aside className={styles.widget} aria-label="Portfolio shortcuts">
        <button onClick={() => onOpen("finder")}>
          <Image src={profile.avatarUrl} alt="" width={48} height={48} />
          <span><strong>{profile.name}</strong>{profile.title}</span>
          <ArrowUpRight size={16} />
        </button>
        <div>
          <button onClick={() => onOpen("resume")}><AppGlyph appId="resume" size={28} /> Resume</button>
          <button onClick={onSpotlight}><Search size={16} /> Search</button>
        </div>
      </aside>
      <nav className={styles.shortcuts} aria-label="Desktop apps">
        {ICONS.map(({ appId, label }) => (
          <button
            key={label}
            onClick={() => onOpen(appId)}
          >
            <AppGlyph appId={appId} size={52} />
            <span className="text-[11px] font-medium text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
              {label}
            </span>
          </button>
        ))}
      </nav>
    </>
  );
}
