"use client";

import { motion } from "framer-motion";

import { DEPTHS } from "@/lib/depths";
import type { DepthKey } from "@/lib/types";

type DepthTabsProps = {
  value: DepthKey;
  onChange: (value: DepthKey) => void;
  disabled?: boolean;
};

export function DepthTabs({ value, onChange, disabled }: DepthTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Explanation depth"
      className="grid w-full grid-cols-3 gap-1 rounded-xl border border-neutral-200 bg-neutral-100 p-1"
    >
      {DEPTHS.map((depth) => {
        const isActive = depth.key === value;
        return (
          <button
            key={depth.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={disabled}
            onClick={() => onChange(depth.key)}
            className="relative flex items-center justify-center rounded-lg px-2 py-2.5 text-center text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >
            {isActive && (
              <motion.span
                layoutId="active-depth-pill"
                className="absolute inset-0 rounded-lg bg-white shadow-sm ring-1 ring-neutral-200"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span
              className={`relative z-10 transition-colors ${
                isActive ? "text-accent" : "text-neutral-500 hover:text-neutral-800"
              }`}
            >
              <span className="hidden sm:inline">{depth.label}</span>
              <span className="sm:hidden">{depth.short}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
