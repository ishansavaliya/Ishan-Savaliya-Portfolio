import { PostActions } from "./PostActions";
import { createServerSupabase } from "@/lib/supabase/server";
import { PostList, type Blog } from "./PostList";
import styles from "../Admin.module.css";

export default async function BlogsAdmin({ searchParams }: {
  searchParams: Promise<{ status?: string }>;
}) {
  const draftsOnly = (await searchParams)?.status === "drafts";
  const supabase = await createServerSupabase();
  const { data, error } = supabase
    ? await supabase
        .from("blogs")
        .select("id,slug,title,published")
        .order("updated_at", { ascending: false })
    : { data: [] as Blog[], error: null };
  const blogs = (data ?? []) as Blog[];

  return (
    <div>
      <header className={styles.heading}>
        <div><h1>Blog posts</h1><p>Review drafts and manage published articles.</p></div>
        <PostActions />
      </header>
      {error ? <p role="alert">Could not load posts. Try refreshing.</p> : (
        <PostList key={String(draftsOnly)} posts={blogs} draftsOnly={draftsOnly} />
      )}
    </div>
  );
}
