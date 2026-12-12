"use client";

import { useId, useState, type ReactNode } from "react";
import styles from "./Portfolio.module.css";

export function ExperienceItem({ initialOpen = false, heading, children }: {
  initialOpen?: boolean;
  heading: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(initialOpen);
  const id = useId();

  return (
    <div className={styles.job}>
      <button
        type="button"
        className={styles.jobToggle}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(value => !value)}
      >
        {heading}
      </button>
      <div className={styles.jobPanel} id={id} inert={!open}>
        <div>{children}</div>
      </div>
    </div>
  );
}
