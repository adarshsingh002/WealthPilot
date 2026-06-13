/** Indian locale formatting — all monetary values in ₹ (INR). */
export const DEFAULT_CURRENCY = "INR";

export function formatINR(value: number, opts?: { compact?: boolean; decimals?: number }): string {
  if (opts?.compact && Math.abs(value) >= 100000) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(value);
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: opts?.decimals ?? 0,
  }).format(value);
}

export function formatKg(value: number): string {
  return `${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 3 }).format(value)} kg`;
}

export function formatPercent(value: number): string {
  return `${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value)}%`;
}
