"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Moon, Sun, ArrowUpRight, Menu, X } from "lucide-react";
import styles from "./Portfolio.module.css";

export function Navbar({
  subpage = false,
  theme: activeTheme,
  onToggle: handleToggle,
}: {
  subpage?: boolean;
  theme?: "dark" | "light";
  onToggle?: () => void;
}) {
  const context = useTheme();
  const theme = activeTheme ?? context.theme;
  const onToggle = handleToggle ?? context.toggle;
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const root = subpage ? "/" : "";
  const links = [
    ["Projects", root + "#projects"],
    ["Freelance", root + "#freelance"],
    ["Experience", root + "#experience"],
    ["About", root + "#about"],
    ["Blog", subpage ? "/blog" : "#blog"],
    ["Contact", root + "#contact"],
  ];
  return (
    <header
      className={styles.header}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <nav aria-label="Main" className={styles.nav}>
        <a href={subpage ? "/" : "#top"} onClick={() => setOpen(false)} className="flex items-center gap-2.5 font-display text-base font-semibold">
          <Image src="/brand/is-logo-mark.png" width={40} height={40} alt="" className={styles.mark} />
          Ishan Savaliya
        </a>
        <div className="hidden items-center gap-5 text-sm text-os-muted lg:flex">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="relative transition-colors hover:text-os-fg">
              {label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onToggle}
            aria-label="Toggle theme"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-glass-border text-os-fg/80 transition hover:text-os-fg"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <Link href="/os" prefetch={false} className={styles.osLink}>
            Ishan OS <ArrowUpRight size={15} />
          </Link>
          {/* hamburger — mobile / tablet only */}
          <button
            ref={trigger}
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls={open ? "mobile-links" : undefined}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-glass-border text-os-fg/80 transition hover:text-os-fg lg:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* mobile dropdown */}
      {open && (
        <div id="mobile-links" className="max-h-[75dvh] overflow-auto border-t border-glass-border px-6 pb-4 pt-2 lg:hidden">
          <div className="flex flex-col">
            {links.map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="border-b border-glass-border/60 py-3 text-sm text-os-fg/85 transition hover:text-os-fg"
              >
                {label}
              </a>
            ))}
            <Link
              href="/os" prefetch={false}
              onClick={() => setOpen(false)}
              className="mt-4 flex items-center justify-center sm:hidden gap-1.5 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-white"
            >
              Ishan OS <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
