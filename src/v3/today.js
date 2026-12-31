// The words about today, the questions Pulse has (only when something triggered them) and the pace mark. The Live page itself:
// v3/viewui.js, with the phone's own parts in v3/phoneui.js.
import { median } from "./stats.js?v=20261230205109";
import { paceFrac } from "./drill.js?v=20261230205109";
import { workoutPrompts } from "./daymon.js?v=20261230205109";
import { cycleOn, cyclePromptCard } from "./cycleui.js?v=20261230205109";
import { ampm, cap1, D } from "./kit.js?v=20261230205109";

const usualDays = (k, min = 5) => { const v = D.hist.slice(-29, -1).map((h) => h[k]).filter((x) => x != null); return v.length >= min ? median(v) : null; };

export function headline() {
  const T = D.T, frac = paceFrac(), usualDay = usualDays("steps", 3), usualNow = frac != null && usualDay != null ? usualDay * frac : null;
  const ahead = usualNow != null ? T.steps >= usualNow : null;
  const h1 = T.steps >= D.goal ? "Step goal done." : ahead == null ? (T.steps ? `${(D.goal - T.steps).toLocaleString()} steps to your goal.` : "Nothing recorded yet today.") : ahead ? "A strong day so far." : "A slower day than usual so far.";
  const asOf = T.dataEnd != null && T.now - T.dataEnd > 20 ? `as of ${ampm(T.dataEnd)} (last sync)` : `by ${ampm(T.now)}`;
  const vs = usualNow != null ? `, against about ${usualNow < 1000 ? Math.round(usualNow) : (Math.round(usualNow / 100) * 100).toLocaleString()} on a usual day` : "";
  return [h1, `${T.steps.toLocaleString()} steps ${asOf}${vs}.`];
}
/** Where a usual day would be by now, in percent of the goal: the mark on the ring. */
export function paceTick() {
  const frac = paceFrac(), ud = usualDays("steps", 3);
  return D.T?.hasData && frac != null && ud != null ? Math.min(100, frac * 100 * (ud / D.goal)) : null;
}
export function prompts() {
  let out = "";
  const h = D.latest;
  if (h.hasNight && (h.trig.length || h.checkIn) && !h.asked) out += `<button class="card inbox rise" style="--i:2" data-gonight><i></i><span><b>One question about last night</b><span>${h.trig.length ? `${cap1(h.trig[0].txt)}.` : "A quick check-in."}</span></span><span class="chev">›</span></button>`;
  out += workoutPrompts();
  if (cycleOn()) out += cyclePromptCard();
  return out ? `<div class="stack first">${out}</div>` : "";
}
