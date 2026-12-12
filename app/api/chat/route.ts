import { NextResponse } from "next/server";
import { z } from "zod";
import { streamGemini, hasGemini } from "@/lib/gemini";

export const runtime = "nodejs";

const schema = z.object({
  message: z.string().min(1).max(1000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        text: z.string().max(4000),
      })
    )
    .max(20)
    .optional(),
});

export async function POST(req: Request) {
  if (!hasGemini()) {
    return NextResponse.json(
      { error: "AI is not configured yet. Add GEMINI_API_KEY to enable it." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 422 });
  }

  const { message, history = [] } = parsed.data;

  try {
    const result = await streamGemini(history, message, req.signal);
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async pull(controller) {
        try {
          const { done, value } = await result.next();
          if (done) controller.close();
          else controller.enqueue(encoder.encode(value));
        } catch {
          if (!req.signal.aborted) controller.enqueue(encoder.encode("\n[stream interrupted]"));
          controller.close();
        }
      },
      async cancel() {
        await result.return(undefined);
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "AI request failed. Please try again." },
      { status: 502 }
    );
  }
}
