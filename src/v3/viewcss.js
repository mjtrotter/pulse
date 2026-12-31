// The look of the open pages (v3/viewui.js) and what the phone adds to it. Loaded by app.js.
export const PAGES = `
:root { --hair: color-mix(in srgb, var(--ink) 9%, transparent); }
/* two parts side by side, held together by space alone */
.vw { display: grid; grid-template-columns: 348px minmax(0, 1fr); column-gap: 64px; align-items: start; animation: vwin .32s cubic-bezier(.2,.7,.2,1); }
.vw.one { display: block; }
.still .vw { animation: none; }
@keyframes vwin { from { opacity: 0; transform: translateY(6px); } }
.vw-l { display: flex; flex-direction: column; align-items: center; }
.vw-r { min-width: 0; }
.vw-fresh { align-self: flex-start; margin: 0; min-height: 20px; font-size: 13px; line-height: 20px; color: var(--ink3); }
.vw-fresh::before { content: ""; display: inline-block; width: 7px; height: 7px; margin: 0 8px 1px 0; border-radius: 50%; background: var(--ink3); }
.vw-fresh:empty::before { display: none; }
.vw-fresh[data-tone="good"]::before { background: var(--good); } .vw-fresh[data-tone="old"]::before { background: var(--watch); } .vw-fresh[data-tone="bad"]::before { background: var(--bad); }
.pages .gauge { margin-top: 14px; }
.pages .gauge .big { font-size: 78px; }
.pages .gauge .cap { bottom: 6px; font-size: 13px; }
.pages .minis { margin-top: 4px; padding-top: 0; border-top: 0; column-gap: 8px; }
.pages .mini { gap: 11px; padding: 0; min-height: 84px; }
.pages .mini svg { width: 62px; height: 62px; }
.pages .mini svg text { display: none; }
.pages .mini .t b { font-size: 28px; white-space: nowrap; }
.pages .mini .t b small { font-size: 14px; }
.pages .mini .t span { font-size: 13px; }
.pages .mini .t em { font-size: 13px; letter-spacing: 0; text-transform: none; margin-bottom: 2px; }
.vw-say { margin: 14px 0 0; font-size: 17px; line-height: 1.4; font-weight: 500; text-wrap: pretty; align-self: stretch; }
.vw-say span { display: block; margin-top: 4px; font-size: 14px; font-weight: 400; color: var(--ink2); }

.vw-h { display: flex; justify-content: space-between; align-items: baseline; gap: 20px; min-height: 28px; margin-bottom: 6px; }
.vw-h h2 { margin: 0; font: 600 19px/1.3 "Inter Display", "Inter", sans-serif; letter-spacing: -.02em; }
.vw-h span { font-size: 13px; color: var(--ink2); white-space: nowrap; }
.moon { display: inline-block; width: 9px; height: 9px; margin-right: 6px; border-radius: 50%; background: color-mix(in srgb, var(--sleep) 55%, transparent); }

/* one reading, one line; every line shares the time axis under them */
.vrs { position: relative; --a: 150px; --b: 92px; --g: 18px; }
.vr { display: grid; grid-template-columns: var(--a) minmax(0, 1fr) var(--b); column-gap: var(--g); align-items: center; width: 100%; height: 64px; }
.vw.sleep .vr { height: 57px; } .vw.sleep .vr.stages { height: 98px; }
.vr + .vr { box-shadow: 0 -1px var(--hair); }
.vr.tall { height: 82px; } .vr.stages { height: 104px; }
.vr-n em { display: flex; align-items: center; gap: 7px; font-style: normal; font-size: 13px; color: var(--ink2); white-space: nowrap; }
.vr-n em i, .vt-n i { flex: none; width: 7px; height: 7px; border-radius: 50%; }
.vr-n > b { display: block; margin-top: 1px; font: 300 27px/1.1 "Inter Display", sans-serif; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
.vr-n > b small, .vt-v small { margin-left: 4px; font: 500 13px "Inter", sans-serif; letter-spacing: 0; color: var(--ink3); }
.vr-n.lanes { display: flex; flex-direction: column; justify-content: space-between; height: 100%; padding: 6px 0; }
.vr-n.lanes em b { margin-left: auto; font-weight: 500; color: var(--ink); font-variant-numeric: tabular-nums; }
.vr-c { display: block; height: 100%; padding: 8px 0; min-width: 0; }
.vr-s { text-align: right; font-size: 13px; line-height: 1.3; color: var(--ink3); }
.vr-s b { display: block; font-size: 14px; font-weight: 500; color: var(--ink); font-variant-numeric: tabular-nums; }
.pl { display: block; width: 100%; height: 100%; overflow: visible; }
.pl path { fill: none; } .pl path[fill] { stroke: none; fill: revert-layer; }
.pl .ln, .pl .stg, .pl .bars { vector-effect: non-scaling-stroke; stroke-linecap: round; stroke-linejoin: round; }
.pl .stg { stroke-width: 9px; stroke-linecap: butt; }
.pl .bars { stroke-width: 7px; stroke-linecap: butt; }
.pl .nt { fill: var(--sleep); opacity: .08; }
.vw-over { position: absolute; top: 0; bottom: 0; left: calc(var(--a) + var(--g)); right: calc(var(--b) + var(--g)); pointer-events: none; }
.vw-off { position: absolute; top: 0; bottom: 0; right: 0; display: grid; place-items: center; font-size: 13px; line-height: 1.4; text-align: center; color: var(--ink3); background: linear-gradient(90deg, color-mix(in srgb, var(--ink) 5%, transparent), transparent 60%); }
.vw-x { display: grid; grid-template-columns: 150px minmax(0, 1fr) 92px; column-gap: 18px; height: 22px; }
.vw-x div { position: relative; }
.vw-x em { position: absolute; top: 5px; transform: translateX(-50%); font-style: normal; font-size: 13px; color: var(--ink3); white-space: nowrap; }

/* the last three weeks: a night a bar, and a way to it */
.vn { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); margin-top: 8px; }
.vn button { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; padding: 0; font-size: 13px; color: var(--ink3); }
.vn button:disabled { opacity: .4; }
.vn u { display: flex; align-items: flex-end; width: 10px; height: 36px; margin-bottom: 3px; }
.vn u i { width: 100%; border-radius: 4px; background: color-mix(in srgb, var(--sleep) 42%, transparent); }
.vn b { font-weight: 500; color: var(--ink2); font-variant-numeric: tabular-nums; }
.vn .on u i { background: var(--sleep); } .vn .on b { color: var(--ink); font-weight: 700; } .vn .on span { color: var(--ink); }

/* trends: small charts on one clock */
.vw-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 40px; }
.vw-top .vw-say { margin: 0; max-width: 860px; }
.vw-top .vw-say span { display: inline; font-size: inherit; }
.vseg { display: flex; gap: 22px; flex: none; }
.vseg button { min-height: 44px; margin: -10px 0; font-size: 14px; font-weight: 600; color: var(--ink3); }
.vseg button[aria-pressed="true"] { color: var(--ink); }
.vts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 30px 52px; margin-top: 22px; }
.vt { display: block; min-width: 0; }
.vt-n { display: block; font-size: 14px; color: var(--ink2); }
.vt-v { display: flex; align-items: baseline; white-space: nowrap; }
.vt-v b { font: 300 32px/1.2 "Inter Display", sans-serif; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
.vt-v em { margin-left: auto; font-style: normal; font-size: 13px; font-weight: 500; color: var(--ink2); }
.vt-v em.up { color: var(--good); } .vt-v em.dn { color: var(--bad); }
[data-theme="light"] .vt-v em.up { color: #0b7a57; } [data-theme="light"] .vt-v em.dn { color: #c2333a; }
.vt .pl { height: 74px; margin: 6px 0 7px; }
.vt-x { display: flex; justify-content: space-between; font-size: 13px; color: var(--ink3); }
.vt-x i { font-style: normal; }
.vw.trends .vw-h { margin: 38px 0 4px; }
.vw-more { columns: 2; column-gap: 52px; }
.vw-more .adv-row, .vw-more .adv-row:first-child { break-inside: avoid; border: 0; padding: 4px 0 24px; }
.vw-foot { margin: 26px 0 0; font-size: 13px; color: var(--ink3); }
.vw-none, .viewnone { max-width: 460px; margin: 12vh auto 0; text-align: center; font-size: 15px; color: var(--ink2); }
.vw-none b, .viewnone b { display: block; margin-bottom: 6px; font: 600 21px/1.3 "Inter Display", sans-serif; color: var(--ink); }
.viewnone.soon { opacity: 0; animation: fade .4s ease .7s forwards; }

/* one reading in full, on the same ground */
.pages :is(.modal, .wrap) :is(.card, .ctx):not(.prompt, .inbox, .ob-card) { background: none; border: 0; box-shadow: none; border-radius: 0; padding-left: 0; padding-right: 0; overflow: visible; backdrop-filter: none; -webkit-backdrop-filter: none; }
.pages .modal .m-lbl { margin-top: 2px; font-size: 15px; letter-spacing: 0; text-transform: none; color: var(--ink2); }
.pages .modal .seg { gap: 24px; padding: 0; background: none; border: 0; backdrop-filter: none; -webkit-backdrop-filter: none; }
.pages .modal .seg button { flex: none; padding: 12px 0; font-size: 15px; }
.pages .modal .seg button.on { background: none; box-shadow: none; }
.pages .modal .agg button.on, .pages .modal .agg .ov { background: none; border: 0; }
.pages .modal .stat3 div { background: none; padding-left: 0; }

@media (max-width: 899px) {
  .vw { display: block; }
  .vw-r { margin-top: 30px; }
  .vrs { --a: 124px; --b: 0px; --g: 12px; }
  .vr { grid-template-columns: var(--a) minmax(0, 1fr); } .vr-s { display: none; }
  .vw-over { right: 0; }
  .vw-x { grid-template-columns: 124px minmax(0, 1fr); column-gap: 12px; } .vw-x span:last-child { display: none; }
  .vw-h { flex-wrap: wrap; gap: 0 14px; }
  .pl .bars { stroke-width: 3px; }
  .vw-off { font-size: 12px; }
  .vn button:nth-last-child(n+15) { display: none; }
  .vw-top { display: block; } .vseg { margin-top: 14px; }
  .vts { grid-template-columns: minmax(0, 1fr); gap: 28px; }
  .vw-more { columns: 1; }
}
`;

export const PHONE = `
/* the phone: the same open ground; only what asks for something still stands on a card */
.phone .wrap { max-width: 520px; padding-left: 20px; padding-right: 20px; }
.phone .hd { margin-bottom: 16px; }
.phone :is(.vr, .vt, .vn button) { text-align: left; }
.phone .vw-l { align-items: stretch; }
.phone .gauge { align-self: center; margin-top: 18px; }
.phone .vn { margin: 0 -4px 4px; }
.phone .vn button { min-height: 76px; justify-content: flex-end; }
.phone .vr { grid-template-rows: auto auto; height: auto; min-height: 84px; padding: 9px 0; row-gap: 1px; text-align: left; align-content: center; }
.phone .vr .vr-n { grid-area: 1 / 1; align-self: end; }
.phone .vr .vr-c { grid-area: 1 / 2 / 3 / 3; height: 62px; padding: 6px 0; align-self: center; }
.phone .vr.tall .vr-c { height: 84px; }
.phone .vr .vr-s { display: block; grid-area: 2 / 1; align-self: start; text-align: left; font-size: 12.5px; }
.phone .vr .vr-s b { display: inline; margin-right: 4px; font-size: 12.5px; color: var(--ink2); }
.phone .vr.stages { height: 124px; } .phone .vr.stages .vr-n { grid-area: 1 / 1 / 3 / 2; align-self: stretch; } .phone .vr.stages .vr-c { height: 100%; } .phone .vr.stages .vr-s { display: none; }
.phone .cyc { display: block; width: 100%; height: 100%; }
.phone .vw.live .vw-x em:nth-child(odd):not(:only-child) { display: none; }
.phone .vt { padding: 2px 0; }
.phone .vw-first { margin: 18px 0 26px; padding: 14px 0; border-top: 1px solid var(--hair); border-bottom: 1px solid var(--hair); }
.phone .vw-first .adv-row { border: 0; padding: 0; }
.phone .prompt, .phone .inbox { margin-top: 20px; }
.phone .stack.first { margin: 0 0 8px; } .phone .stack.first > :first-child { margin-top: 0; }

/* Measure, Profile and the detail pages: one part under the other, a hair line between */
.phone .wrap > .card:not(.prompt, .inbox, .ob-card), .phone .modal .inner > .card { padding-top: 6px; padding-bottom: 6px; }
.phone .wrap > .card + .card:not(.prompt, .inbox, .ob-card), .phone .modal .inner > .card + .card { margin-top: 22px; padding-top: 22px; box-shadow: 0 -1px var(--hair); }
.phone :is(.stat3, .stat4, .stat6) div { background: none; border: 0; box-shadow: none; border-radius: 0; padding: 8px 0 4px; }
.phone .labctx { border: 0; border-left: 2px solid var(--line); border-radius: 0; padding: 2px 0 2px 14px; }
.phone .bp-cuff { background: none; border-radius: 0; padding: 14px 0; border-top: 1px solid var(--hair); border-bottom: 1px solid var(--hair); }
.phone .seg:not(.inline) { gap: 24px; padding: 0; background: none; border: 0; box-shadow: none; backdrop-filter: none; -webkit-backdrop-filter: none; }
.phone .seg:not(.inline) button { flex: none; padding: 12px 0; }
.phone .seg:not(.inline) button.on { background: none; box-shadow: none; }
.phone .sec { margin-left: 0; margin-right: 0; }
.phone .unlock { margin-top: 30px; padding-top: 18px; box-shadow: 0 -1px var(--hair); }
.phone .vw-h + .card { padding-top: 0; }
`;
