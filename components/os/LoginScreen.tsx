"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import styles from "./Os.module.css";

/** Login screen — click avatar / press Enter to enter the desktop. */
export function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div
      className={styles.login}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className={styles.clock}>
        <div>
          {time.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
        </div>
        <div className="text-xl font-medium">
          {time.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
        </div>
      </div>
      <button autoFocus onClick={onLogin} className={`group ${styles.unlock}`}>
        <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-white/20 ring-2 ring-white/40 backdrop-blur transition group-hover:ring-white/70">
          <Image
            src="/brand/is-logo.png"
            alt=""
            width={96}
            height={96}
            className="h-20 w-20 object-cover"
            priority
          />
        </span>
        <span className="mt-3 text-lg font-medium">Ishan Savaliya</span>
        <span className={styles.enter}>
          Enter Ishan OS <ChevronRight size={16} />
        </span>
      </button>
    </motion.div>
  );
}
