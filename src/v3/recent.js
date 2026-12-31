// The phone's last 24 hours as thin lines, for the Live page.
import * as db from "../core/db.js?v=20261230205109";
import { stamp, toMs } from "../core/time.js?v=20261230205109";
import { assembleBursts, burstRespiration } from "../analytics/ppi.js?v=20261230205109";
import { onWrist, wornCheck } from "../analytics/worn.js?v=20261230205109";

const MIN = 60e3, r1 = (v) => (v == null ? null : Math.round(v * 10) / 10);
const minute = (t) => Math.floor(toMs(t) / MIN);

/** The hours up to the newest reading. Times are minutes since 1970 on this phone's clock. */
export async function recent(store, end, hours) {
  const from = stamp(new Date(end - hours * 36e5)), to = stamp(new Date(end));
  const [hrAll, act, spo2, temp, hrv, ppi, sleep] = await Promise.all(["hr", "activity", "spo2", "temp", "hrv_vendor", "ppi", "sleep"].map((s) => db.range(store, s, from, to)));
  const hr = onWrist(hrAll, temp), on = wornCheck(hr.map((r) => r.t)), bins = new Map(), steps = new Map();
  for (const r of hr) { const k = Math.floor(minute(r.t) / 5) * 5, e = bins.get(k) ?? [0, 0, 999, 0]; e[0] += r.bpm; e[1]++; e[2] = Math.min(e[2], r.bpm); e[3] = Math.max(e[3], r.bpm); bins.set(k, e); }
  for (const r of act) { const m = minute(r.t); (r.minute ?? [r.steps]).forEach((v, i) => { if (v) { const k = Math.floor((m + i) / 30) * 30; steps.set(k, (steps.get(k) ?? 0) + v); } }); }
  const nap = []; for (const r of sleep) { if (!(r.stage >= 1 && r.stage <= 3)) continue; const m = minute(r.t), l = nap[nap.length - 1]; if (l && m - l[1] <= 60) l[1] = m + 1; else nap.push([m, m + 1]); }
  const last = [hr[hr.length - 1]?.t, act[act.length - 1]?.t, sleep[sleep.length - 1]?.t].filter(Boolean).sort().pop();
  return {
    hr: [...bins].map(([k, [s, n, lo, hi]]) => [k, Math.round(s / n), lo, hi]), steps: [...steps].sort((a, b) => a[0] - b[0]), sleep: nap.filter(([a, b]) => b - a >= 20),
    spo2: spo2.filter((r) => r.pct >= 70 && r.pct <= 100 && on(r.t)).map((r) => [minute(r.t), r.pct]),
    temp: temp.filter((r) => r.c > 25 && r.c < 42 && on(r.t)).map((r) => [minute(r.t), r1(r.c)]),
    hrv: hrv.filter((r) => r.hrv_ms > 0 && r.hr > 0 && on(r.t)).map((r) => [minute(r.t), r.hrv_ms]), stress: hrv.filter((r) => r.stress > 0 && r.hr > 0 && on(r.t)).map((r) => [minute(r.t), r.stress]),
    br: assembleBursts(ppi).filter((b) => on(b.t)).map((b) => [minute(b.t), r1(burstRespiration(b.ppi)?.rate)]).filter((x) => x[1] != null),
    worn: hr.length ? minute(hr[hr.length - 1].t) : null, end: last ? minute(last) : null,
  };
}

/** When the newest reading that says the band was worn came in, or null. */
async function newestOf(store) {
  const t = await Promise.all(["hr", "sleep", "activity"].map((n) => db.latest(store, n)));
  return t.filter(Boolean).map((l) => l.t).sort().pop() ?? null;
}
/** The phone's own last 24 hours, straight from its store. */
export async function recentNow(store) { const top = await newestOf(store); return top ? recent(store, toMs(top), 25) : null; }
