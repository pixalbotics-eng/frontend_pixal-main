"""Train a small text-writing model (a GPT) from zero on a CPU: no ready-made model, no API, no GPU.
Data: about 1 MB of Shakespeare (public domain), saved as shakespeare.txt.
Run:  pip install torch && python tiny_writer.py
"""
import json, re, resource, time, torch
import torch.nn as nn, torch.nn.functional as F

torch.set_num_threads(2)
MINUTES, CHECKS = 6, (1, 3, 6)
BLOCK, BATCH, LAYERS, HEADS, WIDTH = 128, 32, 4, 4, 128

text = open("shakespeare.txt", encoding="utf-8").read()
chars = sorted(set(text)); to_id = {c: i for i, c in enumerate(chars)}
data = torch.tensor([to_id[c] for c in text]); cut = int(len(data) * 0.9)
train, held_out = data[:cut], data[cut:]
real_words = set(re.findall(r"[a-z']+", text.lower()))

class Layer(nn.Module):
    def __init__(self):
        super().__init__()
        self.n1, self.n2 = nn.LayerNorm(WIDTH), nn.LayerNorm(WIDTH)
        self.qkv, self.proj = nn.Linear(WIDTH, 3 * WIDTH), nn.Linear(WIDTH, WIDTH)
        self.mlp = nn.Sequential(nn.Linear(WIDTH, 4 * WIDTH), nn.GELU(), nn.Linear(4 * WIDTH, WIDTH))
    def forward(self, x):
        b, t, _ = x.shape
        q, k, v = (z.view(b, t, HEADS, -1).transpose(1, 2) for z in self.qkv(self.n1(x)).chunk(3, -1))
        x = x + self.proj(F.scaled_dot_product_attention(q, k, v, is_causal=True).transpose(1, 2).reshape(b, t, WIDTH))
        return x + self.mlp(self.n2(x))

class Writer(nn.Module):
    def __init__(self):
        super().__init__()
        self.tok, self.pos = nn.Embedding(len(chars), WIDTH), nn.Embedding(BLOCK, WIDTH)
        self.layers, self.norm, self.head = nn.Sequential(*[Layer() for _ in range(LAYERS)]), nn.LayerNorm(WIDTH), nn.Linear(WIDTH, len(chars))
    def forward(self, x):
        return self.head(self.norm(self.layers(self.tok(x) + self.pos(torch.arange(x.shape[1])))))

def get(source, n=BATCH):
    i = torch.randint(len(source) - BLOCK - 1, (n,))
    return torch.stack([source[j:j + BLOCK] for j in i]), torch.stack([source[j + 1:j + BLOCK + 1] for j in i])

@torch.no_grad()
def score(model):
    keep = torch.get_rng_state(); torch.manual_seed(99)
    losses = [F.cross_entropy(model(x).flatten(0, 1), y.flatten()).item() for x, y in (get(held_out) for _ in range(20))]
    torch.set_rng_state(keep); return sum(losses) / len(losses)

@torch.no_grad()
def write(model, start, length):
    ids = torch.tensor([[to_id[c] for c in start]])
    for _ in range(length):
        p = F.softmax(model(ids[:, -BLOCK:])[:, -1] / 0.8, -1)
        ids = torch.cat([ids, torch.multinomial(p, 1)], 1)
    return "".join(chars[i] for i in ids[0].tolist())[len(start):]

runs = []
for seed in range(3):
    torch.manual_seed(seed)
    model = Writer(); opt = torch.optim.AdamW(model.parameters(), lr=1e-3)
    run = {"seed": seed, "scoreBeforeTraining": round(score(model), 3), "checks": []}
    spent, steps, left = 0.0, 0, list(CHECKS)
    while left:
        t0 = time.perf_counter()
        x, y = get(train); loss = F.cross_entropy(model(x).flatten(0, 1), y.flatten())
        opt.zero_grad(); loss.backward(); opt.step()
        spent += time.perf_counter() - t0; steps += 1  # only training time counts
        if spent >= left[0] * 60:
            t0 = time.perf_counter(); sample = write(model, "\n", 2000); speed = 2000 / (time.perf_counter() - t0)
            words = re.findall(r"[a-z']+", sample.lower())
            run["checks"].append({"minutes": left.pop(0), "steps": steps, "heldOutLoss": round(score(model), 3),
                "percentRealWords": round(100 * sum(w in real_words for w in words) / len(words), 1),
                "charactersPerSecond": round(speed), "sample": sample[:400]})
    run["questionTest"] = {"asked": "What is the capital of France?", "answer": write(model, "What is the capital of France?\n", 160)}
    runs.append(run)
    params = sum(p.numel() for p in model.parameters())
    json.dump({"torch": torch.__version__, "parameters": params, "sizeMB": round(params * 4 / 1e6, 2), "trainingCharacters": len(train),
        "peakMemoryMB": round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024), "runs": runs}, open("writer.json", "w"), indent=2)
    print("seed", seed, [(c["minutes"], c["heldOutLoss"], c["percentRealWords"]) for c in run["checks"]], flush=True)
