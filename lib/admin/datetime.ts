/** Date ke nilai input datetime-local dalam WIB (YYYY-MM-DDTHH:mm). */
export function toWibInput(d: Date | null): string {
  if (!d) return "";
  return new Date(d.getTime() + 7 * 3_600_000).toISOString().slice(0, 16);
}
