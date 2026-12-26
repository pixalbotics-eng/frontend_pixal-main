// How much of a new record ID can be worked out from an older one?
// Compares MongoDB ObjectIds (bson), UUID version 7 (uuid) and UUID version 4 (Node.js crypto).
// Runs only on IDs made inside this script. It sends nothing to any server.
//   npm install bson uuid && node measure.mjs
import { ObjectId } from "bson";
import { v7 } from "uuid";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";

if (process.argv[2] === "one") { console.log(new ObjectId().toHexString()); process.exit(0); }

const N = 100_000;
const hex = { objectid: () => new ObjectId().toHexString(), uuidv7: () => v7().replaceAll("-", ""), uuidv4: () => randomUUID().replaceAll("-", "") };
const result = { node: process.version, idsPerType: N, types: {} };

for (const [name, make] of Object.entries(hex)) {
  const ids = Array.from({ length: N }, make);
  const chars = ids[0].length;
  // Hex characters that never changed across the whole run.
  let fixed = 0;
  for (let i = 0; i < chars; i++) if (ids.every((id) => id[i] === ids[0][i])) fixed++;
  // Average number of leading hex characters a new ID shares with the one before it.
  let shared = 0;
  for (let i = 1; i < N; i++) { let k = 0; while (k < chars && ids[i][k] === ids[i - 1][k]) k++; shared += k; }
  let inOrder = 0;
  for (let i = 1; i < N; i++) if (ids[i] > ids[i - 1]) inOrder++;
  result.types[name] = {
    hexCharacters: chars, charactersThatNeverChanged: fixed,
    averageLeadingCharactersShared: +(shared / (N - 1)).toFixed(2),
    percentLargerThanPrevious: +((100 * inOrder) / (N - 1)).toFixed(2), uniqueIds: new Set(ids).size,
  };
}

// ObjectId parts, read from the bytes of a fresh run.
const ids = Array.from({ length: N }, () => new ObjectId());
const counter = (o) => parseInt(o.toHexString().slice(18), 16);
let plusOne = 0;
for (let i = 1; i < N; i++) if ((counter(ids[i - 1]) + 1) % 0x1000000 === counter(ids[i])) plusOne++;
result.objectidParts = {
  differentRandomValuesInOneProcess: new Set(ids.map((o) => o.toHexString().slice(8, 18))).size,
  percentCounterWentUpByOne: +((100 * plusOne) / (N - 1)).toFixed(2),
};
// The same check across separate processes, like an app that restarts.
const RUNS = 50;
const starts = Array.from({ length: RUNS }, () => execFileSync(process.execPath, [process.argv[1], "one"]).toString().trim());
result.objectidParts.processesStarted = RUNS;
result.objectidParts.differentRandomValuesAcrossProcesses = new Set(starts.map((s) => s.slice(8, 18))).size;
console.log(JSON.stringify(result, null, 2));
