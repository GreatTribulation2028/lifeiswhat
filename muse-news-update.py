#!/usr/bin/env python3
"""MUSE要聞自動更新產生器（報thread 用）。

用法（每日報thread 存檔完成、雙閘 PASS 之後）：
  python3 muse-news-update.py <daily_news.md> --date YYYYMMDD \
      --data muse-news-data.json

作用：
  1. 讀報thread 存檔（A版逐格 code block 或 B版單頁皆可，B版優先）。
  2. 逐格抽 id／標題／內文／來源連結；剔走本機配圖路徑。
  3. 合併入 muse-news-data.json：同日覆蓋、新日加最前、舊日保留累計。
  4. 硬閘：內容或 HTML 出現禁用名、純白底色即 FAIL exit 2，唔寫檔。
之後將 muse-news.html＋muse-news-data.json 一齊 push 上 GitHub lifeiswhat，
頁面即自動顯示最新一日（頁面即時讀 JSON，唔使改 HTML）。
"""
import argparse
import json
import re
import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

BANNED_NAME = re.compile("ollie" + "h", re.I)  # 禁用名，拼字避免成品留名
WHITE_RE = re.compile(r"#fff(?:fff)?(?![0-9a-f])|(?<![-\w])white(?![-\w])|rgb\(255,\s*255,\s*255\)")
CELL_RE = re.compile(r"^(TH-\d{8}-[A-Za-z0-9]+)｜(.+)$")
URL_RE = re.compile(r"^https?://\S+$")


def fail(msg):
    print(f"FAIL: {msg}", file=sys.stderr)
    sys.exit(2)


def parse_cells(text):
    if "# B版" in text:
        text = text.split("# B版", 1)[1]
        chunks = re.split(r"\n---\n", text)
    else:
        chunks = re.findall(r"```\n(.*?)```", text, re.S)
        if not chunks:
            chunks = re.split(r"\n---\n", text)
    cells, seen = [], set()
    for chunk in chunks:
        lines = [ln.rstrip() for ln in chunk.strip().splitlines()]
        head = next((i for i, ln in enumerate(lines) if CELL_RE.match(ln.strip())), None)
        if head is None:
            continue
        m = CELL_RE.match(lines[head].strip())
        cid, title = m.group(1), m.group(2).strip()
        if cid in seen:
            continue
        seen.add(cid)
        body_lines, url = [], ""
        for ln in lines[head + 1:]:
            s = ln.strip()
            if URL_RE.match(s):
                url = s
            elif s.startswith("配圖：") or s.startswith("配圖:"):
                continue  # 本機路徑唔上公開頁
            else:
                body_lines.append(ln)
        body = "\n".join(body_lines).strip("\n").strip()
        if not body:
            fail(f"{cid} 內文空")
        cells.append({"id": cid, "title": title, "body": body, "url": url})
    if not cells:
        fail("抽唔到任何 TH- 格，檢查存檔格式")
    return cells


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("md", help="報thread 每日存檔 .md")
    ap.add_argument("--date", required=True, help="YYYYMMDD")
    ap.add_argument("--data", default="muse-news-data.json")
    ap.add_argument("--html", default="muse-news.html", help="一併驗 HTML 暗色／無名閘")
    a = ap.parse_args()
    if not re.fullmatch(r"\d{8}", a.date):
        fail("--date 要 YYYYMMDD")
    text = Path(a.md).read_text(encoding="utf-8")
    if BANNED_NAME.search(text):
        fail("存檔含禁用名，唔入庫")
    html_path = Path(a.html)
    if html_path.exists():
        html = html_path.read_text(encoding="utf-8").lower()
        if BANNED_NAME.search(html):
            fail("HTML 含禁用名")
        m = WHITE_RE.search(html)
        if m:
            fail(f"HTML 含白色 token {m.group(0)}，要暗色版")
    cells = parse_cells(text)
    wrong = [c["id"] for c in cells if a.date not in c["id"]]
    if wrong:
        fail(f"格號日期同 --date 對唔上：{wrong[:5]}")
    data_path = Path(a.data)
    data = {"title": "MUSE要聞", "days": []}
    if data_path.exists():
        data = json.loads(data_path.read_text(encoding="utf-8"))
    label = f"{a.date[:4]}年{int(a.date[4:6])}月{int(a.date[6:])}日"
    days = [d for d in data.get("days", []) if d.get("date") != a.date]
    days.append({"date": a.date, "date_label": label, "cells": cells})
    days.sort(key=lambda d: d["date"], reverse=True)
    now = datetime.now(ZoneInfo("Asia/Hong_Kong")).strftime("%Y-%m-%d %H:%M HKT")
    out = {"title": "MUSE要聞", "updated_at": now, "days": days}
    blob = json.dumps(out, ensure_ascii=False, indent=1)
    if BANNED_NAME.search(blob):
        fail("輸出含禁用名")
    data_path.write_text(blob + "\n", encoding="utf-8")
    print(f"PASS {a.date} {len(cells)}格 累計{len(days)}日 -> {data_path} ({len(blob.encode())}B)")


if __name__ == "__main__":
    main()
