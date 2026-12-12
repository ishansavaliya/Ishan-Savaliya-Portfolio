"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { validatePost } from "./blogs/validation";

export async function signOut() {
  const supabase = await createServerSupabase();
  if (supabase) await supabase.auth.signOut();
  redirect("/is-control-portal/login");
}

export async function markMessageRead(id: string, read: boolean) {
  const supabase = await createServerSupabase();
  if (!supabase) return;
  await supabase.from("messages").update({ read }).eq("id", id);
  revalidatePath("/is-control-portal/messages");
}

export async function deleteMessage(id: string) {
  const supabase = await createServerSupabase();
  if (!supabase) return;
  await supabase.from("messages").delete().eq("id", id);
  revalidatePath("/is-control-portal/messages");
}

export async function setAnnouncement(message: string, active: boolean) {
  const supabase = await createServerSupabase();
  if (!supabase) return;
  await supabase.from("announcements").insert({ message, active });
  revalidatePath("/is-control-portal/announcements");
  revalidatePath("/");
}

export async function deleteAnnouncement(id: string) {
  const supabase = await createServerSupabase();
  if (!supabase) return;
  await supabase.from("announcements").delete().eq("id", id);
  revalidatePath("/is-control-portal/announcements");
  revalidatePath("/");
}

export async function toggleAnnouncement(id: string, active: boolean) {
  const supabase = await createServerSupabase();
  if (!supabase) return;
  // only one active banner at a time — clear others when activating
  if (active) await supabase.from("announcements").update({ active: false }).neq("id", id);
  await supabase.from("announcements").update({ active }).eq("id", id);
  revalidatePath("/is-control-portal/announcements");
  revalidatePath("/");
}

export async function toggleTestimonial(id: string, approved: boolean) {
  const supabase = await createServerSupabase();
  if (!supabase) return;
  await supabase.from("testimonials").update({ approved }).eq("id", id);
  revalidatePath("/is-control-portal/testimonials");
}

/* ---------------------------------------------------------------- Blogs */

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function readingTime(body: string) {
  return Math.max(1, Math.round(body.split(/\s+/).length / 200));
}

function refreshPosts() {
  revalidatePath("/is-control-portal");
  revalidatePath("/is-control-portal/blogs");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/blog/[slug]", "page");
  revalidatePath("/sitemap.xml");
  revalidatePath("/rss.xml");
}

export async function saveBlog(formData: FormData) {
  const issue = validatePost(formData);
  if (issue) return { error: issue };
  const supabase = await createServerSupabase();
  if (!supabase) return { error: "Could not connect to the blog. Please try again." };

  const id = String(formData.get("id") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const excerpt = String(formData.get("excerpt") || "").trim();
  const body = String(formData.get("body") || "").trim();
  const tags = String(formData.get("tags") || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const published = formData.get("published") === "on";
  const authorName = String(formData.get("authorName") || "").trim();
  const authorUrl = String(formData.get("authorUrl") || "").trim();
  const coverImage = String(formData.get("coverImage") || "").trim();
  // Admin-managed date + reading time (fall back to today / auto-estimate).
  const dateInput = String(formData.get("publishedAt") || "").trim();
  const rtInput = parseInt(String(formData.get("readingTime") || ""), 10);
  const likesInput = parseInt(String(formData.get("likes") || ""), 10);

  const publishedAt = dateInput
    ? new Date(dateInput).toISOString()
    : published
      ? new Date().toISOString()
      : null;

  const slug = String(formData.get("slug") || "").trim() || slugify(title);
  const row: Record<string, unknown> = {
    slug,
    title,
    excerpt,
    body,
    tags,
    reading_time: Number.isFinite(rtInput) && rtInput > 0 ? rtInput : readingTime(body),
    published,
    published_at: publishedAt,
    author_name: authorName || null,
    author_url: authorUrl || null,
  };
  // Only overwrite cover when a value is provided (keeps existing on edit).
  if (coverImage) row.cover_image = coverImage;
  else if (formData.get("removeCover") === "yes") row.cover_image = null;
  // Only set likes when an explicit non-negative number was entered.
  if (Number.isFinite(likesInput) && likesInput >= 0) row.likes = likesInput;

  const write = id
    ? supabase.from("blogs").update(row).eq("id", id)
    : supabase.from("blogs").insert(row);
  const { error } = await write.select("id").single();
  if (error) {
    return { error: error.code === "23505"
      ? "This slug is already in use. Choose a different one."
      : "Could not save this post. Check your connection and try again." };
  }
  refreshPosts();
  redirect("/is-control-portal/blogs");
}

export async function deleteComment(id: string) {
  const supabase = await createServerSupabase();
  if (!supabase) return;
  await supabase.from("comments").delete().eq("id", id);
  revalidatePath("/is-control-portal/comments");
}

export async function setBlogLikes(id: string, slug: string, likes: number) {
  const supabase = await createServerSupabase();
  if (!supabase) return;
  await supabase.from("blogs").update({ likes: Math.max(0, likes) }).eq("id", id);
  revalidatePath("/is-control-portal/blogs");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/");
}

export async function deleteBlog(id: string) {
  const supabase = await createServerSupabase();
  if (!supabase) return;
  await supabase.from("blogs").delete().eq("id", id);
  refreshPosts();
}

export async function togglePublish(id: string, published: boolean) {
  const supabase = await createServerSupabase();
  if (!supabase) return;
  await supabase
    .from("blogs")
    .update({
      published,
      published_at: published ? new Date().toISOString() : null,
    })
    .eq("id", id);
  refreshPosts();
}
