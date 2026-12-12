import { Suspense, type ReactNode } from "react";
import Image from "next/image";
import Loading from "./loading";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { AdminNav } from "./AdminNav";
import styles from "./Admin.module.css";
import { createServerSupabase } from "@/lib/supabase/server";
import { signOut } from "./actions";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export const metadata = {
  title: "Portfolio studio",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <div data-studio className={styles.studio}>
        <Suspense fallback={<div className={styles.main}><Loading /></div>}>
          <StudioShell>{children}</StudioShell>
        </Suspense>
      </div>
    </ThemeProvider>
  );
}

async function StudioShell({
  children,
}: {
  children: ReactNode;
}) {
  // Render the admin chrome only for authenticated sessions. The login page
  // (reachable unauthenticated via middleware) renders its own full screen.
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = (await supabase?.auth.getUser()) ?? { data: { user: null } };

  if (!user) return children;
  return (
    <div className={styles.frame}>
      <aside className={styles.sidebar}>
        <Link href="/is-control-portal" className={styles.identity} aria-label="Portfolio studio">
          <Image src="/brand/is-logo-mark.png" width={36} height={36} alt="" /> Portfolio studio
        </Link>
        <AdminNav />
        <div className={styles.utilities}>
          <Link href="/" aria-label="View website" target="_blank" rel="noopener" prefetch={false}>
            <ExternalLink size={16} aria-hidden="true" /> <span>View website</span>
          </Link>
          <ThemeToggle />
          <form action={signOut}>
            <button type="submit" aria-label="Sign out">
              <LogOut size={16} /> <span>Sign out</span>
            </button>
          </form>
        </div>
      </aside>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
