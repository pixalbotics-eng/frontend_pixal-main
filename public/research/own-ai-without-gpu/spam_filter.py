"""Train a spam filter from zero on a CPU: no ready-made model, no API, no GPU.
Data: SMS Spam Collection (Almeida, Hidalgo, Yamakami), CC BY 4.0, saved as sms.tsv (label <tab> message).
Run:  pip install torch && python spam_filter.py
"""
import json, re, time, torch
import torch.nn.functional as F

torch.set_num_threads(2)
BUCKETS = 20_000  # words and word pairs are hashed into this many slots

def features(text):
    words = re.findall(r"[a-z]+|\d+|[^\w\s]", text.lower())
    words = ["<num>" if w.isdigit() else w for w in words]
    pairs = [a + " " + b for a, b in zip(words, words[1:])]
    # A fixed hash, so results do not change between runs.
    out = []
    for item in words + pairs:
        h = 2166136261
        for ch in item.encode():
            h = ((h ^ ch) * 16777619) & 0xFFFFFFFF
        out.append(h % BUCKETS)
    return out or [0]

rows = [line.rstrip("\n").split("\t", 1) for line in open("sms.tsv", encoding="utf-8")]
seen, data = set(), []
for label, text in rows:  # drop repeated messages, or the test would contain messages seen in training
    if text not in seen:
        seen.add(text)
        data.append((features(text), 1.0 if label == "spam" else 0.0))

def batch(items):
    offsets, flat = [], []
    for f, _ in items:
        offsets.append(len(flat)); flat += f
    return torch.tensor(flat), torch.tensor(offsets), torch.tensor([y for _, y in items])

class Filter(torch.nn.Module):
    def __init__(self):
        super().__init__()
        self.words = torch.nn.EmbeddingBag(BUCKETS, 16, mode="mean")
        self.out = torch.nn.Linear(16, 1)
    def forward(self, flat, offsets):
        return self.out(self.words(flat, offsets)).squeeze(1)

runs = []
for seed in range(5):
    torch.manual_seed(seed)
    order = torch.randperm(len(data)).tolist()
    cut = int(len(data) * 0.8)
    train, test = [data[i] for i in order[:cut]], [data[i] for i in order[cut:]]
    model = Filter()
    opt = torch.optim.Adam(model.parameters(), lr=0.01)
    start = time.perf_counter()
    for epoch in range(10):
        for i in torch.randperm(len(train)).split(64):
            flat, off, y = batch([train[j] for j in i.tolist()])
            loss = F.binary_cross_entropy_with_logits(model(flat, off), y)
            opt.zero_grad(); loss.backward(); opt.step()
    seconds = time.perf_counter() - start
    with torch.no_grad():
        flat, off, y = batch(test)
        guess = (model(flat, off) > 0).float()
        t0 = time.perf_counter()
        for item in test[:1000]:
            f, o, _ = batch([item]); model(f, o)
        each_ms = (time.perf_counter() - t0)
    tp = int(((guess == 1) & (y == 1)).sum()); fp = int(((guess == 1) & (y == 0)).sum()); fn = int(((guess == 0) & (y == 1)).sum())
    runs.append({"seed": seed, "trainMessages": len(train), "testMessages": len(test), "trainSeconds": round(seconds, 2),
        "accuracyPercent": round(100 * float((guess == y).float().mean()), 2),
        "alwaysSayNotSpamPercent": round(100 * float((y == 0).float().mean()), 2),
        "spamInTest": tp + fn, "spamCaught": tp, "goodMessagesBlocked": fp, "millisecondsPerMessage": round(each_ms, 3)})
params = sum(p.numel() for p in Filter().parameters())
print(json.dumps({"torch": torch.__version__, "messagesAfterRemovingRepeats": len(data), "parameters": params, "sizeMB": round(params * 4 / 1e6, 2), "runs": runs}, indent=2))
