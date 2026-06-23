import type { DepthKey } from "@/lib/types";

export type DepthMeta = {
  key: DepthKey;
  label: string;
  short: string;
};

export const DEPTHS: DepthMeta[] = [
  {
    key: "five_year_old",
    label: "Explain to a 5-year-old",
    short: "5-year-old",
  },
  {
    key: "undergrad",
    label: "Explain to an undergrad",
    short: "Undergrad",
  },
  {
    key: "phd_defense",
    label: "Explain to a PhD committee",
    short: "PhD committee",
  },
];
