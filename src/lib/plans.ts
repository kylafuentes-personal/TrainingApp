export type PlanId = "free" | "creator" | "studio";

export type Plan = {
  id: PlanId;
  name: string;
  priceMonthly: number;
  /** Exports allowed per calendar month. `null` means unmetered. */
  exportsPerMonth: number | null;
  watermarkRemovable: boolean;
  blurb: string;
  features: string[];
};

export const PLANS: Record<PlanId, Plan> = {
  free: {
    id: "free",
    name: "Freeloader",
    priceMonthly: 0,
    exportsPerMonth: 5,
    watermarkRemovable: false,
    blurb: "Kick the tires. Five exports a month, on the house.",
    features: [
      "5 exports per month",
      "All prank templates",
      "Attribution link + analytics",
      "Standard watermark",
    ],
  },
  creator: {
    id: "creator",
    name: "Creator",
    priceMonthly: 9,
    exportsPerMonth: 100,
    watermarkRemovable: false,
    blurb: "For people who post more than they sleep.",
    features: [
      "100 exports per month",
      "All prank templates",
      "Attribution link + analytics",
      "Custom watermark handle",
      "1080p exports",
    ],
  },
  studio: {
    id: "studio",
    name: "Studio",
    priceMonthly: 29,
    exportsPerMonth: null,
    watermarkRemovable: true,
    blurb: "Unmetered, for channels and agencies.",
    features: [
      "Unlimited exports",
      "All prank templates",
      "Attribution link + analytics",
      "Custom watermark handle",
      "4K exports",
      "Watermark can be moved or minimised",
    ],
  },
};

export const PLAN_ORDER: PlanId[] = ["free", "creator", "studio"];

export function planFor(id: string | null | undefined): Plan {
  if (id && id in PLANS) return PLANS[id as PlanId];
  return PLANS.free;
}
