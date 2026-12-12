"use client";

import styles from "./Os.module.css";
import { motion } from "framer-motion";
import Image from "next/image";

/** IS-logo boot screen with a filling progress bar. */
export function BootScreen({ onDone, reduced }: { onDone: () => void; reduced: boolean }) {
  return (
    <div className={styles.boot} role="status">
      <Image
        src="/brand/is-logo-mark.png"
        alt=""
        width={96}
        height={96}
        className="h-24 w-24 rounded-full object-cover"
        priority
      />
      <strong>Ishan OS</strong>
      <div className="mt-4 h-1 w-40 overflow-hidden rounded-full bg-white/20">
        <motion.div
          className="h-full origin-left bg-gradient-to-r from-blue-300 to-orange-300"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: reduced ? 0 : 0.85, ease: "easeInOut" }}
          onAnimationComplete={onDone}
        />
      </div>
    </div>
  );
}
