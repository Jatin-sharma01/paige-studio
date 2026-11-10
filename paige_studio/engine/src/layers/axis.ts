// The value range of a trend line or an estimates line. The plot must always contain every point, whatever the data
// (negative values, all-negative, a single value, or a min/max in the plan that is too tight): see rules/MISTAKES.md,
// 29 Oct 2026 (Video 06 shot 7: a line below zero was drawn under the axis).

/**
 * lo and hi for a plot. `min`/`max` from the plan are honoured when they contain the data; otherwise the range is
 * widened to fit it. `pad` is the room kept below and above the lowest and highest point for their labels.
 */
export const axisRange = (vals: number[], min?: number, max?: number, pad = 0.2): {lo: number; hi: number} => {
  const finite = vals.filter((v) => Number.isFinite(v));
  const dMin = finite.length ? Math.min(...finite) : 0;
  const dMax = finite.length ? Math.max(...finite) : 1;
  const span = dMax - dMin || Math.abs(dMax) || 1;
  // default range: a little room under the lowest and over the highest point, on either side of zero
  let lo = min ?? (dMin >= 0 ? Math.floor(dMin * 0.9) : dMin - span * pad);
  let hi = max ?? (dMax > 0 ? Math.ceil(dMax * 1.08) : dMax + span * pad);
  // a min/max that cuts off a point is widened (never draw outside the plot)
  if (lo > dMin) lo = dMin - span * 0.05;
  if (hi < dMax) hi = dMax + span * 0.05;
  if (hi - lo < 1e-9) hi = lo + 1;
  return {lo, hi};
};
