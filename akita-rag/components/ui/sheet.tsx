"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: "left" | "right";
  children: React.ReactNode;
};

export function Sheet({ open, onOpenChange, side = "right", children }: SheetProps) {
  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/30"
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            initial={{ x: side === "right" ? 420 : -420, opacity: 0.9 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: side === "right" ? 420 : -420, opacity: 0.9 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className={cn(
              "fixed z-50 h-full w-[90vw] max-w-md border bg-card p-4 shadow-soft",
              side === "right" ? "right-0 top-0 border-l" : "left-0 top-0 border-r"
            )}
          >
            {children}
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
