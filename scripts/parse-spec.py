"""Parse the official Pearson 9EC0 specification text (pdftotext -layout) into JSON."""
import re, json, sys
lines = open(sys.argv[1], encoding="utf-8").read().split("\n")
start = next(i for i,l in enumerate(lines) if re.match(r"^1\.1 Nature of economics", l.strip()))
end = next(i for i,l in enumerate(lines) if i > start and "Assessment summary" in l)
lines = lines[start:end]
code_re = re.compile(r"^\s*([1-4]\.[0-9]\.[0-9]+)\s+(a\).*)$")
sec_re = re.compile(r"^([1-4]\.[0-9]) ([A-Z].+)$")
skip = re.compile(r"Pearson Edexcel|Specification – Issue|^\s*\d+\s*$|Subject content|What students need to learn|^\s*\d+\s+Pearson")
subs, sections = [], {}
cur, col, cursec = None, None, None
for l in lines:
    if skip.search(l) or not l.strip():
        continue
    m = sec_re.match(l.strip())
    if m and not code_re.match(l):
        cursec = m.group(1); sections[cursec] = m.group(2).strip(); continue
    m = code_re.match(l)
    if m:
        col = l.index(m.group(2))
        cur = {"code": m.group(1), "section": m.group(1).rsplit(".",1)[0], "title": [], "body": [m.group(2)]}
        subs.append(cur); continue
    if cur is None: continue
    if "Theme" in l and "Introduction" in l: continue
    left, right = l[:col].strip(), l[col:].strip() if len(l) > col else ""
    # Some lines are only right column text shifted; detect whether left part is title text.
    if left and len(cur["title"]) < 6 and not left.startswith(("o ", "●")):
        cur["title"].append(left)
    if right: cur["body"].append(right)
out = []
for s in subs:
    title = " ".join(s["title"]).strip()
    body, items = " ".join(s["body"]), []
    for part in re.split(r"\s(?=[a-h]\)\s)", " " + body):
        part = part.strip()
        if part: items.append(re.sub(r"\s+", " ", part))
    out.append({"code": s["code"], "section": s["section"], "title": title, "points": items})
json.dump({"sections": sections, "subtopics": out}, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
print(len(out), "subtopics", len(sections), "sections")
for s in out: print(s["code"], "|", s["title"], "|", len(s["points"]))
