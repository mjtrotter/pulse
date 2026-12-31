// Live, Sleep and Trends on the open page, nothing in boxes; the phone's own parts (v3/phoneui.js) come in through `own`.
// Every number comes from the same model (v3/model.js). Lines are drawn in a
// 1000 x 100 space stretched to whatever width there is: strokes and dots keep their own size (vector-effect), so a dot stays
// round at any width, and every word is HTML on top.
import { tempC } from "../core/units.js?v=20261230205109";
import { toMs } from "../core/time.js?v=20261230205109";
import { mean, median, usualRange } from "./stats.js?v=20261230205109";
import { topicRows } from "./advanced.js?v=20261230205109";
import { headline as dayWords } from "./today.js?v=20261230205109";
import { headline as nightWords, sleepClock, stagesDonut } from "./night.js?v=20261230205109";
import { ampm, clock, css, D, DAYS, dname, esc, gauge, hm, hr12, mini, MON, nightDates, nightName, ringSvg, sc, short, sign, st, stateOf, tDelta, tUnit, usualOf } from "./kit.js?v=20261230205109";

const MIN = 60e3, r0 = (v) => Math.round(v);

// ---------- drawing ----------
const F = (v) => v.toFixed(1);
/** A curve through the points that never runs past them (monotone cubic, Fritsch–Carlson): the old one drew peaks nobody had. */
export function curve(p) {
  const n = p.length; if (n < 2) return "";
  const d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0] || 1));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  for (let i = 0; i < n - 1; i++) { if (!d[i]) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], h = Math.hypot(a, b); if (h > 3) { m[i] = (3 / h) * a * d[i]; m[i + 1] = (3 / h) * b * d[i]; } }
  let out = `M${F(p[0][0])},${F(p[0][1])}`;
  for (let i = 0; i < n - 1; i++) { const h = (p[i + 1][0] - p[i][0]) / 3; out += `C${F(p[i][0] + h)},${F(p[i][1] + m[i] * h)} ${F(p[i + 1][0] - h)},${F(p[i + 1][1] - m[i + 1] * h)} ${F(p[i + 1][0])},${F(p[i + 1][1])}`; }
  return out;
}
/** [[x, …]] cut wherever two neighbours are further apart than `gap`: no line across hours nobody measured. */
export function runs(p, gap) { const out = []; for (const q of p) { const l = out[out.length - 1]; if (l && q[0] - l[l.length - 1][0] <= gap) l.push(q); else out.push([q]); } return out; }
const line = (p, gap, color, w = 2) => { const r = runs(p, gap), one = r.filter((x) => x.length === 1).flat(); return `<path class="ln" d="${r.map(curve).join("")}" stroke="${color}" stroke-width="${w}"/>${one.length ? dots(one, color, w + 2) : ""}`; };
const dots = (p, color, w = 5, o = 1) => (p.length ? `<path class="ln" d="${p.map(([x, y]) => `M${F(x)},${F(y)}h.01`).join("")}" stroke="${color}" stroke-width="${w}" opacity="${o}"/>` : "");
const plot = (body, cls = "") => `<svg class="pl ${cls}" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${body}</svg>`;
const domain = (vals, least) => { const lo = Math.min(...vals), hi = Math.max(...vals), pad = Math.max((hi - lo) * 0.12, (least - (hi - lo)) / 2, 0.01); return [lo - pad, hi + pad]; };
const pctOf = (x) => `${(x / 10).toFixed(2)}%`;
/** One line of a page: name and value, the drawing, a word beside it. */
const row = ({ key, name, value, unit = "", body, a = "", b = "", color, cls = "", xp }) => `<button type="button" class="vr ${cls}" ${key ? `data-open="${key}"` : "disabled"}>
  <span class="vr-n"><em><i style="background:${color}"></i>${name}${xp ? '<span class="xp">exp</span>' : ""}</em><b>${value}${unit ? `<small>${unit}</small>` : ""}</b></span><span class="vr-c">${body}</span><span class="vr-s">${a ? `<b>${a}</b>` : ""}${b}</span></button>`;
const head = (title, side) => `<div class="vw-h"><h2>${title}</h2><span>${side}</span></div>`;
const page = (cls, left, right) => `<div class="vw ${cls}"><section class="vw-l">${left}</section><section class="vw-r">${right}</section></div>`;
const nothing = (title, words) => `<div class="vw-none"><b>${title}</b><p>${words}</p></div>`;

// ---------- live ----------
const at = (m) => { const d = new Date(m * MIN); return d.getHours() * 60 + d.getMinutes(); };
const dayWord = (m, now) => { const a = new Date(m * MIN), b = new Date(now * MIN), n = r0((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5); return n === 0 ? "" : n === 1 ? "yesterday " : `${MON[a.getMonth()]} ${a.getDate()}, `; };
/** Since when the band has been off the wrist, as far as the last sync tells: {m, off}. off = false: it was on, the news just ends there. */
export function wornUntil(R, band, now) {
  if (R?.worn == null || now - R.worn < 25) return null;
  const sync = band?.last_sync ? toMs(band.last_sync) / MIN : null;
  return { m: R.worn, off: sync != null && sync - R.worn >= 20 };
}
function liveRows(R, a, b) {
  const x = sc(a, b, 0, 1000), inW = (l) => l.filter((r) => r[0] >= a && r[0] <= b), T = D.T, out = [], night = R.sleep.filter(([p, q]) => q > a && p < b);
  const shade = night.map(([p, q]) => `<rect class="nt" x="${F(x(Math.max(p, a)))}" width="${F(x(Math.min(q, b)) - x(Math.max(p, a)))}" y="-20" height="140"/>`).join("");
  const spot = (o) => {
    const l = inW(o.list).map(([m, v]) => [m, o.conv ? o.conv(v) : v]); if (!l.length) return;
    const vals = l.map((r) => r[1]), [lo, hi] = o.dom ?? domain(vals, o.least), y = sc(lo, hi, 96, 4), p = l.map(([m, v]) => [x(m), y(v)]), end = p[p.length - 1], c = css(o.color);
    out.push(row({ ...o, color: c, value: o.f(vals[vals.length - 1]), body: plot(shade + line(p, x(a + o.gap), c, 1.8) + (o.dots ? dots(p, c, 4.5) : "") + dots([end], c, 8)), ...o.side(vals) }));
  };
  const h = inW(R.hr);
  if (h.length) {
    const c = css("--heart"), lo = Math.min(...h.map((r) => r[2])), hi = Math.max(...h.map((r) => r[3])), y = sc(lo - 2, hi + 2, 97, 3), mid = h.map((r) => [x(r[0] + 2.5), y(r[1])]);
    const band = runs(h.map((r) => [x(r[0] + 2.5), y(r[3]), y(r[2])]), x(a + 20)).filter((r) => r.length > 1).map((r) => `<path d="M${r.map((p) => `${F(p[0])},${F(p[1])}`).join("L")}L${[...r].reverse().map((p) => `${F(p[0])},${F(p[2])}`).join("L")}Z" fill="${c}" opacity=".16"/>`).join("");
    out.push(row({ key: "hrday", name: "Heart rate", value: r0(T?.hrNow?.bpm ?? h[h.length - 1][1]), unit: "bpm", color: c, cls: "tall", body: plot(shade + band + line(mid, x(a + 20), c, 1.8) + dots([mid[mid.length - 1]], c, 8)), a: `${r0(lo)}–${r0(hi)}`, b: "low to high" }));
  }
  const s = inW(R.steps);
  if (s.length) { const c = css("--steps"), y = sc(0, Math.max(...s.map((r) => r[1])), 100, 6); out.push(row({ key: "steps", name: "Steps today", value: (T?.steps ?? 0).toLocaleString(), color: c, body: plot(`${shade}<path class="bars" d="${s.map(([m, v]) => `M${F(x(m + 15))},100V${F(y(v))}`).join("")}" stroke="${c}"/>`), a: D.goal.toLocaleString(), b: "goal" })); }
  const u = T?.usualTempNow, tl = R.temp[R.temp.length - 1]?.[0], hour = tl != null ? median(R.temp.filter((r) => r[0] > tl - 60).map((r) => r[1])) : null; // one reading alone jumps by degrees
  spot({ key: "spo2d", name: "Oxygen", unit: "%", color: "--spo2", list: R.spo2, gap: 45, dom: [Math.min(91, ...R.spo2.map((r) => r[1])) - 1, 100.5], f: (v) => r0(v), side: (v) => ({ a: `${Math.min(...v)}%`, b: "lowest" }) });
  spot({ key: "tempd", name: "Skin temperature", unit: tUnit(), color: "--temp", list: R.temp, gap: 45, conv: tempC, least: tDelta(2), f: (v) => v.toFixed(1), side: (v) => (u != null && hour != null ? { a: `${sign(tDelta(hour - u))}°`, b: "vs usual" } : { a: `${Math.min(...v).toFixed(0)}–${Math.max(...v).toFixed(0)}°`, b: "low to high" }) });
  spot({ key: "hrvd", name: "HRV", unit: "ms", color: "--hrv", list: R.hrv, gap: 100, least: 12, dots: R.hrv.length < 60, f: (v) => r0(v), side: (v) => ({ a: `${r0(median(v))} ms`, b: "typical" }) });
  spot({ key: "breathd", name: "Breathing", unit: "/min", color: "--breath", list: R.br, gap: 150, least: 4, dots: R.br.length < 60, f: (v) => v.toFixed(1), side: (v) => ({ a: median(v).toFixed(1), b: "typical" }) });
  spot({ key: "stressd", name: "Stress", xp: true, color: "--watch", list: R.stress, gap: 100, least: 20, dots: R.stress.length < 60, f: (v) => r0(v), side: (v) => ({ a: `${r0(median(v))}`, b: "typical" }) });
  return { out, x, night };
}
export function live(ctx, own = {}) {
  const T = D.T, R = ctx.recent, now = Math.floor(Date.now() / MIN), rec = D.latest.rec, p = r0((100 * (T?.steps ?? 0)) / D.goal), stop = wornUntil(R, D.band, now);
  let [h1, why] = dayWords();
  const today = T?.hasData, off = stop?.off && now - stop.m >= 45;
  if (off) { h1 = `The band came off ${dayWord(stop.m, now)}at ${ampm(at(stop.m))}.`; why = today ? `${T.steps.toLocaleString()} steps until then. Readings carry on once it's back on your wrist and has synced.` : "Readings carry on once it's back on your wrist and has synced."; }
  const left = `${gauge({ value: Math.min(100, p), count: p, label: "Activity", big: `${p}<small>%</small>`, verdict: today ? `${T.steps.toLocaleString()} steps` : "Nothing yet today", vcolor: css("--ink2"), cap: `of ${D.goal.toLocaleString()} today`, color: css("--act"), color2: css("--act2"), open: "activity", tick: own.tick })}
    <div class="minis">${mini("recovery", ringSvg(rec != null ? rec / 100 : D.latest.recNights / D.latest.recNeed, rec != null ? css(`--${stateOf(rec)}`) : css("--ink3")), "Recovery", rec ?? "—", rec != null ? (rec >= 67 ? "recovered" : rec >= 50 ? "steady" : "take it easy") : `night ${Math.min(D.latest.recNights + 1, D.latest.recNeed)} of ${D.latest.recNeed}`, "from last night")}
    ${mini("mvpa", ringSvg(D.week / 150, css("--act")), "Brisk", `${D.week}<small> min</small>`, "of 150 a week", today ? `${T.mvpa} min today` : "")}</div>
    <p class="vw-say">${h1}<span>${why}</span></p>`;
  if (!R || !R.end) return page("live", left, nothing("No readings yet", "They appear here by themselves after the band syncs."));
  const b = now - R.end < 16 * 60 ? now : R.end, a = b - 1440, { out, x, night } = liveRows(R, a, b);
  if (own.row) out.push(own.row);
  const ticks = []; for (let m = Math.ceil(a / 60) * 60; m < b; m += 60) if (at(m) % 240 === 0) ticks.push(m);
  const gap = stop && b === now && now - stop.m >= 90 ? `<div class="vw-off" style="left:${pctOf(x(stop.m))}"><span>${stop.off ? "Not worn" : "Not synced"}<br>since ${ampm(at(stop.m))}</span></div>` : "";
  const right = `${head(b === now ? "Last 24 hours" : `24 hours to ${dname(new Date(b * MIN))}`, night.length ? `<i class="moon"></i>asleep ${night.map(([p2, q]) => `${clock(at(p2))}–${ampm(at(q))}`).slice(-1)}` : "")}
    <div class="vrs">${out.join("")}<div class="vw-over">${gap}</div></div>
    <div class="vw-x"><span></span><div>${ticks.map((m) => `<em style="left:${pctOf(x(m))}">${hr12(at(m) / 60).replace(/([ap])$/, (z) => (z === "a" ? " AM" : " PM"))}</em>`).join("")}</div><span></span></div>`;
  return page("live", left, right);
}

// ---------- sleep ----------
const STAGE = [[4, "Awake", "--awake", "waso"], [3, "REM", "--rem", "rem"], [2, "Light", "--light", "light"], [1, "Deep", "--deep", "deep"]];
function nightRows(h, nt) {
  const x = sc(0, nt.N, 0, 1000), out = [], vs = (k, f, unit = "") => { const u = usualOf(k); return u == null ? {} : { a: `${f(u)}${unit}`, b: "usual" }; };
  if (nt.stages) {
    const lane = { 4: 12, 3: 37, 2: 62, 1: 87 }, seg = { 1: "", 2: "", 3: "", 4: "" }; let joins = "", from = 0;
    for (let i = 1; i <= nt.stages.length; i++) if (i === nt.stages.length || nt.stages[i] !== nt.stages[from]) { const s = nt.stages[from]; seg[s] += `M${F(x(from))},${lane[s]}H${F(Math.max(x(i), x(from) + 1.5))}`; if (i < nt.stages.length) joins += `M${F(x(i))},${lane[s]}V${lane[nt.stages[i]]}`; from = i; }
    out.push(`<button type="button" class="vr stages" data-open="sleep"><span class="vr-n lanes">${STAGE.map(([, n, c, k]) => `<em><i style="background:${css(c)}"></i>${n}<b>${h[k] != null ? short(h[k]) : "—"}</b></em>`).join("")}</span><span class="vr-c">${plot(`<path class="ln" d="${joins}" stroke="${css("--ink3")}" stroke-width="1" opacity=".35"/>${STAGE.map(([s, , c]) => `<path class="stg" d="${seg[s]}" stroke="${css(c)}"/>`).join("")}`)}</span><span class="vr-s"><b>${h.efficiency != null ? `${r0(h.efficiency)}%` : ""}</b>${h.efficiency != null ? "of the time asleep" : ""}</span></button>`);
  }
  const hv = []; for (let i = 0; i < nt.N; i += 5) { const w = nt.hr.slice(i, i + 5).filter((v) => v != null); if (w.length) hv.push([i + 2.5, mean(w)]); }
  if (hv.length > 1) { const c = css("--heart"), [lo, hi] = domain(hv.map((r) => r[1]), 12), y = sc(lo, hi, 96, 4), p = hv.map(([m, v]) => [x(m), y(v)]), low = hv.reduce((a, r) => (r[1] < a[1] ? r : a)); out.push(row({ key: "rhr", name: "Resting heart rate", value: h.rhr != null ? r0(h.rhr) : r0(low[1]), unit: "bpm", color: c, body: plot(line(p, x(20), c, 1.8) + dots([[x(low[0]), y(low[1])]], c, 8)), ...vs("rhr", r0) })); }
  const spot = (o) => {
    if (!o.list.length || o.value == null) return; const c = css(o.color), vals = o.list.map((r) => r[1]), [lo, hi] = o.dom ?? domain(vals, o.least), y = sc(lo, hi, 96, 4), p = o.list.map(([m, v]) => [x(m), y(v)]);
    out.push(row({ ...o, color: c, body: plot(line(p, x(o.gap), c, 1.8) + (o.dots ? dots(p, c, 5) : "")) }));
  };
  spot({ key: "hrv", name: "HRV", unit: "ms", color: "--hrv", list: nt.good.filter((b) => b.rmssd != null).map((b) => [b.m, b.rmssd]), gap: 100, least: 12, dots: true, value: h.hrv != null ? r0(h.hrv) : null, ...vs("hrv", r0) });
  spot({ key: "breath", name: "Breathing", unit: "/min", color: "--breath", list: nt.good.filter((b) => b.br != null).map((b) => [b.m, b.br]), gap: 130, least: 4, dots: true, value: h.br?.toFixed(1), ...vs("br", (v) => v.toFixed(1)) });
  spot({ key: "spo2", name: "Lowest oxygen", unit: "%", color: "--spo2", list: nt.spo2.map((r) => [r.m, r.pct]), gap: 45, dom: [Math.min(91, h.spo2Min ?? 99) - 1, 100.5], value: h.spo2Min, ...vs("spo2Min", r0, "%") });
  const ut = usualOf("tempC");
  spot({ key: "temp", name: "Skin temperature", unit: tUnit(), color: "--temp", list: nt.temp.map((r) => [r.m, tempC(r.c)]), gap: 45, least: tDelta(1.5), value: h.tempC != null ? tempC(h.tempC).toFixed(1) : null, ...(ut != null && h.tempC != null ? { a: `${sign(tDelta(h.tempC - ut))}°`, b: "vs usual" } : {}) });
  return out;
}
/** The last three weeks as bars (hours asleep), each a way to that night. A night without a record is an empty place, not a gap closed up. */
function nights() {
  const from = Math.max(0, D.L - 20), list = D.hist.slice(from), top = Math.max(9, ...list.map((h) => h.sleepH ?? 0));
  return `<div class="vn" role="group" aria-label="Choose a night">${list.map((h, k) => { const i = from + k, has = h.hasNight; return `<button type="button" ${has ? `data-night="${i}"` : "disabled"} class="${i === D.i ? "on" : ""}" aria-label="${nightName(h)} ${h.d.getDate()}${h.sleepH != null ? `, ${hm(h.sleepH)}` : ""}"><u><i style="height:${h.sleepH != null ? r0((100 * h.sleepH) / top) : 0}%"></i></u><b>${h.d.getDate()}</b><span>${DAYS[h.d.getDay()][0]}</span></button>`; }).join("")}</div>`;
}
export function sleep(ctx, own = {}) {
  const h = D.last, ur = usualRange(D.H.slice(0, -1).map((z) => z.rec)), rng = ur && [r0(ur.lo), r0(ur.hi)];
  if (!h || !D.nights.length) return page("sleep", "", nothing("No nights yet", "Wear the band to bed; the night shows up here after its next sync."));
  let [h1, why] = nightWords(); const missing = st.sel == null && D.i !== D.L ? D.hist[D.L] : null, dr = (h.deep ?? 0) + (h.rem ?? 0);
  if (missing) { h1 = "Last night wasn't recorded."; why = `This is ${nightName(h)}, the newest night there is.`; }
  const g = h.rec != null ? gauge({ value: h.rec, count: h.rec, label: "Recovery", big: `${h.rec}`, verdict: h.rec >= 67 ? "Recovered" : h.rec >= 50 ? "Steady" : "Take it easy", color: css("--state"), open: "recovery", range: rng, cap: rng ? `your usual ${rng[0]}–${Math.min(100, rng[1])}` : "against your own nights" })
    : gauge({ value: (100 * Math.min(h.recNights, h.recNeed)) / h.recNeed, label: "Recovery", big: "—", verdict: `Night ${Math.min(h.recNights + 1, h.recNeed)} of ${h.recNeed}`, vcolor: css("--ink2"), color: css("--ink3"), open: "recovery", cap: "needs five nights of heart rate", building: true });
  const left = `${own.strip ? nights() : ""}${g}<div class="minis">${mini("sleep", sleepClock(), "Asleep", h.hasSleep ? hm(h.sleepH).replace(/([hm])/g, "<small>$1</small>") : "—", h.hasSleep ? `${clock(h.onset)}–${clock(h.wake)}` : "no sleep record", h.sleepScore != null ? `score ${h.sleepScore}` : "")}
    ${mini("sleep", stagesDonut(), "Deep + REM", h.hasSleep && dr ? hm(dr / 60).replace(/([hm])/g, "<small>$1</small>") : "—", h.hasSleep && h.sleepH && dr ? `${r0((100 * dr) / (h.sleepH * 60))}% of sleep` : "", "wrist estimate")}</div>
    <p class="vw-say">${h1}<span>${why}</span></p>${own.ask ?? ""}`;
  const nt = D.nt, out = nt ? nightRows(h, nt) : [], ticks = [];
  if (nt) for (let t = Math.ceil(nt.onsetMin / 60) * 60; t < nt.onsetMin + nt.N; t += 60) if ((nt.N < 420 || (t / 60) % 2 === 0)) ticks.push(t);
  const right = `${head(`${nightName(h)}`, `${nightDates(h)}${nt ? ` · ${ampm(nt.onsetMin)} to ${ampm(nt.onsetMin + nt.N)}` : ""}`)}
    ${out.length ? `<div class="vrs">${out.join("")}</div><div class="vw-x"><span></span><div>${ticks.map((t) => `<em style="left:${pctOf(((t - nt.onsetMin) / nt.N) * 1000)}">${ampm(t).replace(":00", "")}</em>`).join("")}</div><span></span></div>` : nothing("No detail for this night", "The band kept the night's totals only.")}
    ${own.strip ? "" : nights()}`;
  return page("sleep", left, right);
}

// ---------- trends ----------
const hours = (v) => hm(v), perMin = (v, d = 1) => sign(v, d);
/** One chart each. day: a daytime number (today is left out: it isn't over). th: the smallest change worth a colour. */
export const LINES = [
  { k: "sleepH", key: "sleep", name: "Sleep", color: "--sleep", f: hours, d: (v) => `${sign(v * 60, 0)} min`, th: 10 / 60, better: 1, least: 2 },
  { k: "rec", key: "recovery", name: "Recovery", color: "--good", f: (v) => v.toFixed(0), unit: "of 100", d: (v) => sign(v, 0), th: 3, better: 1, least: 20 },
  { k: "rhr", key: "rhr", name: "Resting heart rate", color: "--heart", f: (v) => v.toFixed(0), unit: "bpm", d: (v) => `${perMin(v)} bpm`, th: 1, better: -1, least: 8 },
  { k: "hrv", key: "hrv", name: "Overnight HRV", color: "--hrv", f: (v) => v.toFixed(0), unit: "ms", d: (v) => `${perMin(v)} ms`, th: 2, better: 1, least: 12 },
  { k: "steps", key: "steps", day: true, name: "Steps a day", color: "--steps", f: (v) => r0(v).toLocaleString(), d: (v, b) => `${sign((100 * v) / (b || 1), 0)}%`, th: 0.05, rel: true, better: 1, least: 2000 },
  { k: "mvpa", key: "mvpa", day: true, name: "Brisk minutes a day", color: "--act", f: (v) => v.toFixed(0), unit: "min", d: (v) => `${sign(v, 0)} min`, th: 3, better: 1, least: 10 },
  { k: "mid", key: "timing", name: "Middle of the night", color: "--sleep2", f: (v) => ampm(v), d: (v) => `${r0(Math.abs(v))} min ${v >= 0 ? "later" : "earlier"}`, th: 1e9, better: 0, least: 90, range: (v) => clock(v) },
  { k: "sri7", key: "sri", name: "Regular bedtimes", color: "--sleep2", f: (v) => v.toFixed(0), unit: "of 100", d: (v) => sign(v, 0), th: 4, better: 1, least: 15 },
  { k: "br", key: "breath", name: "Breathing asleep", color: "--breath", f: (v) => v.toFixed(1), unit: "/min", d: (v) => perMin(v), th: 1e9, better: 0, least: 3 },
  { k: "tempC", key: "temp", name: "Skin temperature asleep", color: "--temp", get: (h) => (h.tempC == null ? null : tempC(h.tempC)), f: (v) => v.toFixed(1), get unit() { return tUnit(); }, d: (v) => `${sign(v)}°`, th: 1e9, better: 0, least: 2 },
  { k: "spo2Min", key: "spo2", name: "Lowest oxygen asleep", color: "--spo2", f: (v) => v.toFixed(0), unit: "%", d: (v) => `${perMin(v)}%`, th: 1e9, better: 0, least: 6 },
  { k: "dayHr", key: "hrday", day: true, name: "Daytime heart rate", color: "--heart", f: (v) => v.toFixed(0), unit: "bpm", d: (v) => `${perMin(v)} bpm`, th: 1e9, better: 0, least: 10 },
];
const WINDOWS = [[14, "2 weeks"], [30, "Month"], [90, "3 months"], [365, "Year"]];
/** Only windows that show something the shorter one doesn't. */
export const windows = (days) => WINDOWS.filter((_, i) => i === 0 || days > WINDOWS[i - 1][0]);
/** This week's average against the week before, the same way for every line: at least 4 values in each. */
export function lineOf(L, hist, span) {
  const get = L.get ?? ((h) => h[L.k]), end = hist.length - (L.day ? 1 : 0), all = hist.slice(Math.max(0, end - span), end), pts = all.map((h, i) => [i, get(h)]).filter((p) => p[1] != null);
  const wk = (a, b) => hist.slice(Math.max(0, end - b), end - a).map(get).filter((v) => v != null), cur = wk(0, 7), prev = wk(7, 14);
  const now = cur.length ? mean(cur) : null, delta = cur.length >= 4 && prev.length >= 4 ? now - mean(prev) : null, big = delta != null && L.better && Math.abs(L.rel ? delta / (mean(prev) || 1) : delta) >= L.th;
  // the line is the average of the last seven days, once seven days hold at least four; before two weeks, the days themselves
  const roll = pts.length >= 14 ? pts.map(([i]) => { const w = pts.filter((p) => p[0] > i - 7 && p[0] <= i).map((p) => p[1]); return w.length >= 4 ? [i, mean(w)] : null; }).filter(Boolean) : pts;
  const u = usualRange(hist.slice(0, -1).map(get)), usual = u && [u.lo, u.hi]; // the same one its own page shows
  return { all, pts, roll, now, prev: prev.length ? mean(prev) : null, delta, tone: !big ? "" : delta * L.better > 0 ? "up" : "dn", usual };
}
function cell(L, span) {
  const S = lineOf(L, D.hist, span), c = css(L.color); if (S.pts.length < 2 || S.now == null) return "";
  const v = S.pts.map((p) => p[1]), [lo, hi] = domain(v, L.least), y = sc(lo, hi, 95, 5), x = sc(0, Math.max(1, S.all.length - 1), 8, 992), P = (l) => l.map(([i, q]) => [x(i), y(q)]), end = P(S.roll).pop() ?? P(S.pts).pop();
  const u = S.usual && `<rect x="0" width="1000" y="${F(y(Math.min(hi, S.usual[1])))}" height="${F(y(Math.max(lo, S.usual[0])) - y(Math.min(hi, S.usual[1])))}" fill="${c}" opacity=".09"/>`, day = (h) => `${MON[h.d.getMonth()]} ${h.d.getDate()}`, rf = L.range ?? L.f, n = S.all.length;
  return `<button type="button" class="vt" data-open="${L.key}" data-openview="time"><span class="vt-n">${L.name}</span><span class="vt-v"><b>${L.f(S.now)}</b>${L.unit ? `<small>${L.unit}</small>` : ""}<em class="${S.tone}">${S.delta != null ? L.d(S.delta, S.prev) : ""}</em></span>
    ${plot(`${u ?? ""}${dots(P(S.pts), c, 4.5, 0.45)}${line(P(S.roll), x(3.1) - x(0), c, 2.2)}${end ? dots([end], c, 8) : ""}`)}
    <span class="vt-x"><i>${day(S.all[0])}</i>${S.usual ? `<i>usual ${rf(S.usual[0])}–${rf(S.usual[1])}</i>` : ""}<i>${L.day ? "yesterday" : "last night"}</i></span></button>`;
}
/** What moved this week, from the very numbers under it. */
function weekSays() {
  const all = LINES.map((L) => ({ L, S: lineOf(L, D.hist, 28) })), moved = all.filter((r) => r.S.tone), names = moved.map(({ L, S }) => `${L.name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())} ${L.d(S.delta, S.prev)}`);
  if (!all.some((r) => r.S.delta != null)) return "The week-by-week comparison starts after two weeks.";
  if (!moved.length) return "A steady week. <span>Nothing moved more than it does from one week to the next.</span>";
  return `This week: ${names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0]}. <span>The rest held steady against the week before.</span>`;
}
const TWICE = /^(Sleep regularity|Resting heart rate trend|Lowest oxygen|Heart rate by sleep stage)/; // already a line above, or on Sleep
export function trendsView(ctx, own = {}) {
  const have = D.hist.filter((h) => h.hasNight || h.steps != null || h.stepsSeen != null), days = have.length ? r0((D.hist[D.L].d - have[0].d) / 864e5) + 1 : 0, opts = windows(days), span = opts.some(([d]) => d === +st.tagg) ? +st.tagg : opts[opts.length - 1][0];
  if (days < 3) return `<div class="vw one">${nothing("Lines need a few days", "They start by themselves once there are three.")}${own.more ?? ""}</div>`;
  const by = topicRows(), first = own.watch && by.watch?.ready ? by.watch : null, more = ["sleep", "heart", "activity", "body"].flatMap((k) => by[k] ?? []).filter((r) => r.ready && r !== first && !TWICE.test(r.label ?? "")).map((r) => r.html);
  return `<div class="vw one trends"><div class="vw-top"><p class="vw-say">${weekSays()}</p>${opts.length > 1 ? `<div class="vseg" role="group" aria-label="How far back">${opts.map(([d, l]) => `<button type="button" data-tagg="${d}" aria-pressed="${d === span}">${l}</button>`).join("")}</div>` : ""}</div>
    ${first ? `<div class="vw-first">${first.html}</div>` : ""}<div class="vts">${(own.lines ?? LINES).map((L) => cell(L, Math.min(span, days))).join("")}</div>
    ${more.length ? `${head("Slower readings", "tap one for what it means")}<div class="vw-more">${more.join("")}</div>` : ""}${own.more ?? ""}<p class="vw-foot">Numbers are this week's average, the change is against the week before.</p></div>`;
}
