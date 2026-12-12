"use client";

import { useEffect, useRef, useState } from "react";
import type { articleOutline } from "./Markdown";
import styles from "./Blog.module.css";

export function ArticleOutline({ sections }: { sections: ReturnType<typeof articleOutline> }) {
  const progress = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState("");

  useEffect(() => {
    const bar = progress.current;
    const scroller = bar?.closest(".landing-scroll");
    const body = document.getElementById("article-content");
    const article = body?.closest("article");
    if (!bar || !scroller || !body || !article) return;

    const headings = sections.map(({ id }) => document.getElementById(id));
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top } = article.getBoundingClientRect();
      const { bottom } = body.getBoundingClientRect();
      const viewport = scroller.clientHeight;
      const start = bar.getBoundingClientRect().bottom;
      // Include the title and cover, but stop before tags and comments.
      const distance = bottom - top - (viewport - start);
      const ratio = distance <= 0 ? 1 : Math.min(1, Math.max(0, (start - top) / distance));
      const marker = start + (viewport - start) * .18;
      let current = "";
      for (const heading of headings) {
        if (!heading) continue;
        if (heading.getBoundingClientRect().top > marker) break;
        current = heading.id;
      }
      bar.style.transform = `scaleX(${ratio})`;
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(body);
    observer.observe(article);
    observer.observe(scroller);
    scroller.addEventListener("scroll", schedule, { passive: true });
    schedule();
    return () => {
      scroller.removeEventListener("scroll", schedule);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [sections]);

  useEffect(() => {
    const list = nav.current;
    const link = list?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!list || !link || list.scrollHeight <= list.clientHeight || list.matches(":focus-within")) return;
    // Keep long outlines in view without scrolling the article itself.
    if (link.offsetTop < list.scrollTop || link.offsetTop + link.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = link.offsetTop - list.clientHeight / 2;
    }
  }, [active]);

  return (
    <>
      <div ref={progress} className={styles.progress} aria-hidden="true" />
      {sections.length > 0 && (
        <nav ref={nav} aria-label="On this page">
          <strong>On this page</strong>
          {sections.map(section => (
            <a key={section.id} data-level={section.level} href={"#" + section.id}
              aria-current={active === section.id ? "location" : undefined}>
              {section.label}
            </a>
          ))}
        </nav>
      )}
    </>
  );
}
