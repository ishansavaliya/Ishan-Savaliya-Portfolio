"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";
import styles from "./Blog.module.css";

interface Props {
  topics: string[];
  value: string;
  onChange: (value: string) => void;
}

export function TopicPicker({ topics, value, onChange }: Props) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const options = ["", ...topics];
  const selected = Math.max(0, options.indexOf(value));
  const label = (topic: string) => topic || "All topics";

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(id + "-" + active)?.scrollIntoView({ block: "nearest" });
  }, [active, id, open]);

  function choose(index: number) {
    onChange(options[index] ?? "");
    setOpen(false);
    trigger.current?.focus();
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    const key = event.key;
    if (key === "Escape" && open) setOpen(false);
    else if (key === "Home") setActive(0);
    else if (key === "End") setActive(options.length - 1);
    else if (key === "ArrowDown" || key === "ArrowUp") {
      setActive(open ? (active + (key === "ArrowDown" ? 1 : -1) + options.length) % options.length : selected);
    } else if (key === "Enter" || key === " ") {
      if (open) choose(active);
      else setActive(selected);
    } else if (key.length === 1 && !event.altKey && !event.metaKey && !event.ctrlKey) {
      const match = options.findIndex((topic, index) =>
        index > 0 && label(topic).toLowerCase().startsWith(key.toLowerCase())
      );
      if (match < 0) return;
      setActive(match);
    } else return;
    event.preventDefault();
    if (key !== "Escape" && (!open || (key !== "Enter" && key !== " "))) setOpen(true);
  }

  return (
    <div className={styles.picker} ref={root}>
      <button type="button" role="combobox" ref={trigger} aria-label="Filter by topic"
        aria-haspopup="listbox" aria-expanded={open} aria-controls={id}
        aria-activedescendant={open ? id + "-" + active : undefined}
        onClick={() => { trigger.current?.focus(); setActive(selected); setOpen(!open); }}
        onBlur={() => setOpen(false)} onKeyDown={navigate}>
        <span>{label(value)}</span><ChevronDown size={16} aria-hidden="true" />
      </button>
      <ul id={id} role="listbox" aria-label="Topics" hidden={!open}
        onMouseDown={event => event.preventDefault()}>
        {options.map((topic, index) => (
          <li role="option" key={topic} id={id + "-" + index} aria-selected={topic === value}
            data-active={index === active} onMouseEnter={() => setActive(index)}
            onClick={() => choose(index)}>
            {label(topic)} {topic === value && <Check size={16} aria-hidden="true" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
