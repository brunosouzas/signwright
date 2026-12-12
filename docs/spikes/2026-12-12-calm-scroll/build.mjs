// Exploration only (DIV-2): one page with the three behaviours, drawn with the board's published parts.
// Run from the repository root, after `npm run build`: node docs/spikes/2026-12-12-calm-scroll/build.mjs <out.html>
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as m from "../../../dist/src/brand/circuit/index.js";
import { tokens } from "../../../dist/tokens/generated/tokens.js";

const here = new URL(".", import.meta.url), root = new URL("../../../", here), C = m.COLORS, K = tokens.color;
const read = (path) => readFileSync(path, "utf8");
// The page is one file, so the three modules go in it as one.
const module = ["media", "drawing", "index"].map((name) => read(new URL(`dist/src/scroll/${name}.js`, root)).replace(/^import .*;$/gm, "").replace(/^export /gm, "")).join("\n");
const faces = readdirSync(new URL("fonts/", root)).filter((f) => f.endsWith(".ttf")).map((f) => `@font-face{font-family:"IBM Plex ${f.match(/Plex(\w+)-/)[1]}";font-weight:${/Bold/.test(f) ? 700 : 400};src:url(data:font/ttf;base64,${readFileSync(new URL(`fonts/${f}`, root)).toString("base64")})}`).join("\n");

/** `from` to `to`, or to the end: the final drawing is what has no `to`. */
const on = (from, to, ...kids) => h("g", { "data-from": from, "data-to": to }, ...kids);
const pts = (list) => list.map(([x, y]) => ({ x, y }));
const line = (list) => `M ${list.map((p) => p.join(" ")).join(" L ")}`;
const idle = (list, role = "flow") => h(m.Trace, { points: pts(list), role, progress: 0 });
const lit = (from, list, role = "flow", to) => h("g", { "data-from": from, "data-to": to, "data-draw": "" }, h(m.Trace, { points: pts(list), role, progress: 1, idle: false }));
const go = (step, list, props = {}) => h("g", { "data-from": step, "data-to": step, "data-along": line(list) }, h(m.Message, { x: 0, y: 0, ...props }));
const words = (x, y, text, size, fill, mono = true, anchor = "middle") => h("text", { x, y, textAnchor: anchor, fill, fontSize: size, fontWeight: 700, style: { fontFamily: mono ? tokens.font.mono : tokens.font.sans } }, text);
const board = (told, ground, ...kids) => `<div class="ds-scroll-scene" role="img" aria-label="${told}">${renderToStaticMarkup(h(m.BoardShell, { ground }, ...kids))}</div>`;

// Two parts this page needs and the module does not have; a scene draws them itself (ADR 0024).
const connector = (x, y, name, active = false) => h("g", { transform: `translate(${x} ${y})` },
  h("path", { d: Array.from({ length: 9 }, (_, i) => `M ${i * 33 - 132} -30 v -9 M ${i * 33 - 132} 30 v 9`).join(" "), stroke: C.line, strokeWidth: 5, strokeLinecap: "round" }),
  h("rect", { x: -150, y: -30, width: 300, height: 60, rx: 8, fill: active ? C.text : C.body, stroke: C.line, strokeWidth: 4 }), words(0, 8, name, 23, active ? C.board : C.text));
const sheet = (x, y, lines, w, state) => { const rise = 28, hh = 26 + rise * lines.length;
  return h("g", { transform: `translate(${x - w / 2} ${y - hh / 2})` }, h("rect", { width: w, height: hh, rx: 8, fill: K.white, stroke: K.ink, strokeWidth: 3.5 }),
    state ? h("rect", { width: 12, height: hh, rx: 4, fill: state, stroke: K.ink, strokeWidth: 3.5 }) : null, ...lines.map((s, i) => words(24, 33 + rise * i, s, 18, K.ink, true, "start"))); };

const timeout = () => { const y = 176, x = 470;
  return board("Placa de circuito: o cliente chama a aplicação orders, o sistema de pagamentos não responde, o tenavu-errors devolve 504 Upstream timeout ao cliente e o tenavu-logger escreve um evento com o mesmo id.", { copper: ["top"], capacitors: [{ x: 752, y: 62, count: 4 }] },
    h(m.Application, { x, y: 250, w: 380, h: 372, name: "orders", namePlace: "top" }),
    idle([[155, y], [782, y]]), idle([[x, y], [x, 376]], "branch"), idle([[x, 376], [x, 470], [700, 470]], "branch"),
    lit(1, [[155, y], [x, y]]), lit(2, [[x, y], [782, y]]), lit(4, [[x, y], [x, 246]], "branch"), lit(7, [[x, 306], [x, 346]], "branch"), lit(8, [[x, 406], [x, 470], [700, 470]], "branch"),
    on(1, 4, connector(x, 276, "tenavu-errors")), on(5, 6, connector(x, 276, "tenavu-errors", true)), on(7, undefined, connector(x, 276, "tenavu-errors")),
    on(1, 7, connector(x, 376, "tenavu-logger")), on(8, undefined, connector(x, 376, "tenavu-logger", true)),
    h(m.Caller, { x: 110, y, name: "Cliente" }),
    on(1, 2, h(m.ExternalSystem, { x: 836, y, name: "Pagamentos" })), on(3, 3, h(m.ExternalSystem, { x: 836, y, name: "Pagamentos", state: "failure", event: true })), on(4, undefined, h(m.ExternalSystem, { x: 836, y, name: "Pagamentos", state: "failure" })),
    on(7, undefined, sheet(140, 366, ["504", "Upstream timeout", "id 3f6c2a1e"], 226, K.state.failure)), on(9, undefined, sheet(814, 440, ["1 evento: error", "HTTP:TIMEOUT", "id 3f6c2a1e"], 222)),
    go(1, [[182, y], [x, y]]), go(2, [[x, y], [752, y]]), go(4, [[x, y], [x, 228]], { state: "returning" }), go(6, [[x, y], [190, y]], { number: "504" }), go(7, [[x, 306], [x, 338]]), go(8, [[x, 420], [x, 470], [682, 470]])); };

const TIMEOUT = [["Um cliente chama a sua API."], ["A aplicação chama o sistema de pagamentos."], ["Ele não responde a tempo.", 836], ["O erro vai para um lugar só."], ["O tenavu-errors decide: sem resposta é 504, nunca 408.", 470], ["O cliente recebe um erro que dá para entender, com o id da chamada."], ["A falha segue para o log."], ["O tenavu-logger escreve."], ["Um evento só, com o mesmo id. É por ele que você acha a falha.", 760]];

const letter = () => { const y = 176, y2 = 420, d = 308, x = 110;
  const stick = (n) => h(m.Queue, { x: 180, y, messages: n, name: "fila de nota fiscal" }), count = (n) => h(m.Memory, { x: 304, y: d, w: 136, cells: [n > 0, n > 1, n > 2] });
  return board("Placa de circuito: a mensagem sai da fila, o consumidor chama o serviço de impostos, que está fora do ar, e cada NACK conta uma tentativa; esgotadas, o broker abre o desvio e a mensagem fica guardada na DLQ.", { copper: ["bottom"], capacitors: [{ x: 560, y: 400, count: 4 }], resistors: [{ x: 772, y: 396, count: 4 }] },
    idle([[308, y], [411, y]]), idle([[613, y], [782, y]]), idle([[x, y + 40], [x, y2 - 40]]), idle([[144, d], [236, d]], "branch"),
    lit(1, [[308, y], [411, y]]), lit(2, [[613, y], [782, y]]), lit(7, [[144, d], [236, d]], "branch"), lit(8, [[x, y + 40], [x, y2 - 40]]),
    on(1, 6, h(m.Door, { x, y: d, open: 0, trace: "vertical" })), on(7, undefined, h(m.Door, { x, y: d, open: 1, trace: "vertical" })),
    on(1, 3, count(1)), on(4, 4, count(1)), on(5, 5, count(2)), on(6, undefined, count(3)),
    on(1, 6, stick(2)), on(7, 7, stick(3)), on(8, undefined, stick(2)),
    h(m.Application, { x: 512, y, name: ["Consumidor", "de nota", "fiscal"] }),
    on(1, 2, h(m.ExternalSystem, { x: 836, y, name: ["Serviço de", "impostos"] })), on(3, 3, h(m.ExternalSystem, { x: 836, y, name: ["Serviço de", "impostos"], state: "failure", event: true })), on(4, undefined, h(m.ExternalSystem, { x: 836, y, name: ["Serviço de", "impostos"], state: "failure" })),
    on(1, 8, h(m.DeadLetterQueue, { x: 194, y: y2, messages: 0, name: "DLQ" })), on(9, undefined, h(m.DeadLetterQueue, { x: 194, y: y2, messages: 1, name: "DLQ" })),
    go(1, [[330, y], [388, y]]), go(2, [[636, y], [752, y]]), go(4, [[388, y], [330, y]], { state: "returning" }), go(5, [[330, y], [388, y], [330, y]]), go(6, [[330, y], [388, y], [330, y]]), go(8, [[x, y + 54], [x, y2 - 60]])); };

const PARTS = [[3, "A entrega falha", "O consumidor lê o evento de pedido criado da fila de nota fiscal e chama o serviço de impostos. O serviço está fora do ar."], [1, "O NACK devolve a mensagem", "Se o flow terminar com um erro propagado, a mensagem recebe um NACK e volta para a fila.", 360], [2, "O broker conta", "Um NACK conta como uma tentativa de entrega sem sucesso. No desenho são três tentativas, para caber. No Anypoint MQ o padrão é 10."], [2, "O desvio abre", "Esgotadas as tentativas, quem move a mensagem é o broker. A aplicação Mule não escreve na DLQ.", 190], [1, "Guardada, fora do caminho", "A mensagem saiu do caminho e continua guardada na DLQ. Quem cuida dela analisa e reprocessa.", 250]];

const card = (name, told, left, right, state) => board(`${name}: ${told}`, { copper: ["top", "bottom"] }, idle([[150, 270], [790, 270]]), h(m.Trace, { points: pts([[150, 270], [790, 270]]), role: "flow", progress: 1 }), left, connector(470, 270, name, true), sheet(790, 270, right, 230, state));
const CARDS = [
  ["O que aconteceu?", "tenavu-logger", "Um evento por registro, em uma linha de JSON. O dado pessoal é mascarado antes de ser escrito.", card("tenavu-logger", "entram orderId A-1 e user.id ana; saem orderId A-1 e user.id [REDACTED].", sheet(150, 270, ["orderId A-1", "user.id ana"], 200), ["orderId A-1", "user.id", "[REDACTED]"])],
  ["O que o cliente recebe quando falha?", "tenavu-errors", "Toda falha tratada vira uma resposta no mesmo formato, o RFC 9457.", card("tenavu-errors", "o sistema chamado falha; sai 504 Upstream timeout.", h("g", { transform: "translate(300 0) scale(-1 1)" }, h(m.ExternalSystem, { x: 150, y: 270, state: "failure", event: true })), ["504", "Upstream timeout"], K.state.failure)],
  ["Quem fez o quê?", "tenavu-audit", "Quem, qual ação, em qual registro e com que resultado. Um registro de auditoria, separado do log.", card("tenavu-audit", "um cliente age; sai o registro update, order A-1, success.", h(m.Caller, { x: 130, y: 270 }), ["update", "order A-1", "success"], K.state.healthy)],
];

const li = ([text, look]) => `<li${look ? ` data-look="${look}"` : ""}>${text}</li>`;
const page = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rolagem calma</title><style>${faces}
${read(new URL("tokens/generated/tokens.css", root))}
${read(new URL("dist/src/scroll/scroll.css", root))}
body{margin:0;background:var(--ds-brand-light-bg);color:var(--ds-brand-light-text);font:400 19px/1.6 var(--ds-site-font-primary)}
.col{max-width:720px;margin:0 auto;padding:72px 24px 40px}.wide{max-width:1200px;margin:0 auto;padding:0 24px}h1,h2{font-family:var(--ds-site-font-secondary);line-height:1.12;text-wrap:balance;margin:0 0 16px}h1{font-size:clamp(34px,5vw,54px)}h2{font-size:clamp(27px,3.4vw,38px)}h3{font-size:27px;line-height:1.2;margin:0 0 8px}p{margin:0 0 12px}.k{font:700 15px var(--ds-site-font-mono);color:var(--ds-brand-light-text-muted)}
:focus-visible{outline:3px solid currentColor;outline-offset:3px}
@media(max-width:1000px){.wide.walk{padding:0}}</style>
<main><div class="col"><p class="k">1 de 3: cena fixa</p><h1>O sistema de baixo falhou. E agora, o que o seu cliente vê?</h1><p>Role devagar. A cena prende na tela e conta a história; se você voltar, ela volta.</p></div>
<section data-scroll="pinned"><a class="ds-scroll-skip" href="#dois">Pular a animação</a><div class="ds-scroll-stage">${timeout()}<ol class="ds-scroll-steps">${TIMEOUT.map(li).join("")}</ol></div></section>
<div class="col" id="dois"><p class="k">2 de 3: texto que anda</p><h2>O caminho da mensagem que não sai</h2><p>Os parágrafos passam e o desenho fica, mostrando a parte que você está lendo.</p></div>
<div class="wide walk"><div data-scroll="walk">${letter()}<div class="ds-scroll-text">${PARTS.map(([n, t, p, look]) => `<section data-steps="${n}"${look ? ` data-look="${look}"` : ""}><h3>${t}</h3><p>${p}</p></section>`).join("")}</div></div></div>
<div class="col"><p class="k">3 de 3: índice de perguntas</p><h2>Um conector para cada pergunta</h2><p>A lista passa e a imagem troca.</p></div>
<div class="wide"><ul data-scroll="index">${CARDS.map(([q, n, p, pic]) => `<li><div><h3>${q}</h3><p class="k">${n}</p><p>${p}</p></div><figure>${pic}</figure></li>`).join("")}</ul></div>
<div class="col" style="padding-bottom:40vh"><h2>Fim do exemplo</h2><p>Depois das cenas, a página segue como texto comum.</p></div></main>
<script type="module">${module}
const start = () => { window.stopStories = scrollStories(); };
if (location.hash === "#late") window.start = start; else start();</script></html>`;
writeFileSync(process.argv[2], page);
