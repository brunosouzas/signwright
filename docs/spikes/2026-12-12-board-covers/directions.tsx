import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { writeFileSync } from "node:fs";
import { Application, Caller, COLORS as c, DeadLetterQueue, Door, ExternalSystem, Memory, Message, Queue, StateSign, Switch, Trace } from "../../../src/brand/circuit/index.ts";
const W = 960, H = 504;
const sig = (fill: string) => (<g transform="translate(892 440) scale(1.1)"><path d="M5.5 8.556 V20.8 A9.9 9.9 0 1 0 10.5 12.198 V8.556 A4.85 4.85 0 0 1 5.5 8.556 Z M10.5 20.8 A4.9 4.9 0 1 1 20.3 20.8 A4.9 4.9 0 1 1 10.5 20.8 Z" fill={fill} fillRule="evenodd" /><circle cx="8" cy="4.4" r="3.35" fill={fill} /></g>);
const sans = "IBM Plex Sans", mono = "IBM Plex Mono";
const T = ({ x, y, s = 26, f = mono, fill = c.text, a = "middle", children }: any) => <text x={x} y={y} fontSize={s} fontWeight="700" fontFamily={f} fill={fill} textAnchor={a}>{children}</text>;
const P = ({ d, w = 7, s = c.lit, f = "none" }: any) => <path d={d} fill={f} stroke={s} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const Via = ({ x, y, r = 11, fill = c.white, s = c.ink, w = 5 }: any) => <circle cx={x} cy={y} r={r} fill={fill} stroke={s} strokeWidth={w} />;
/** Etched copper: bundles of five with 45 degree bends. */
const Bundle = ({ x, y, flip = false, n = 5, len = 300 }: any) => <g transform={flip ? `rotate(180 ${W / 2} ${H / 2})` : undefined}>{Array.from({ length: n }, (_, i) => <P key={i} w={4} s={c.copper} d={`M ${x + i * 14} -10 V ${y + i * 6} l 40 40 H ${x + len - i * 10}`} />)}</g>;
const Cap = ({ x, y, n = 3 }: any) => <>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${x + i * 44} ${y})`}><circle r="17" fill={c.board} stroke={c.fitting} strokeWidth="4" /><path d="M -12 12 A 17 17 0 0 0 12 12 Z" fill={c.fitting} /></g>)}</>;
const Res = ({ x, y, n = 2 }: any) => <>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${x + i * 48} ${y})`}><rect x="-16" y="-6" width="32" height="12" rx="2" fill={c.board} stroke={c.fitting} strokeWidth="3" /><path d="M -16 -6 h 8 v 12 h -8 Z M 8 -6 h 8 v 12 h -8 Z" fill={c.fitting} /></g>)}</>;
const Ground = ({ children }: any) => <><Bundle x={60} y={26} /><Bundle x={60} y={26} flip />{children}</>;
const Svg = ({ children, sigFill = c.text }: any) => <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width="800" height="420"><rect width={W} height={H} fill={c.board} />{children}{sig(sigFill)}</svg>;
// a mirrored plug at the right end
const RightPlug = ({ x, y, name }: any) => <><g transform={`translate(${W} 0) scale(-1 1)`}><Caller x={W - x} y={y} /></g><T x={x} y={y + 80} f={sans}>{name}</T></>;

// A: the story on the board
const A: Record<string, any> = {
  breaker: <Svg><Ground><Cap x={420} y={470} n={3} /></Ground>
    <Application x={470} y={236} w={380} h={300} name="Mule app" namePlace="top" />
    <Trace points={[{ x: 120, y: 250 }, { x: 406, y: 250 }]} role="flow" progress={1} />
    <Trace points={[{ x: 534, y: 250 }, { x: 800, y: 250 }]} role="flow" progress={0} />
    <Switch x={406} y={250} state="open" />
    <Caller x={120} y={250} /><ExternalSystem x={830} y={250} name="Backend" state="failure" event />
    <Message x={326} y={250} state="blocked" /></Svg>,
  gitflow: <Svg><Ground />
    <P d="M 90 180 H 720" /><P d="M 90 320 H 720" w={7} /><P d="M 210 320 l 60 60 H 400 l 60 -60" /><P d="M 500 320 l 140 -140" />
    {[160, 400].map(x => <Via key={x} x={x} y={180} />)}<Via x={640} y={180} />{[210, 460, 500].map(x => <Via key={x} x={x} y={320} />)}{[300, 370].map(x => <Via key={x} x={x} y={380} />)}
    <T x={90} y={150} a="start">main</T><T x={90} y={290} a="start">develop</T>
    <ExternalSystem x={780} y={180} state="healthy" /><ExternalSystem x={780} y={320} /></Svg>,
  obsidian: <Svg><Ground />
    <Trace points={[{ x: 330, y: 250 }, { x: 760, y: 250 }]} role="flow" progress={1} />
    <Queue x={230} y={250} w={250} messages={4} /><T x={230} y={186}>blog/</T><Message x={520} y={250} />
    <ExternalSystem x={780} y={250} /><T x={780} y={186}>/blog/</T></Svg>,
  ai: <Svg><Ground><Cap x={430} y={64} n={3} /></Ground>
    <Trace points={[{ x: 130, y: 250 }, { x: 830, y: 250 }]} role="flow" progress={1} />
    <Application x={480} y={250} w={220} h={172} name="AI" />
    <Caller x={150} y={250} name="You" /><RightPlug x={810} y={250} name="You" />
    <Door x={290} y={250} open={1} /><Door x={670} y={250} open={1} /></Svg>,
};

// B: one chip, the subject's symbol engraved on it, traces out to the edges
const fan = () => { const o: any[] = []; const xs = [-96, -58, -20, 20, 58, 96];
  xs.forEach((dx, i) => { const s = dx < 0 ? -1 : 1; const k = Math.abs(dx); const up = 252 - 152;
    o.push(<P key={`u${i}`} d={`M ${480 + dx} 100 V ${84 - (96 - k) * 0.5} l ${s * 50} -50 V -10`} w={5} s={c.traceIdle} />, <P key={`d${i}`} d={`M ${480 + dx} 404 V ${420 + (96 - k) * 0.5} l ${s * 50} 50 V 520`} w={5} s={c.traceIdle} />); });
  [-96, -58, -20, 20, 58, 96].forEach((dy, i) => { const s = dy < 0 ? -1 : 1; const k = 96 - Math.abs(dy);
    for (const m of [-1, 1]) { const x0 = 480 + m * 166, x1 = x0 + m * (60 + k * 0.7), y = 252 + dy; const end = i % 2 ? x1 + m * 130 : undefined;
      o.push(<P key={`s${i}${m}`} d={`M ${x0} ${y} H ${x1} l ${m * 44} ${s * 44} H ${end ?? (m < 0 ? -10 : 970)}`} w={5} s={c.traceIdle} />);
      if (end !== undefined) o.push(<circle key={`v${i}${m}`} cx={end} cy={y + s * 44} r="10" fill={c.board} stroke={c.traceIdle} strokeWidth="5" />); } });
  return o; };
const Chip = ({ children }: any) => <Svg>{fan()}<Application x={480} y={252} w={300} h={280} /><g transform="translate(480 252) scale(1.22) translate(-480 -252)">{children}</g></Svg>;
const B: Record<string, any> = {
  breaker: <Chip><P d="M 376 262 H 416 M 544 262 H 584" /><Switch x={416} y={262} state="open" /></Chip>,
  gitflow: <Chip><P d="M 434 180 V 324 M 434 290 C 434 250 526 270 526 222" w={9} /><Via x={434} y={180} r={17} /><Via x={434} y={324} r={17} /><Via x={526} y={212} r={17} /></Chip>,
  obsidian: <Chip><P d="M 412 176 h 66 l 26 26 v 70 M 412 176 v 130 h 50" w={7} /><P d="M 434 214 h 40 M 434 240 h 30" w={6} /><rect x="470" y="252" width="90" height="72" rx="8" fill={c.white} stroke={c.ink} strokeWidth="5" /><P d="M 472 272 h 86" s={c.ink} w={5} /><P d="M 488 292 h 50 M 488 308 h 30" s={c.ink} w={5} /></Chip>,
  ai: <Chip><P d="M 420 206 l -40 46 l 40 46 M 540 206 l 40 46 l -40 46" w={9} /><T x={480} y={272} s={58} f={sans}>AI</T></Chip>,
};

// C: one part, as large as the frame
const C: Record<string, any> = {
  breaker: <Svg><g transform="translate(250 330) scale(3.4)"><P d="M -100 0 H 0 M 128 0 H 260" w={9} /><g transform="rotate(-27)"><path d="M 0 0 H 128" stroke={c.lit} strokeWidth="26" strokeLinecap="round" /><path d="M 0 0 H 128" stroke={c.blocked} strokeWidth="18" strokeLinecap="round" /></g><circle r="20" fill={c.blocked} stroke={c.line} strokeWidth="5" /><circle cx="128" r="20" fill={c.body} stroke={c.line} strokeWidth="5" /></g></Svg>,
  gitflow: <Svg><P d="M -20 140 H 980" w={30} /><P d="M -20 360 H 980" w={30} /><P d="M 340 360 L 560 140" w={30} /><Via x={340} y={360} r={44} w={14} s={c.line} fill={c.body} /><Via x={560} y={140} r={44} w={14} s={c.line} fill={c.body} /><Via x={790} y={140} r={44} w={14} s={c.line} fill={c.ok} /><T x={40} y={100} a="start" s={40}>main</T><T x={40} y={432} a="start" s={40}>develop</T></Svg>,
  obsidian: <Svg><g transform="translate(250 262) scale(3.3)"><Queue x={0} y={0} w={250} messages={0} /></g><g transform="translate(250 262) scale(3.3)">{[1, 2, 3].map(i => <g key={i}><rect x={-100 + i * 42} y={-26} width="32" height="34" rx="4" fill={c.white} stroke={c.ink} strokeWidth="3" /><P d={`M ${-92 + i * 42} -14 h 16 M ${-92 + i * 42} -4 h 10`} s={c.ink} w={3} /></g>)}</g><P d="M 668 265 H 980" w={24} /><g transform="translate(792 265) scale(3)"><Message x={0} y={0} /></g></Svg>,
  ai: <Svg><P d="M -20 252 H 980" w={26} /><g transform="translate(480 252) scale(2.1)"><Application x={0} y={0} w={200} h={172} /></g><T x={480} y={300} s={150} f={sans}>AI</T>{[90, 870].map(x => <g key={x} transform={`translate(${x} 252) scale(2.6)`}><Door x={0} y={0} open={0.6} /></g>)}</Svg>,
};
const grounds: Record<string, string[]> = { breaker: ["#F7C6A1", "#E3AB84"], gitflow: ["#D3DFA8", "#B9C78A"], obsidian: ["#F5C9DA", "#E0ABC0"], ai: ["#C5CDF2", "#A5AEDA"] };
const light = (s: string, [fill, ring]: string[]) => { const m: Record<string, string> = { [c.board]: fill, [c.body]: "#FFFFFF", [c.line]: "#121212", [c.soft]: "#D7D1C5", [c.text]: "#121212", [c.copper]: ring, [c.fitting]: ring };
  return s.replace(/stroke="(#[0-9A-Fa-f]{6})"/g, (a, h) => h === c.traceIdle ? `stroke="${ring}"` : a).replace(/#[0-9A-Fa-f]{6}/g, h => m[h] ?? h); };
for (const [k, set] of Object.entries({ A, B, C })) for (const [n, el] of Object.entries(set)) { const s = renderToStaticMarkup(el); writeFileSync(`${k}-${n}-escura.svg`, s); writeFileSync(`${k}-${n}-cor.svg`, light(s, grounds[n])); }
