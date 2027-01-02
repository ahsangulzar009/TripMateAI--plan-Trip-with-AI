'use client'

import { useAuth } from "@/hooks/AuthProvider";
import { Plane } from "lucide-react";
import { motion } from "motion/react";


export default function Home() {
  return (
    <div>
      <div className="pointer-events-none absolute -left-32 top-24 h-72 w-72 rounded-full bg-blue-300/40 blur-3xl sm:h-96 sm:w-96" />
      <div className="pointer-events-none absolute -right-24 top-120 size-72 rounded-full bg-sky-200/60 blur-3xl sm:h-96 sm:w-96" />

      <motion.div
        className="pointer-events-none absolute left-0 top-24 z-10 flex items-center sm:top-28"
        initial={{ x: "-20vw" }}
        animate={{ x: "110vw", y: [0, -25, 0, 25, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
      >
        <div className="h-px w-32 bg-linear-to-r from-transparent to-primary" />
        <Plane className="size-9 rotate-45 text-primary" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        
      </motion.div>

    </div>
  );
}
