// The phone's Live, Sleep and Trends: the open pages of v3/viewui.js, with what only a phone has: the sync chip, Pulse's questions,
// the cycle, the changes you logged, and what still needs more days.
import { LINES, lineOf, live, sleep, trendsView } from "./viewui.js?v=20261230205109";
import { paceTick, prompts } from "./today.js?v=20261230205109";
import { prompt } from "./night.js?v=20261230205109";
import { topicRows } from "./advanced.js?v=20261230205109";
import { beforeAfterCard } from "./riskui.js?v=20261230205109";
import { cycleLine, cycleOn, cyclePromptCard } from "./cycleui.js?v=20261230205109";
import { D, empty, FULLDAY, header, isLatest, MON, nightDates, sign, syncChip } from "./kit.js?v=20261230205109";

export function phoneLive(ctx) {
  const d = D.latest.d, head = header(`${FULLDAY[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`, "Live", syncChip(ctx)), cycle = cycleOn() ? cycleLine() : "";
  if (!D.T?.hasData && !D.hist.some((h) => h.hasNight || h.steps)) {
    return `${head}${cycleOn() ? `<div class="stack first">${cyclePromptCard()}</div>` : ""}${empty("No readings yet", ctx.band?.connected ? "Your band is connected. Readings appear after it records a little data; wear it and sync again in a while." : "Tap Connect above to pair your band. After it's been on your wrist for a bit, sync to see your day here.")}${cycle ? `<div class="vrs">${cycle}</div>` : ""}`;
  }
  return `${head}${prompts()}${live(ctx, { tick: paceTick(), row: cycle })}`;
}

export function phoneSleep(ctx) {
  if (!D.nights.length) return `${header("Last night", "Sleep", syncChip(ctx))}${empty("No nights yet", "Wear the band to bed and open Pulse in the morning with the band nearby. Last night's sleep, heart rate, HRV and oxygen appear here.")}`;
  const h = D.last, newest = D.nights[D.nights.length - 1];
  const right = isLatest() || D.i === newest ? syncChip(ctx) : `<button class="hchip btn" data-night="${newest}"><span>Latest ›</span></button>`;
  return `${header(isLatest() ? "Last night" : nightDates(h), "Sleep", right)}${sleep(ctx, { strip: true, ask: prompt() })}`;
}

/** The lines, and light activity after the brisk minutes. */
const at = LINES.findIndex((L) => L.key === "mvpa") + 1;
const LIGHT = { k: "lightAct", key: "light", day: true, name: "Light minutes a day", color: "--act2", f: (v) => v.toFixed(0), unit: "min", d: (v) => `${sign(v, 0)} min`, th: 1e9, better: 0, least: 20 };
const lines = [...LINES.slice(0, at), LIGHT, ...LINES.slice(at)];
/** What still needs more days, folded away. */
function unlocks() {
  const by = topicRows(), rows = ["sleep", "heart", "activity", "body"].flatMap((k) => by[k] ?? []).filter((r) => !r.ready).map((r) => [r.label, r.need]);
  const waiting = lines.filter((L) => { const S = lineOf(L, D.hist, 28); return S.pts.length < 2 || S.now == null; }).map((L) => L.name);
  if (waiting.length) rows.push([`Lines: ${waiting.join(", ")}`, "Each line appears once there are a few days of data."]);
  return rows.length ? `<details class="card unlock"><summary><b>${rows.length} more start${rows.length === 1 ? "s" : ""} with more data</b><span class="chev">›</span></summary>${rows.map(([l, n]) => `<div class="ul-row"><span>${l}</span></div><p class="note">${n}</p>`).join("")}</details>` : "";
}
export function phoneTrends(ctx) {
  return `${header("Week by week", "Trends", syncChip(ctx))}${trendsView(ctx, { lines, watch: true, more: `<div class="vw-h"><h2>Changes you logged</h2><span>before and after</span></div>${beforeAfterCard()}${unlocks()}` })}`;
}
