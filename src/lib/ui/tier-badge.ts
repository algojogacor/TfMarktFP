import type { BadgeTone } from "@/components/ui/badge";

/**
 * Distinct, non-colliding badge tones for player valuation tiers & Free Agent status.
 * Reserves `gold` exclusively for Tier SS prestige so Free Agent never competes visually.
 */
export function getTierBadgeTone(
  tierCode: string | null | undefined,
  isFreeAgent: boolean
): BadgeTone {
  if (isFreeAgent) return "outline";
  switch (tierCode) {
    case "SS":
      return "gold";
    case "S":
      return "solid";
    case "A":
      return "pitch";
    case "B":
      return "green";
    case "C":
      return "silver";
    case "D":
      return "bronze";
    default:
      return "neutral";
  }
}

export function getTransferStatusTone(status: string): BadgeTone {
  if (status === "Siap Ditransfer") return "green";
  if (status === "Negosiasi") return "warning";
  return "neutral";
}
