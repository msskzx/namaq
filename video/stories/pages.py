import json, re, html, sys

src, idx, start, cuts, out = sys.argv[1:]
b = json.load(open(src))
ps = b["pages"] if isinstance(b, dict) else b
t = " ".join((ps[int(i)]["text"] for i in idx.split(",")))
t = re.sub("<[^>]+>", "", html.unescape(html.unescape(t)))
t = re.sub("⦗[^⦘]*⦘", "", t)
t = re.sub("\\s+", " ", t).replace(" ،", "،").replace(" :", ":").replace("﵁", "رضي الله عنه").replace("﵄", "رضي الله عنهما").strip()
MK = re.compile("[ً-ْٰـ]")
norm = lambda s: MK.sub("", s).replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ى", "ي")
pos = [i for i, c in enumerate(t) if not MK.match(c)]
p = norm(t)
assert len(pos) == len(p)
L = [l.strip() for l in open(cuts) if l.strip()]
at = 0
marks = []
if start:
    at = p.index(norm(start))
base = at
for l in L:
    k = norm(l)
    i = p.index(k, at)
    marks.append(i)
    at = i + len(k)
end = marks.pop() + len(norm(L[-1]))
assert marks[0] == base
seg = [t[pos[a] : pos[b] if b < len(pos) else len(t)].strip() for a, b in zip(marks, marks[1:] + [end])]
whole = t[pos[base] : pos[end] if end < len(pos) else len(t)].strip()
assert " ".join(seg) == whole, "pages differ from the print"
print(len(seg), "pages", len(whole.split()), "words")
[print(i, len(s.split()), s) for i, s in enumerate(seg)]
open(out, "w").write("const TEXT=" + json.dumps(seg, ensure_ascii=False, indent=1) + ";\n")
