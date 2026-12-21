/** Parses a displayed GBP price such as "£1,165.00" into pence (116500). */
export function parsePrice(text: string): number {
  const match = /£\s*([\d,]+)\.(\d{2})/.exec(text);
  if (!match) throw new Error(`Not a GBP price: "${text}"`);
  return Number(match[1].replaceAll(',', '')) * 100 + Number(match[2]);
}

/** Formats pence as a displayed GBP price: 22500 → "£225.00". */
export function formatPrice(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}
