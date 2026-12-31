// The words about a night, its two small drawings and the question about it. The Sleep page itself: v3/viewui.js, with the phone's
// own parts in v3/phoneui.js.
import { MIN_USUAL, OTHER, otherTexts, otherKey, TAGS } from "./stats.js?v=20261230205109";
import { expOf } from "./drill.js?v=20261230205109";
import { ampm, arcPath, cap1, css, D, esc, glow, glowDef, hm, isLatest, S, stageColor, st, thatNight, uid, usualOf } from "./kit.js?v=20261230205109";

const ASK = [...TAGS.filter((t) => !t.auto), { key: "sick", label: "Feeling ill" }];

export function sleepClock() {
  const h = D.last, W0 = 74, c = 37, r = 29, toA = (min) => ((min % 720) / 720) * Math.PI * 2 - Math.PI / 2;
  let body = "";
  if (h.hasSleep) { let a0 = toA(h.onset), a1 = toA(h.wake); if (a1 <= a0) a1 += Math.PI * 2; const id = uid("s"); body = `<defs>${glowDef(id, 2.5)}</defs><path class="draw" style="--len:${(r * (a1 - a0)).toFixed(0)}" d="${arcPath(c, c, r, a0, Math.min(a1, a0 + Math.PI * 1.999))}" fill="none" stroke="${css("--sleep")}" stroke-width="7" stroke-linecap="round" ${glow(id)}/>`; }
  const ticks = [0, 3, 6, 9].map((k) => { const a = (k / 12) * Math.PI * 2 - Math.PI / 2; return `<line x1="${c + (r - 11) * Math.cos(a)}" y1="${c + (r - 11) * Math.sin(a)}" x2="${c + (r - 7) * Math.cos(a)}" y2="${c + (r - 7) * Math.sin(a)}" stroke="${css("--ink3")}" stroke-width="1.5" stroke-linecap="round"/>`; }).join("");
  return S(W0, W0, `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${css("--track")}" stroke-width="7"/>${ticks}${body}<text x="${c}" y="${c - r + 17}" text-anchor="middle" class="axis" style="font-size:8.5px">12</text><text x="${c}" y="${c + r - 11}" text-anchor="middle" class="axis" style="font-size:8.5px">6</text>`);
}
export function stagesDonut() {
  const c = 37, r = 29, len = 2 * Math.PI * r, h = D.last, tot = (h.deep ?? 0) + (h.rem ?? 0) + (h.light ?? 0);
  if (!tot) return S(74, 74, `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${css("--track")}" stroke-width="7"/>`);
  let off = 0;
  const segs = [[1, h.deep], [3, h.rem], [2, h.light]].map(([s, v]) => { const l = (v / tot) * len, g = 2.5; const out = `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${stageColor(s)}" stroke-width="7" transform="rotate(-90 ${c} ${c})" stroke-dasharray="${Math.max(0, l - g).toFixed(1)} ${(len - l + g).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" class="fadein" style="--i:${s}"/>`; off += l; return out; }).join("");
  return S(74, 74, `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${css("--track")}" stroke-width="7"/>${segs}`);
}
export function headline() {
  const h = D.last, e = expOf("hrv"), us = usualOf("sleepH");
  if (!h.hasSleep) return [h.rhr != null ? "No sleep record, but the band caught your overnight heart rate." : "No data for this night.", h.rhr != null ? `Resting heart rate ${h.rhr.toFixed(0)} bpm between midnight and 6 AM.` : ""];
  const dMin = us != null ? Math.round((h.sleepH - us) * 60) : null, len = dMin == null ? (h.sleepH >= 7 ? "full" : h.sleepH >= 6 ? "slightly short" : "short") : dMin >= -15 ? "full" : dMin >= -50 ? "slightly short" : "short";
  const restless = (h.waso ?? 0) >= 45;
  const h1 = h.rec == null ? `${cap1(len === "full" ? "a full" : `a ${len}`)} night: ${hm(h.sleepH)} asleep.` : h.rec >= 67 ? `Recovered, after a ${len} night.` : h.rec >= 50 ? `Steady, after a ${len} night.` : `A ${len}${restless ? ", unsettled" : ""} night. Your body is working harder.`;
  const f = [], ur = usualOf("rhr");
  if (dMin != null) f.push([Math.abs(dMin) / 35, `sleep ran ${Math.abs(dMin)} min ${dMin >= 0 ? "over" : "under"} your usual`]);
  if (ur != null && h.rhr != null) { const dR = h.rhr - ur; if (Math.abs(dR) >= 1.5) f.push([Math.abs(dR) / 1.5, `resting HR ${dR > 0 ? "ran" : "came in"} ${Math.abs(dR).toFixed(0)} bpm ${dR > 0 ? "over" : "under"} your usual`]); else f.push([0.5, "resting HR was right at your usual"]); }
  if (e && h.hrv != null) { const inside = h.hrv >= e.lo && h.hrv <= e.hi; f.push([inside ? 0.9 : 2.2, inside ? `HRV landed inside what that much sleep predicts` : `HRV came in ${h.hrv < e.lo ? "below" : "above"} what ${hm(h.sleepH)} of sleep predicts`]); }
  if (h.tdev != null && h.tdev >= 0.2) f.push([1.6, `skin temperature ran warm`]);
  const ub = usualOf("br"); if (ub != null && h.br != null && h.br - ub >= 1) f.push([1.4, `breathing was faster than usual`]);
  if (!f.length) {
    const bits = [h.rhr != null && `resting heart rate ${h.rhr.toFixed(0)} bpm`, h.hrv != null && `overnight HRV ${h.hrv.toFixed(0)} ms`, h.br != null && `breathing ${h.br.toFixed(1)}/min`].filter(Boolean);
    const have = D.H.slice(0, -1).filter((z) => z.hasNight).length;
    return [h1, `${cap1(bits.join(", "))}${bits.length ? ". " : ""}Pulse starts comparing nights with your usual after ${MIN_USUAL} nights (${Math.max(1, MIN_USUAL - have)} to go).`];
  }
  const top = f.sort((a, b) => b[0] - a[0]).slice(0, 2).map((z) => z[1]);
  return [h1, `${cap1(top.join(", and "))}.`];
}
export function prompt() {
  const h = D.last, known = [...ASK.filter((a) => a.key !== "sick" && h.t[a.key]).map((a) => esc(a.label)), ...(h.other ?? []).map(esc), ...(h.sick ? ["Feeling ill"] : [])];
  const auto = h.t.workout && h.lateWorkoutAt != null ? `<span class="auto">Late workout detected · ${ampm(h.lateWorkoutAt)}</span>` : "";
  if (h.asked) return `<div class="noted rise" style="--i:2"><i>✓</i><span>You noted: <b>${known.length ? known.join(" · ") : "nothing unusual"}</b>${h.answer?.via === "checkin" ? "<em>check-in</em>" : ""}</span><button class="link" data-undo="${esc(h.date)}">Change</button>${auto}</div>`;
  if (!h.trig.length && !h.checkIn) return auto ? `<div class="noted rise" style="--i:2">${auto}</div>` : "";
  const reasons = h.trig.map((t) => t.txt);
  const txt = reasons.length ? `${cap1(thatNight())}, ${reasons.length > 1 ? `${reasons.slice(0, -1).join(", ")} and ${reasons[reasons.length - 1]}` : reasons[0]}. Anything that might explain it?`
    : `A quick check-in about ${thatNight()}. Pulse asks on a few ordinary nights too, so it can tell what really moves your numbers.`;
  const dr = st.draft;
  // Typed "Other" texts: this draft's first, then ones used before (one tap, so the spelling matches exactly).
  const typed = [...dr].filter((k) => k.startsWith(OTHER)).map((k) => k.slice(OTHER.length));
  const others = [...new Set([...typed, ...otherTexts(D.hist).slice(0, 6)])];
  return `<div class="card prompt rise" style="--i:2" id="prompt"><p>${txt}</p>
    <div class="chips">${ASK.map((t) => `<button class="chip ${dr.has(t.key) ? "on" : ""}" data-draft="${t.key}">${t.label}</button>`).join("")}${others.map((t) => `<button class="chip ${dr.has(otherKey(t)) ? "on" : ""}" data-draft="${esc(otherKey(t))}">${esc(t)}</button>`).join("")}</div>
    <form class="other" data-form="other" autocomplete="off"><input name="other" type="text" maxlength="40" placeholder="Other: type anything (e.g. spicy dinner)" aria-label="Other" enterkeyhint="done"><button class="chip" type="submit">Add</button></form>
    <div class="p-act"><button class="chip ghost" data-answer="none">Nothing unusual</button><button class="chip solid" data-answer="save" ${dr.size ? "" : "disabled"}>Save</button></div>${auto ? `<div class="p-auto">${auto}</div>` : ""}</div>`;
}
