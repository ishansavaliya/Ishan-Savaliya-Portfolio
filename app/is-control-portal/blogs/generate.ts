"use server";

import { z } from "zod";
import { generateArticle, hasGemini } from "@/lib/gemini";
import { createServerSupabase } from "@/lib/supabase/server";
import { draftPrompt, parseDraft, type Brief, type Draft } from "./draft";

const input = z.object({ topic: z.string().trim().min(1).max(500), sources: z.string().max(12000) });
const properties: Record<keyof Draft, object> = {
  title: { type: "string" },
  slug: { type: "string" },
  excerpt: { type: "string" },
  body: { type: "string" },
  tags: { type: "array", items: { type: "string" } },
  readingTime: { type: "integer" },
  coverBrief: { type: "string" },
};

export async function generateDraft(brief: Brief) {
  const parsed = input.safeParse(brief);
  if (!parsed.success) return { error: "Enter a topic and keep source notes within 12,000 characters." };
  const client = await createServerSupabase();
  const session = await client?.auth.getUser();
  if (!session?.data.user) return { error: "Sign in to the studio to generate a draft." };
  if (!hasGemini()) return { error: "Gemini is not configured. Use Copy prompt instead." };
  try {
    const raw = await generateArticle(draftPrompt(parsed.data), {
      type: "object", properties, required: Object.keys(properties),
    });
    const draft = parseDraft(raw);
    if (!draft) return { error: "The response didn’t match the editor fields. Retry with a shorter brief." };
    return { draft };
  } catch {
    return { error: "Couldn’t generate a draft. Check Gemini access or use Copy prompt." };
  }
}
