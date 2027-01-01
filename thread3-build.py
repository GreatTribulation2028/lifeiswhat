#!/usr/bin/env python3
"""Thread3細化51：正本MD -> thread3-data.json（thread3.html即時讀）。
用法: python3 thread3-build.py <Thread3正本.md> --data thread3-data.json --html thread3.html
硬閘: 51套齊(A15 B7 C6 D6 E7 F5 G5)、每套正文<=500字、每行<=42字、
零禁用名、HTML零白底；FAIL exit 2唔寫檔。
"""
import argparse, json, re, sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

BANNED = re.compile("ollie" + "h", re.I)
WHITE = re.compile(r"#fff(?:fff)?(?![0-9a-f])|(?<![-\w])white(?![-\w])|rgb\(255,\s*255,\s*255\)")
EXPECT = {"A":15,"B":7,"C":6,"D":6,"E":7,"F":5,"G":5}
HEAD = re.compile(r"^###\s*([A-G]\d{2})\s*(.+)$", re.M)

def fail(m):
    print(f"FAIL: {m}", file=sys.stderr); sys.exit(2)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("md"); ap.add_argument("--data", default="thread3-data.json")
    ap.add_argument("--html", default="thread3.html")
    a = ap.parse_args()
    text = Path(a.md).read_text(encoding="utf-8")
    if BANNED.search(text): fail("正本含禁用名")
    hp = Path(a.html)
    if hp.exists():
        h = hp.read_text(encoding="utf-8").lower()
        if BANNED.search(h): fail("HTML含禁用名")
        if WHITE.search(h): fail("HTML含白色token，要暗色版")
    heads = list(HEAD.finditer(text))
    items, seen = [], set()
    for i, m in enumerate(heads):
        cid, rest = m.group(1), m.group(2).strip()
        if cid in seen: fail(f"重複套號 {cid}")
        seen.add(cid)
        seg = text[m.end():(heads[i+1].start() if i+1 < len(heads) else len(text))]
        # 停喺下一個二級標題（附錄等）
        seg = re.split(r"\n##\s", seg)[0]
        code = re.search(r"```(?:text)?\n(.*?)```", seg, re.S)
        if not code: fail(f"{cid} 冇正文code block")
        body = code.group(1).strip("\n").strip()
        if len(body) > 500: fail(f"{cid} 正文{len(body)}字>500")
        long_lines = [ln for ln in body.splitlines() if len(ln) > 42]
        if long_lines: fail(f"{cid} 有行>42字: {long_lines[0][:50]}")
        title = rest.split("｜")[0].strip()
        meta = "｜".join(rest.split("｜")[1:]).strip()
        if not meta:
            pre = seg[:code.start()]
            meta = "｜".join(ln.strip() for ln in pre.splitlines()
                              if ln.strip() and not ln.strip().startswith("細化正文"))
        after = seg[code.end():].strip()
        # 紅線/示例只取code外文字，剔空行過多
        redline = re.sub(r"\n{3,}", "\n\n", after).strip()
        items.append({"id": cid, "group": cid[0], "title": title,
                      "meta": meta, "body": body, "redline": redline,
                      "chars": len(body)})
    counts = {g: sum(1 for it in items if it["group"] == g) for g in EXPECT}
    if counts != EXPECT: fail(f"套數唔齊 {counts} != {EXPECT}")
    items.sort(key=lambda it: it["id"])
    now = datetime.now(ZoneInfo("Asia/Hong_Kong")).strftime("%Y-%m-%d %H:%M HKT")
    out = {"title": "Thread3細化51", "updated_at": now, "items": items}
    blob = json.dumps(out, ensure_ascii=False, indent=1)
    if BANNED.search(blob): fail("輸出含禁用名")
    Path(a.data).write_text(blob + "\n", encoding="utf-8")
    print(f"PASS Thread3 {len(items)}套 {counts} max{max(it['chars'] for it in items)}字 -> {a.data} ({len(blob.encode())}B)")

if __name__ == "__main__":
    main()
