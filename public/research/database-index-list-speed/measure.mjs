// How long does "show this customer's 20 newest orders" take as the table grows, with and without an index?
// Uses made-up orders in a table this script creates and deletes. Point it only at an empty PostgreSQL database of your own.
//   npm install pg && DATABASE_URL=postgres://user@localhost/testdb node measure.mjs > results.json
import pg from "pg";
import { performance } from "node:perf_hooks";
import os from "node:os";

const SIZES = [10_000, 100_000, 1_000_000];
const CUSTOMERS = 1_000, QUERIES = 200, RUNS = 3, INSERT_ROWS = 10_000, INSERTS = 5;
const USERS = 20, BUSY_SECONDS = 5; // busy test, on the largest table only
const SETUPS = {
  noIndex: null,
  customerIndex: "CREATE INDEX orders_test ON orders (customer_id)",
  customerAndDateIndex: "CREATE INDEX orders_test ON orders (customer_id, created_at DESC)",
};
const LIST = "SELECT id, created_at, status, total_cents FROM orders WHERE customer_id = $1 ORDER BY created_at DESC LIMIT 20";
const ADD = (rows) => `INSERT INTO orders (customer_id, created_at, status, total_cents, note)
  SELECT 1 + floor(random() * ${CUSTOMERS})::int, now() - (${rows} - g) * interval '1 minute',
         (ARRAY['new','paid','sent','closed'])[1 + floor(random() * 4)::int], floor(random() * 100000)::int, md5(random()::text)
  FROM generate_series(1, ${rows}) g`;

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const one = async (sql, args) => Object.values((await db.query(sql, args)).rows[0])[0];
const ms = async (f) => { const t = performance.now(); await f(); return performance.now() - t; };
const at = (list, p) => +[...list].sort((a, b) => a - b)[Math.ceil(p * list.length) - 1].toFixed(2);
// Many users at once: each user asks for a list, waits for it, then asks again straight away.
async function busy() {
  const users = await Promise.all(Array.from({ length: USERS }, async () => {
    const c = new pg.Client({ connectionString: process.env.DATABASE_URL });
    await c.connect();
    return c;
  }));
  const times = [], start = performance.now(), end = start + BUSY_SECONDS * 1000;
  await Promise.all(users.map(async (c) => {
    while (performance.now() < end) times.push(await ms(() => c.query(LIST, [1 + Math.floor(Math.random() * CUSTOMERS)])));
  }));
  const seconds = (performance.now() - start) / 1000;
  await Promise.all(users.map((c) => c.end()));
  return { busyListsPerSecond: Math.round(times.length / seconds), busyMedianMs: at(times, 0.5), busy95thPercentileMs: at(times, 0.95) };
}
const planNodes = (p) => [p["Node Type"], ...(p.Plans || []).flatMap(planNodes)];

const result = {
  postgres: await one("SHOW server_version"), node: process.version, pgPackage: "8.23.1",
  cpus: os.cpus().length, cpuModel: os.cpus()[0].model, memoryMb: Math.round(os.totalmem() / 1048576),
  settings: { shared_buffers: await one("SHOW shared_buffers"), work_mem: await one("SHOW work_mem"),
    max_parallel_workers_per_gather: await one("SHOW max_parallel_workers_per_gather"), jit: await one("SHOW jit") },
  customers: CUSTOMERS, queriesPerCell: QUERIES, rowsPerInsertTest: INSERT_ROWS, insertsPerCell: INSERTS, busyUsers: USERS, busySeconds: BUSY_SECONDS, query: LIST, runs: [],
};

for (let run = 1; run <= RUNS; run++) {
  const cells = [];
  for (const rows of SIZES) {
    // A fresh table with new random data for every run and size.
    await db.query("DROP TABLE IF EXISTS orders");
    await db.query(`CREATE TABLE orders (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, customer_id int NOT NULL,
      created_at timestamptz NOT NULL, status text NOT NULL, total_cents int NOT NULL, note text NOT NULL)`);
    await db.query(ADD(rows));
    const picks = Array.from({ length: QUERIES }, () => 1 + Math.floor(Math.random() * CUSTOMERS));
    // Change the order of the setups in each run, so no setup always goes first.
    const names = Object.keys(SETUPS);
    for (const name of [...names.slice(run - 1), ...names.slice(0, run - 1)]) {
      await db.query("DROP INDEX IF EXISTS orders_test");
      const buildMs = SETUPS[name] ? +(await ms(() => db.query(SETUPS[name]))).toFixed(0) : 0;
      await db.query("VACUUM (ANALYZE) orders");
      for (let i = 0; i < 20; i++) await db.query(LIST, [picks[i]]); // warm up
      const times = [];
      for (const c of picks) times.push(await ms(() => db.query(LIST, [c])));
      const plan = (await db.query("EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) " + LIST, [picks[0]])).rows[0]["QUERY PLAN"][0].Plan;
      const indexKb = SETUPS[name] ? Math.round(Number(await one("SELECT pg_relation_size('orders_test')")) / 1024) : 0;
      const busyResult = rows === SIZES.at(-1) ? await busy() : {};
      // Cost of the index when writing: add 10,000 rows, time it, then undo it.
      const inserts = [];
      for (let i = 0; i < INSERTS; i++) {
        await db.query("BEGIN");
        inserts.push(await ms(() => db.query(ADD(INSERT_ROWS))));
        await db.query("ROLLBACK");
        await db.query("VACUUM orders");
      }
      cells.push({ rows, setup: name, listMedianMs: at(times, 0.5), list95thPercentileMs: at(times, 0.95), listSlowestMs: at(times, 1),
        pagesRead8kb: plan["Shared Hit Blocks"] + plan["Shared Read Blocks"], plan: planNodes(plan).join(" > "),
        indexBuildMs: buildMs, indexKb, tableKb: Math.round(Number(await one("SELECT pg_relation_size('orders')")) / 1024),
        insert10000RowsMedianMs: at(inserts, 0.5), ...busyResult });
      console.error(run, JSON.stringify(cells.at(-1)));
    }
  }
  result.runs.push({ run, cells });
}
await db.query("DROP TABLE orders");
await db.end();
// Middle value of the three runs for each cell. These are the numbers used in the article.
result.summary = result.runs[0].cells.map(({ rows, setup }) => {
  const same = result.runs.map((r) => r.cells.find((c) => c.rows === rows && c.setup === setup));
  const mid = (k) => at(same.map((c) => c[k]), 0.5);
  return Object.fromEntries([["rows", rows], ["setup", setup], ...["listMedianMs", "list95thPercentileMs", "pagesRead8kb", "indexBuildMs", "indexKb", "tableKb", "insert10000RowsMedianMs",
    ...(rows === SIZES.at(-1) ? ["busyListsPerSecond", "busyMedianMs", "busy95thPercentileMs"] : [])].map((k) => [k, mid(k)])]);
});
console.log(JSON.stringify(result, null, 2));
