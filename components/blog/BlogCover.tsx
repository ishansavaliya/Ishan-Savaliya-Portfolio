"use client";

import { useState } from "react";
import type { BlogSummary } from "@/types/blog";
import styles from "./Blog.module.css";

export function BlogCover({ slug, coverImage, lead }: Pick<BlogSummary, "slug" | "coverImage"> & { lead: boolean }) {
  const [failed, setFailed] = useState<string>();
  const variant = slug.length % 3;
  return (
    <div className={styles.cover} data-variant={variant} aria-hidden="true">
      {coverImage && coverImage !== failed ? (
        // Covers may use remote hosts outside the Next image allowlist.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={coverImage} width={480} height={320} alt="" loading={lead ? "eager" : "lazy"}
          decoding="async" onError={() => setFailed(coverImage)} />
      ) : (
        <svg viewBox="0 0 360 240" fill="none" stroke="currentColor" strokeWidth="2">
          <g transform="translate(180 120)">
            {Array.from({ length: 14 }, (_, i) => (
              <ellipse key={i} rx={122 - variant * 15} ry={30 + variant * 13}
                transform={`rotate(${i * 12 + 10}) translate(${variant * 10} 0)`} />
            ))}
          </g>
          <circle cx="180" cy="120" r="13" fill="currentColor" />
          <path d="M18 26h16m-8-8v16m300 180h16m-8-8v16" />
        </svg>
      )}
    </div>
  );
}
