"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/AuthProvider";
import {Plane } from "lucide-react";
import { motion } from "motion/react";


const Authentication = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center gap-5 overflow-hidden bg-linear-to-b from-[#e8f0ff] via-white to-[#f3f7ff] text-slate-900">
        <div className="pointer-events-none absolute size-72 rounded-full bg-primary-light blur-3xl" />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="relative flex size-24 items-center justify-center rounded-full border border-dashed border-primary/80"
        >
          <Plane className="absolute -top-3 size-6 rotate-45 text-primary" />
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
};

export default Authentication;


