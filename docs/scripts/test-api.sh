#!/usr/bin/env bash
# 光遇身高与装扮出图 API 连通性测试 (Bash 版)
# 覆盖 4 个公开接口：/、/img/render、/img/cosmetic/{item}/{outfit_id}、/api/v1/resolve-outfits

set -u

GREEN=$'\033[92m'
RED=$'\033[91m'
CYAN=$'\033[96m'
MAGENTA=$'\033[95m'
BOLD=$'\033[1m'
RESET=$'\033[0m'

OUTFIT_ID="956064331"
RENDER_PATH="/img/render?body_id=956064331&bg_x=1920&bg_y=1080&currentHeight_txt=7.00000&scale_txt=1.23456&height_txt=0.5&minHeight_txt=0.2&maxHeight_txt=1.0"

STATS_TOTAL=0
STATS_OK=0
STATS_FAIL=0

TMPDIR_TEST=$(mktemp -d)
trap 'rm -rf "$TMPDIR_TEST"' EXIT

result() {
    local ok=$1 emoji=$2 label=$3 elapsed=$4 detail=$5
    STATS_TOTAL=$((STATS_TOTAL + 1))
    if [ "$ok" = "1" ]; then
        STATS_OK=$((STATS_OK + 1))
        tag="${GREEN}✅ 通过${RESET}"
    else
        STATS_FAIL=$((STATS_FAIL + 1))
        tag="${RED}❌ 失败${RESET}"
    fi
    printf "  %s  %s %s  (%ss)\n" "$tag" "$emoji" "$label" "$elapsed"
    if [ -n "$detail" ]; then
        printf "    %s\n" "$detail"
    fi
}

now_ms() {
    echo $(( $(date +%s%N) / 1000000 ))
}

format_sec() {
    awk "BEGIN{printf \"%.3f\", $1/1000}"
}

test_home() {
    local base=$1
    local out="$TMPDIR_TEST/home.html"
    local start=$(now_ms)
    local meta
    meta=$(curl -sS -o "$out" -w "%{http_code}|%{content_type}|%{size_download}" --max-time 30 "$base/") || meta="000||0"
    local elapsed=$(format_sec "$(( $(now_ms) - start ))")
    local code ctype size
    IFS='|' read -r code ctype size <<< "$meta"
    local ok=0
    if [ "$code" = "200" ] && printf '%s' "$ctype" | grep -qi 'text/html' && [ "${size:-0}" -gt 0 ]; then
        ok=1
    fi
    result "$ok" "🏠" "文档入口" "$elapsed" "HTTP $code, $ctype, $size bytes"
}

test_render() {
    local base=$1
    local out="$TMPDIR_TEST/render.jpg"
    local start=$(now_ms)
    local meta
    meta=$(curl -sS -o "$out" -w "%{http_code}|%{content_type}|%{size_download}" --max-time 30 "$base$RENDER_PATH") || meta="000||0"
    local elapsed=$(format_sec "$(( $(now_ms) - start ))")
    local code ctype size
    IFS='|' read -r code ctype size <<< "$meta"
    local magic
    magic=$(od -An -tx1 -N2 "$out" 2>/dev/null | tr -d ' \n')
    local ok=0
    if [ "$code" = "200" ] && printf '%s' "$ctype" | grep -qi 'image/jpeg' && [ "$magic" = "ffd8" ]; then
        ok=1
    fi
    result "$ok" "🖼️" "渲染 JPEG 图片" "$elapsed" "HTTP $code, $ctype, $size bytes"
}

test_cosmetic() {
    local base=$1
    local out="$TMPDIR_TEST/icon.png"
    local start=$(now_ms)
    local meta
    meta=$(curl -sS -o "$out" -w "%{http_code}|%{content_type}|%{size_download}" --max-time 30 "$base/img/cosmetic/body/$OUTFIT_ID?size=small") || meta="000||0"
    local elapsed=$(format_sec "$(( $(now_ms) - start ))")
    local code ctype size
    IFS='|' read -r code ctype size <<< "$meta"
    local magic
    magic=$(od -An -tx1 -N4 "$out" 2>/dev/null | tr -d ' \n')
    local ok=0
    if [ "$code" = "200" ] && printf '%s' "$ctype" | grep -qi 'image/png' && [ "$magic" = "89504e47" ]; then
        ok=1
    fi
    result "$ok" "🎨" "装扮缩略图 PNG" "$elapsed" "HTTP $code, $ctype, $size bytes"
}

test_resolve() {
    local base=$1
    local out="$TMPDIR_TEST/resolve.json"
    local start=$(now_ms)
    local code
    code=$(curl -sS -o "$out" -w "%{http_code}" --max-time 30 -X POST "$base/api/v1/resolve-outfits" \
        -H "Content-Type: application/json" \
        --data "{\"items\":{\"body\":\"$OUTFIT_ID\"}}") || code="000"
    local elapsed=$(format_sec "$(( $(now_ms) - start ))")
    local body
    body=$(cat "$out" 2>/dev/null || true)
    local ok=0
    if [ "$code" = "200" ] && printf '%s' "$body" | grep -q '"code":200' && printf '%s' "$body" | grep -q '"data"'; then
        ok=1
    fi
    result "$ok" "🏷️" "装扮名称解析" "$elapsed" "HTTP $code, $body"
}

run_line() {
    local name=$1 base=$2
    printf "\n%s%s============================================================%s\n" "$BOLD" "$MAGENTA" "$RESET"
    printf "%s%s  🚀 %s%s\n" "$BOLD" "$MAGENTA" "$name" "$RESET"
    printf "%s%s  🌐 %s%s\n" "$BOLD" "$MAGENTA" "$base" "$RESET"
    printf "%s%s============================================================%s\n" "$BOLD" "$MAGENTA" "$RESET"
    test_home "$base"
    test_render "$base"
    test_cosmetic "$base"
    test_resolve "$base"
}

printf "\n测试装扮 ID：%s\n" "$OUTFIT_ID"

OVERRIDE="${SKYKID_API_BASE:-}"
if [ -n "$OVERRIDE" ]; then
    OVERRIDE="${OVERRIDE%/}"
    run_line "自定义线路" "$OVERRIDE"
else
    run_line "CF 保护主线路 (推荐)" "https://cf-skykid-height-cosmetic-image.vincentzyu233.cn"
    run_line "国内直连备用线路" "https://skykid-height-cosmetic-image.vincentzyu233.cn"
fi

printf "\n%s============================================================%s\n" "$BOLD" "$RESET"
printf "%s  汇总: %s/%s 通过，%s 失败%s\n" "$BOLD" "$STATS_OK" "$STATS_TOTAL" "$STATS_FAIL" "$RESET"
printf "%s============================================================%s\n\n" "$BOLD" "$RESET"

if [ "$STATS_FAIL" -gt 0 ]; then
    exit 1
fi
exit 0
