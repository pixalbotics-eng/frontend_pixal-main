// How much smaller and faster does a page get with gzip and Brotli?
//   npm i react@18.3.1 react-dom@18.3.1 playwright && npx playwright install chromium
//   node measure.mjs path/to/any-photo.jpg     (writes results.json next to where you run it)
// All data is made up. Everything runs on your own machine.
import http from "node:http";
import os from "node:os";
import zlib from "node:zlib";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { randomBytes, randomInt, randomUUID } from "node:crypto";
import path from "node:path";

const require = createRequire(path.join(process.cwd(), "x.js"));
const { chromium } = require("playwright");
const photo = readFileSync(process.argv[2]);
const lib = (f) => readFileSync(path.join(process.cwd(), "node_modules", f));

const RUNS = 3, LOADS = 7, REPS = 31;
const LINES = {
  slow: { mbps: 1.6, latencyMs: 150 },
  fast: { mbps: 20, latencyMs: 40 },
};

const brotli = (q) => (b) =>
  zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: q, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length } });
const METHODS = {
  none: null,
  "gzip-6": (b) => zlib.gzipSync(b, { level: 6 }),
  "brotli-4": brotli(4),
  "brotli-11": brotli(11),
};
const encodingOf = (m) => (m === "none" ? null : m.startsWith("gzip") ? "gzip" : "br");

const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const r2 = (n) => Math.round(n * 100) / 100;
const pick = (a) => a[randomInt(a.length)];
const FIRST = "Amina Bilal Carla David Elena Farid Grace Hassan Irene Jonas Kiran Laila Marco Nadia Omar Paula Quinn Rosa Samir Tanya".split(" ");
const LAST = "Archer Bennett Castro Dawson Ellis Foster Gupta Hughes Iqbal Jensen Khan Lopez Morris Nolan Ortiz Patel Reyes Shaw Turner Young".split(" ");
const CITY = "Leeds Austin Dubai Perth Lahore Bristol Denver Sharjah Cairns Multan".split(" ");
const STATUS = ["new", "packed", "sent", "delivered", "returned"];

function order() {
  const first = pick(FIRST), last = pick(LAST);
  return {
    id: randomUUID(),
    orderNumber: randomInt(100000, 999999),
    customerName: `${first} ${last}`,
    customerEmail: `${first}.${last}${randomInt(1000)}@example.com`.toLowerCase(),
    city: pick(CITY),
    status: pick(STATUS),
    itemCount: randomInt(1, 12),
    totalAmount: randomInt(500, 90000) / 100,
    createdAt: new Date(1735689600000 + randomInt(31536000) * 1000).toISOString(),
  };
}

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Orders</title></head>
<body><div id="root"></div><script src="/react.js"></script><script src="/react-dom.js"></script><script src="/app.js"></script></body></html>`;
const app = `const e = React.createElement;
fetch("/orders.json").then((r) => r.json()).then((rows) => {
  const keys = Object.keys(rows[0]);
  ReactDOM.createRoot(document.getElementById("root")).render(
    e("table", { ref: (el) => { if (el) requestAnimationFrame(() => requestAnimationFrame(() => { window.shownAt = performance.now(); })); } },
      e("tbody", null, rows.map((o) => e("tr", { key: o.id }, keys.map((k) => e("td", { key: k }, String(o[k]))))))));
});`;

async function oneRun(browser, run) {
  const files = {
    "/": ["text/html", Buffer.from(html)],
    "/react.js": ["text/javascript", lib("react/umd/react.production.min.js")],
    "/react-dom.js": ["text/javascript", lib("react-dom/umd/react-dom.production.min.js")],
    "/app.js": ["text/javascript", Buffer.from(app)],
    "/orders.json": ["application/json", Buffer.from(JSON.stringify(Array.from({ length: 1000 }, order)))],
  };
  const samples = {
    "Order list (JSON, 1,000 orders)": files["/orders.json"][1],
    "Code library (react-dom)": files["/react-dom.js"][1],
    "Tiny reply (JSON)": Buffer.from(JSON.stringify({ ok: true, id: randomInt(1000, 9999) })),
    "Photo (JPEG)": photo,
    "Random bytes (100,000)": randomBytes(100000),
  };

  // 1. Size, and time to compress
  const sizes = {};
  for (const [name, buf] of Object.entries(samples)) {
    sizes[name] = {};
    for (const [m, fn] of Object.entries(METHODS)) {
      if (!fn) { sizes[name][m] = { bytes: buf.length }; continue; }
      let out;
      const t = [];
      for (let i = 0; i < REPS; i++) {
        const s = performance.now();
        out = fn(buf);
        t.push(performance.now() - s);
      }
      const back = encodingOf(m) === "gzip" ? zlib.gunzipSync(out) : zlib.brotliDecompressSync(out);
      if (!back.equals(buf)) throw new Error("content changed");
      sizes[name][m] = { bytes: out.length, savedPercent: r2((1 - out.length / buf.length) * 100), compressMs: r2(median(t)) };
    }
  }

  // 2. Time until the list is on the screen. Files are compressed before the test starts,
  //    so this shows the download saving only.
  const ready = {};
  for (const [m, fn] of Object.entries(METHODS)) {
    ready[m] = Object.fromEntries(Object.entries(files).map(([u, [type, b]]) => [u, { type, body: fn ? fn(b) : b }]));
  }
  let method = "none";
  const server = http.createServer((req, res) => {
    const f = ready[method][req.url];
    if (!f) return res.writeHead(404).end();
    const enc = encodingOf(method);
    res.writeHead(200, { "Content-Type": f.type, "Content-Length": f.body.length, "Cache-Control": "no-store", ...(enc ? { "Content-Encoding": enc } : {}) });
    res.end(f.body);
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const url = `http://localhost:${server.address().port}/`;

  const loads = {};
  for (const line of Object.keys(LINES)) loads[line] = Object.fromEntries(Object.keys(METHODS).map((m) => [m, { ms: [] }]));
  for (const [line, { mbps, latencyMs }] of Object.entries(LINES)) {
    for (let i = 0; i < LOADS; i++) {
      for (const m of Object.keys(METHODS)) { // take turns, so a slow moment hits every method
        method = m;
        const ctx = await browser.newContext();
        const page = await ctx.newPage();
        const cdp = await ctx.newCDPSession(page);
        await cdp.send("Network.enable");
        const bps = (mbps * 1e6) / 8;
        await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: latencyMs, downloadThroughput: bps, uploadThroughput: bps });
        await page.goto(url);
        await page.waitForFunction(() => window.shownAt);
        const got = await page.evaluate(() => ({
          ms: window.shownAt,
          rows: document.querySelectorAll("tr").length,
          body: performance.getEntriesByType("resource").filter((x) => !x.name.endsWith("favicon.ico")).reduce((n, x) => n + x.encodedBodySize, 0) +
            performance.getEntriesByType("navigation")[0].encodedBodySize,
        }));
        const want = Object.values(ready[m]).reduce((n, f) => n + f.body.length, 0);
        if (got.rows !== 1000 || got.body !== want) throw new Error(`bad load ${JSON.stringify(got)} ${want}`);
        loads[line][m].ms.push(Math.round(got.ms));
        loads[line][m].downloadBytes = got.body;
        await ctx.close();
      }
    }
    for (const m of Object.keys(METHODS)) loads[line][m].medianMs = median(loads[line][m].ms);
  }
  server.close();
  return { run, sizes, loads };
}

const browser = await chromium.launch();
const runs = [];
for (let run = 1; run <= RUNS; run++) { runs.push(await oneRun(browser, run)); console.log("run", run, "done"); }

const summary = { sizes: {}, loads: {} };
for (const name of Object.keys(runs[0].sizes)) {
  summary.sizes[name] = {};
  for (const m of Object.keys(METHODS)) {
    const v = runs.map((r) => r.sizes[name][m]);
    summary.sizes[name][m] = Object.fromEntries(Object.keys(v[0]).map((k) => [k, median(v.map((x) => x[k]))]));
  }
}
for (const line of Object.keys(LINES)) {
  summary.loads[line] = {};
  for (const m of Object.keys(METHODS)) {
    const v = runs.map((r) => r.loads[line][m]);
    const all = v.flatMap((x) => x.ms);
    summary.loads[line][m] = { downloadBytes: median(v.map((x) => x.downloadBytes)), medianMs: median(v.map((x) => x.medianMs)), fastestMs: Math.min(...all), slowestMs: Math.max(...all) };
  }
}
const setup = {
  node: process.version, zlib: process.versions.zlib, brotli: process.versions.brotli, chromium: browser.version(), react: "18.3.1",
  cores: os.cpus().length, memoryGB: r2(os.totalmem() / 2 ** 30),
  runs: RUNS, loadsPerSettingPerRun: LOADS, compressRepeats: REPS, lines: LINES,
  note: "summary holds the middle value of the three runs",
};
await browser.close();
writeFileSync("results.json", JSON.stringify({ setup, summary, runs }, null, 1) + "\n");
console.log(JSON.stringify({ setup, summary }, null, 1));
