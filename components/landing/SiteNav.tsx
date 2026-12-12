"use client";

import { useTheme } from "@/components/theme/ThemeProvider";
import { Navbar } from "./Navbar";

export function SiteNav() {
  const { theme, toggle } = useTheme();
  return <Navbar theme={theme} onToggle={toggle} subpage />;
}
