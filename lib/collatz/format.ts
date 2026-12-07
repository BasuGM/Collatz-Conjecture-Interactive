export function formatInteger(value: string): string {
  const negative = value.startsWith("-");
  const digits = negative ? value.slice(1) : value;
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return negative ? `-${grouped}` : grouped;
}

export function parsePositiveInteger(input: string): bigint | null {
  const trimmed = input.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) return null;
  return BigInt(trimmed);
}

export function isEvenDecimal(value: string): boolean {
  const last = value.at(-1);
  return last === "0" || last === "2" || last === "4" || last === "6" || last === "8";
}

export function chartCoordinate(decimal: string, scale: "linear" | "log"): number | null {
  if (decimal.startsWith("-") || decimal === "0") return null;
  const needsLog = scale === "log" || decimal.length > 15;
  if (!needsLog) {
    const numeric = Number(decimal);
    return Number.isFinite(numeric) ? numeric : null;
  }
  if (decimal.length <= 12) return Math.log10(Number(decimal));
  const mantissa = Number(decimal.slice(0, 12));
  if (!Number.isFinite(mantissa) || mantissa <= 0) return null;
  return Math.log10(mantissa) + (decimal.length - 12);
}

export function randomStart(max = 1_000_000): string {
  const span = Math.max(1, Math.floor(max));
  const value = 1 + Math.floor(Math.random() * span);
  return String(value);
}
