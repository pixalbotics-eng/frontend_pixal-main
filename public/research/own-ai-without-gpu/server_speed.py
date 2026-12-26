"""How much training arithmetic can this server do? Used only for a rough estimate.
Run:  python server_speed.py
"""
import json, time, torch
torch.set_num_threads(2)
N, TIMES = 4096, 5
runs = []
for _ in range(3):
    a, b = torch.rand(N, N), torch.rand(N, N); a @ b
    t = time.perf_counter()
    for _ in range(TIMES): a @ b
    runs.append(round(TIMES * 2 * N**3 / (time.perf_counter() - t) / 1e9, 1))
best = max(runs) * 1e9
needed = 6 * 8e9 * 15e12  # common rule: 6 x parameters x training tokens, for an 8-billion model on 15 trillion tokens
print(json.dumps({"billionOperationsPerSecond": runs, "operationsNeeded": needed, "yearsAtBestSpeed": round(needed / best / 31_557_600)}, indent=2))
