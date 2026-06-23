"use client";

import { AnimatePresence, motion } from "framer-motion";

import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { DEPTHS } from "@/lib/depths";
import type { DepthKey, Explanation } from "@/lib/types";

type ExplanationCardProps = {
  explanation: Explanation | null;
  depth: DepthKey;
  isLoading: boolean;
};

const EMPTY_HINT =
  "Paste an abstract, an arXiv link, or a concept above and press Explain. You'll get the same idea at three depths — switch between them anytime.";

export function ExplanationCard({
  explanation,
  depth,
  isLoading,
}: ExplanationCardProps) {
  const activeLabel = DEPTHS.find((d) => d.key === depth)?.label ?? "";

  return (
    <div className="min-h-[180px] rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
      {isLoading ? (
        <LoadingSkeleton />
      ) : explanation ? (
        <AnimatePresence mode="wait">
          <motion.div
            key={depth}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-accent">
              {activeLabel}
            </p>
            <p className="whitespace-pre-line text-[15px] leading-relaxed text-neutral-800">
              {explanation[depth]}
            </p>
          </motion.div>
        </AnimatePresence>
      ) : (
        <p className="text-sm leading-relaxed text-neutral-400">{EMPTY_HINT}</p>
      )}
    </div>
  );
}
