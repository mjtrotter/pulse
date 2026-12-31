// Was the band on the wrist? It reports a heart rate only while it is worn, but goes on taking oxygen and temperature on the
// bedside table: a cooling band then reads as "8° below usual", and a day it lay in a drawer as a day without steps.
import { median } from "./baseline.js?v=20261230205109";

const ms = (t) => Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10), +t.slice(11, 13), +t.slice(14, 16), +(t.slice(17, 19) || 0));
export const MIN_AWAKE = 480; // awake minutes with the band on before a day's totals can stand beside other days'
const NEAR = 3 * 60e3, COLD = 28;

/** (t) => true when a heart-rate reading lies within 3 minutes of t. A stretch without any heart rate (older than the band's
 *  own memory of it) can't be judged, so everything counts there. hrTimes sorted. */
export function wornCheck(hrTimes) {
  if (!hrTimes.length) return () => true;
  const at = hrTimes.map(ms);
  return (t) => {
    const x = ms(t); let a = 0, b = at.length;
    while (a < b) { const m = (a + b) >> 1; if (at[m] < x) a = m + 1; else b = m; }
    return (a < at.length && at[a] - x <= NEAR) || (a > 0 && x - at[a - 1] <= NEAR);
  };
}

/** Heart-rate rows (sorted) without what a band off the wrist makes up: put down or picked up, it can "see" a heart rate for half a
 *  minute. Such a burst (under 10 minutes, nothing within 3 minutes of it) doesn't count when every temperature around it says the
 *  band had gone cold; on a wrist it reads 30 to 36 °C. Without a temperature nearby nobody can say, and it stays. */
export function onWrist(hr, temp) {
  const at = temp.filter((r) => r.c != null).map((r) => [ms(r.t), r.c]);
  if (!hr.length || !at.some(([, c]) => c < COLD)) return hr;
  const out = [], T = hr.map((r) => ms(r.t));
  for (let i = 0, j; i < hr.length; i = j) {
    for (j = i + 1; j < hr.length && T[j] - T[j - 1] <= NEAR;) j++;
    const by = T[j - 1] - T[i] < 10 * 60e3 ? at.filter(([t]) => t >= T[i] - 11 * 60e3 && t <= T[j - 1] + 11 * 60e3) : [];
    if (!by.length || by.some(([, c]) => c >= COLD)) for (let k = i; k < j; k++) out.push(hr[k]);
  }
  return out;
}

/** Awake minutes worn on a summary's day. */
export const awakeWorn = (s) => (s?.states ? s.states.split("0").length - 1 : 0);

/** Minutes of real effort in a day's bouts. Bouts worked out before brisk_min existed count whole, but only when their average
 *  reached the threshold (40% of heart-rate reserve, as in workouts.js). */
export function briskOf(bouts, rest, hrMax) {
  const thr = rest != null && hrMax ? rest + 0.4 * (hrMax - rest) : null;
  return bouts.reduce((a, w) => a + (w.brisk_min ?? (thr != null && w.mean != null && w.mean < thr ? 0 : w.minutes)), 0);
}

/**
 * Cleans the model's day entries in place, before anything is compared (v3/model.js):
 * - worn: true / false / null (null = heart rate doesn't reach back that far, so nobody can say). A past day worn for less than
 *   8 waking hours keeps its count in stepsSeen, but its totals are unknown, not low.
 * - brisk minutes: unknown (not 0) on a day without the band's minute-by-minute steps and without a bout.
 * - overnight HRV: one method for the whole line. Pulse's own (from pulse intervals) once it has 5 nights, or no fewer nights
 *   than the band's estimate; until then the band's.
 */
export function clean(hist, hrMax) {
  const first = hist.find((h) => (h.summary?.day?.wear_min ?? 0) > 0)?.date ?? null, usualRest = median(hist.map((h) => h.rhr));
  let rest = null;
  for (const h of hist) {
    const day = h.summary?.day; rest = h.rhr ?? rest;
    h.awakeWorn = awakeWorn(h.summary);
    h.worn = !first || h.date <= first ? null : h.isToday ? true : h.awakeWorn >= MIN_AWAKE;
    if (day) {
      const bouts = briskOf(day.workouts ?? [], rest ?? usualRest, hrMax);
      h.mvpa = day.activity || bouts ? Math.round(Math.max(day.activity?.mvpa_min ?? 0, bouts)) : null;
    }
    h.stepsSeen = h.steps;
    if (h.worn === false) Object.assign(h, { steps: null, mvpa: null, lightAct: null, moveH: null, trimp: null, dayHr: null, ccost: null, hourlySteps: null });
  }
  const own = (h) => h.summary?.night?.ppi?.rmssd ?? null, band = (h) => h.summary?.night?.hrv?.median ?? null;
  const nOwn = hist.filter((h) => own(h) != null).length, nBand = hist.filter((h) => band(h) != null).length, src = nOwn >= 5 || nOwn >= nBand ? "ppi" : "band";
  for (const h of hist) {
    const n = h.summary?.night; if (!n) continue;
    h.hrv = src === "ppi" ? own(h) : band(h); h.hrvSrc = h.hrv != null ? src : null;
    h.hrvN = (src === "ppi" ? n.ppi?.usable : n.hrv?.n) ?? 0; h.hrvOf = (src === "ppi" ? n.ppi?.bursts : n.hrv?.n) ?? 0;
  }
  return hist;
}
