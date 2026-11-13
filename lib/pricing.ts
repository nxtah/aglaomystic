/** Laba kotor per unit, markup (terhadap modal), dan margin (terhadap harga jual). Tidak saling menggantikan. */
export function pricing(selling: number | null, cost: number | null) {
  if (selling == null || cost == null) return { grossProfit: null, markupPct: null, marginPct: null };
  return {
    grossProfit: selling - cost,
    markupPct: cost > 0 ? ((selling - cost) / cost) * 100 : null,
    marginPct: selling > 0 ? ((selling - cost) / selling) * 100 : null,
  };
}
