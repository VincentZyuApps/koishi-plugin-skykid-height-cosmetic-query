"""
光遇身高与装扮出图 API 连通性测试 (Python 版)

覆盖 4 个公开接口：
  GET  /
  GET  /img/render
  GET  /img/cosmetic/{item}/{outfit_id}
  POST /api/v1/resolve-outfits
"""

import json
import os
import sys
import time
import urllib.error
import urllib.request

GREEN = "\033[92m"
RED = "\033[91m"
CYAN = "\033[96m"
MAGENTA = "\033[95m"
BOLD = "\033[1m"
RESET = "\033[0m"

OUTFIT_ID = "956064331"
RENDER_PATH = (
    "/img/render?body_id=956064331&bg_x=1920&bg_y=1080"
    "&currentHeight_txt=7.00000"
    "&scale_txt=1.23456"
    "&height_txt=0.5"
    "&minHeight_txt=0.2"
    "&maxHeight_txt=1.0"
)

PUBLIC_LINES = {
    "CF 保护主线路 (推荐)": "https://cf-skykid-height-cosmetic-image.vincentzyu233.cn",
    "国内直连备用线路": "https://skykid-height-cosmetic-image.vincentzyu233.cn",
}

STATS = {"total": 0, "ok": 0, "fail": 0}


def color_time(seconds):
    if seconds < 0.5:
        return f"{GREEN}{seconds:.3f}s{RESET}"
    if seconds < 1.0:
        return f"{CYAN}{seconds:.3f}s{RESET}"
    return f"{MAGENTA}{seconds:.3f}s{RESET}"


def result(ok, emoji, label, elapsed, detail=None):
    STATS["total"] += 1
    STATS["ok" if ok else "fail"] += 1
    tag = f"{GREEN}✅ 通过{RESET}" if ok else f"{RED}❌ 失败{RESET}"
    print(f"  {tag}  {emoji} {label}  ({color_time(elapsed)})")
    if detail:
        for line in str(detail).split("\n"):
            print(f"    {line}")


def do_request(url, method="GET", body=None):
    start = time.time()
    headers = {"User-Agent": "Mozilla/5.0"}
    data = None
    if body is not None:
        data = json.dumps(body).encode("utf-8")
        headers["Content-Type"] = "application/json"
        headers["Accept"] = "application/json"
    elif "/api/" in url:
        headers["Accept"] = "application/json"
    else:
        headers["Accept"] = "*/*"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            raw = resp.read()
            return resp.status, resp.headers.get("Content-Type", ""), raw, time.time() - start, None
    except urllib.error.HTTPError as exc:
        raw = exc.read()
        return exc.code, exc.headers.get("Content-Type", ""), raw, time.time() - start, None
    except Exception as exc:
        return None, "", b"", time.time() - start, str(exc)


def test_home(base):
    status, content_type, raw, elapsed, err = do_request(f"{base}/")
    if err:
        result(False, "🏠", "文档入口", elapsed, err)
        return
    ok = status == 200 and "text/html" in content_type.lower() and len(raw) > 0
    result(ok, "🏠", "文档入口", elapsed, f"HTTP {status}, {content_type}, {len(raw)} bytes")


def test_render(base):
    status, content_type, raw, elapsed, err = do_request(f"{base}{RENDER_PATH}")
    if err:
        result(False, "🖼️", "渲染 JPEG 图片", elapsed, err)
        return
    is_jpeg = len(raw) >= 2 and raw[0] == 0xFF and raw[1] == 0xD8
    ok = status == 200 and "image/jpeg" in content_type.lower() and is_jpeg
    result(ok, "🖼️", "渲染 JPEG 图片", elapsed, f"HTTP {status}, {content_type}, {len(raw)} bytes")


def test_cosmetic(base):
    url = f"{base}/img/cosmetic/body/{OUTFIT_ID}?size=small"
    status, content_type, raw, elapsed, err = do_request(url)
    if err:
        result(False, "🎨", "装扮缩略图 PNG", elapsed, err)
        return
    is_png = len(raw) >= 4 and raw[:4] == b"\x89PNG"
    ok = status == 200 and "image/png" in content_type.lower() and is_png
    result(ok, "🎨", "装扮缩略图 PNG", elapsed, f"HTTP {status}, {content_type}, {len(raw)} bytes")


def test_resolve(base):
    payload = {"items": {"body": OUTFIT_ID}}
    status, content_type, raw, elapsed, err = do_request(f"{base}/api/v1/resolve-outfits", "POST", payload)
    if err:
        result(False, "🏷️", "装扮名称解析", elapsed, err)
        return
    try:
        data = json.loads(raw.decode("utf-8"))
    except Exception:
        data = None
    ok = status == 200 and isinstance(data, dict) and data.get("code") == 200 and isinstance(data.get("data"), dict)
    detail = f"HTTP {status}, code={data.get('code') if isinstance(data, dict) else None}"
    if isinstance(data, dict) and isinstance(data.get("data"), dict):
        detail += f", body={data['data'].get('body')}"
    result(ok, "🏷️", "装扮名称解析", elapsed, detail)


def get_lines():
    override = os.environ.get("SKYKID_API_BASE", "").strip().rstrip("/")
    if override:
        return {"自定义线路": override}
    return PUBLIC_LINES


def run_line(name, base):
    print(f"\n{BOLD}{MAGENTA}{'=' * 60}{RESET}")
    print(f"{BOLD}{MAGENTA}  🚀 {name}{RESET}")
    print(f"{BOLD}{MAGENTA}  🌐 {base}{RESET}")
    print(f"{BOLD}{MAGENTA}{'=' * 60}{RESET}")
    test_home(base)
    test_render(base)
    test_cosmetic(base)
    test_resolve(base)


def main():
    print(f"\n{BOLD}{CYAN}测试装扮 ID：{OUTFIT_ID}{RESET}")
    try:
        for name, base in get_lines().items():
            run_line(name, base)
    except KeyboardInterrupt:
        print(f"\n{MAGENTA}⚠️  用户中断{RESET}")

    total = STATS["total"]
    ok = STATS["ok"]
    fail = STATS["fail"]
    color = GREEN if fail == 0 else RED
    print(f"\n{BOLD}{'=' * 60}{RESET}")
    print(f"{BOLD}  {color}汇总: {ok}/{total} 通过，{fail} 失败{RESET}")
    print(f"{BOLD}{'=' * 60}{RESET}\n")
    return fail == 0


if __name__ == "__main__":
    sys.exit(0 if main() else 1)
