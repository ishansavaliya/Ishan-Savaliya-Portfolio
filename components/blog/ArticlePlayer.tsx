"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Headphones, Pause, Play, Square } from "lucide-react";
import styles from "./Blog.module.css";

const speeds = [1, 1.25, 1.5, 2, 0.75];

function passageText(title: string) {
  const nodes = document.querySelectorAll("#article-content :is(h2,h3,p,li)");
  return [title, ...Array.from(nodes, node => node.textContent ?? "")]
    .flatMap(text => text.trim().match(/.{1,175}(?:[.!?](?=\s|$)|\s|$)|.{1,175}/gu) ?? []);
}

export function ArticlePlayer({ title }: { title: string }) {
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const [error, setError] = useState("");
  const [rate, setRate] = useState(1);
  const [progress, setProgress] = useState(0);
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  const passages = useRef<string[]>([]);
  const position = useRef(0);

  const cancel = useCallback(() => {
    if (!current.current) return;
    current.current = null;
    window.speechSynthesis.cancel();
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
  }, []);

  const stop = useCallback(() => {
    cancel();
    position.current = 0;
    setState("idle");
    setProgress(0);
  }, [cancel]);

  useEffect(() => {
    window.speechSynthesis?.getVoices();
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      cancel();
    };
  }, [cancel, stop]);

  function speak(speed: number) {
    const synth = window.speechSynthesis;
    const voice = synth?.getVoices().find(v => v.localService && /^en(-|_|$)/i.test(v.lang));
    if (!voice || !window.SpeechSynthesisUtterance) {
      stop();
      setError("No local English voice available. Check your device’s speech settings or try again.");
      return;
    }
    setError("");
    if (!passages.current.length) passages.current = passageText(title);
    cancel();
    const phrase = new SpeechSynthesisUtterance(passages.current[position.current]);
    current.current = phrase;
    phrase.voice = voice;
    phrase.lang = voice.lang;
    phrase.rate = speed;
    phrase.onend = () => {
      if (current.current !== phrase) return;
      current.current = null;
      if (++position.current >= passages.current.length) return stop();
      setProgress(position.current / passages.current.length);
      speak(speed);
    };
    phrase.onerror = () => {
      if (current.current !== phrase) return;
      stop();
      setError("Playback stopped. Check your device’s voice settings and try again.");
    };
    setState("playing");
    synth.speak(phrase);
  }

  const playing = state === "playing";
  const Icon = playing ? Pause : state === "paused" ? Play : Headphones;
  return (
    <div className={styles.player}>
      <div>
        <button type="button" onClick={() => {
          if (state === "paused" && current.current?.rate === rate) {
            window.speechSynthesis.resume();
            setState("playing");
            return;
          }
          if (!playing) return speak(rate);
          window.speechSynthesis.pause();
          setState("paused");
        }}>
          <Icon size={17} aria-hidden="true" />
          {playing ? "Pause" : state === "paused" ? "Resume" : "Listen"}
        </button>
        <button type="button" aria-label={"Playback speed " + rate + "×. Change speed"} onClick={() => {
          const next = speeds[(speeds.indexOf(rate) + 1) % speeds.length];
          setRate(next);
          if (playing) speak(next);
        }}>{rate}×</button>
        {state !== "idle" && (
          <button type="button" aria-label="Stop reading" onClick={stop}><Square size={15} /></button>
        )}
      </div>
      {state !== "idle" && <progress max={1} value={progress} aria-label="Listening progress" />}
      {error && <p role="status">{error}</p>}
    </div>
  );
}
