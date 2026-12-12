"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, FilePenLine, Plus } from "lucide-react";
import { TREND_PROMPT } from "./draft";
import styles from "../Admin.module.css";

export function CopyPrompt() {
  const [state, setState] = useState<"ready" | "copied" | "manual">("ready");
  async function copy() {
    try {
      await navigator.clipboard.writeText(TREND_PROMPT);
      setState("copied");
    } catch {
      setState("manual");
    }
  }
  return (
    <>
      <button type="button" className={styles.secondary} onClick={copy}
        onBlur={() => { if (state === "copied") setState("ready"); }}
        title="Copy a reusable prompt to research the latest AI and technology news">
        {state === "copied" ? <Check size={16} /> : <Copy size={16} />}
        <span aria-live="polite">{state === "copied" ? "Copied" : "Copy prompt"}</span>
      </button>
      {state === "manual" && (
        <div className={styles.manualCopy}>
          <label>Copy the research prompt manually
            <textarea readOnly rows={7} value={TREND_PROMPT} onFocus={event => event.target.select()} />
          </label>
          <button type="button" className={styles.secondary} onClick={() => setState("ready")}>Done</button>
        </div>
      )}
    </>
  );
}

export function PostActions() {
  return (
    <div className={styles.postActions}>
      <CopyPrompt />
      <Link href="/is-control-portal/blogs/new#draft-topic" className={styles.secondary}>
        <FilePenLine size={16} /> Generate with AI
      </Link>
      <Link href="/is-control-portal/blogs/new" className={styles.primary}>
        <Plus size={16} /> New post
      </Link>
    </div>
  );
}
