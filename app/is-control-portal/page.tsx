import Link from "next/link";
import { Inbox, FolderGit2, Quote, FileText, ArrowUpRight } from "lucide-react";
import { createServerSupabase } from "@/lib/supabase/server";

import { PostActions } from "./blogs/PostActions";
import styles from "./Admin.module.css";

export default async function AdminDashboard() {
  const supabase = await createServerSupabase();

  async function count(table: string, filter?: string) {
    if (!supabase) return 0;
    let q = supabase.from(table).select("*", { count: "exact", head: true });
    if (filter) q = q.eq(filter, false);
    const { count, error } = await q;
    return error ? "—" : count ?? 0;
  }

  const [messages, drafts, projects, testimonials, recent, inbox] = await Promise.all([
    count("messages", "read"),
    count("blogs", "published"),
    count("projects"),
    count("testimonials", "approved"),
    supabase?.from("blogs").select("id,title,updated_at").eq("published", false)
      .order("updated_at", { ascending: false }).limit(5),
    supabase?.from("messages").select("id,name,subject,created_at").eq("read", false)
      .order("created_at", { ascending: false }).limit(5),
  ]);

  const root = "/is-control-portal";
  const totals = [
    { label: "Drafts", value: drafts, href: "blogs?status=drafts", icon: FileText },
    { label: "Unread messages", value: messages, href: "messages", icon: Inbox },
    { label: "Hidden testimonials", value: testimonials, href: "testimonials", icon: Quote },
    { label: "Projects in database", value: projects, href: "projects", icon: FolderGit2 },
  ];

  return (
    <div>
      <header className={styles.heading}>
        <div><h1>Overview</h1><p>Manage your writing and reader inbox.</p></div>
        <PostActions />
      </header>
      <div className={styles.totals}>
        {totals.map(({ label, value, href, icon: Icon }) => (
          <Link key={href} href={root + "/" + href}>
            <Icon size={19} /><strong>{value}</strong>{label}
          </Link>
        ))}
      </div>
      <div className={styles.queues}>
        <section>
          <header><h2>Drafts to review</h2><Link href={root + "/blogs?status=drafts"}>All drafts</Link></header>
          {recent?.error ? <p>Could not load drafts. Try refreshing.</p> : recent?.data?.length ? recent.data.map((post) => (
            <Link key={post.id} href={root + "/blogs/" + post.id}>
              <span>{post.title}<small>Review and edit</small></span><ArrowUpRight size={18} />
            </Link>
          )) : <p>You have no unpublished drafts.</p>}
        </section>
        <section>
          <header><h2>Unread messages</h2><Link href={root + "/messages"}>Inbox</Link></header>
          {inbox?.error ? <p>Could not load messages. Try refreshing.</p> : inbox?.data?.length ? inbox.data.map((message) => (
            <Link key={message.id} href={root + "/messages#message-" + message.id}>
              <span>{message.subject || "No subject"}<small>{message.name}</small></span><ArrowUpRight size={18} />
            </Link>
          )) : <p>You’re all caught up.</p>}
        </section>
      </div>
    </div>
  );
}
