"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import styles from "./Admin.module.css";
import Link from "next/link";
import {
  LayoutDashboard,
  Inbox,
  FileText,
  FolderGit2,
  Quote,
  Megaphone,
  MessageCircle,
  Menu,
  X,
} from "lucide-react";

const NAV = [
  { href: "/is-control-portal", label: "Dashboard", icon: LayoutDashboard },
  { href: "/is-control-portal/messages", label: "Messages", icon: Inbox },
  { href: "/is-control-portal/blogs", label: "Blog posts", icon: FileText },
  { href: "/is-control-portal/comments", label: "Comments", icon: MessageCircle },
  { href: "/is-control-portal/projects", label: "Projects", icon: FolderGit2 },
  { href: "/is-control-portal/testimonials", label: "Testimonials", icon: Quote },
  { href: "/is-control-portal/announcements", label: "Announcements", icon: Megaphone },
];

export function AdminNav() {
  const path = usePathname();
  const [expanded, setExpanded] = useState(false);
  const navigation = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = navigation.current?.closest("[data-studio]");
    if (container && !window.location.hash) container.scrollTop = 0;
  }, [path]);
  return (
    <div ref={navigation} className={styles.navigation} onKeyDown={(event) => {
      if (event.key === "Escape") {
        setExpanded(false);
        event.currentTarget.querySelector("button")?.focus();
      }
    }}>
      <button type="button" className={styles.menu} aria-expanded={expanded}
        aria-controls="admin-links" onClick={() => setExpanded(!expanded)}>
        {expanded ? <X size={18} /> : <Menu size={18} />} Menu
      </button>
      <nav id="admin-links" aria-label="Administration" data-open={expanded}>
        {NAV.map(({ href, label, icon: Icon }) => {
          const current = path === href || (href !== NAV[0].href && path.startsWith(href + "/"));
          return (
            <Link key={href} href={href} aria-current={current ? "page" : undefined}
              prefetch={false} onClick={() => setExpanded(false)}>
              <Icon size={18} aria-hidden="true" /> {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
