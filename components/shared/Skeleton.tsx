import styles from "./Skeleton.module.css";

type Variant = "blog" | "article" | "studio" | "posts" | "editor" | "inline";

export function Skeleton({ variant, label }: { variant: Variant; label: string }) {
  const blog = variant === "blog" || variant === "article";
  const rows = { blog: 3, article: 4, studio: 4, posts: 6, editor: 2, inline: 1 };
  return (
    <div className={styles.loading} role="status" aria-label={label}
      data-layout={variant} data-blog={blog || undefined}>
      {variant !== "inline" && <div className={styles.title} />}
      <div className={styles.rows} aria-hidden="true">
        {Array.from({ length: rows[variant] }, (_, index) => (
          <div key={index} className={styles.row}>
            <span /><span /><span />
          </div>
        ))}
      </div>
    </div>
  );
}
