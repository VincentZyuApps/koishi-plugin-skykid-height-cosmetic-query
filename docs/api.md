# 📖 光遇身高与装扮出图 API

> **服务接口地址**：
> - **生产主线（推荐 / Cloudflare 保护）**：`https://cf-skykid-height-cosmetic-image.vincentzyu233.cn`
> - **国内备用（直连低延迟）**：`https://skykid-height-cosmetic-image.vincentzyu233.cn`
>
> 公网客户端只能获取最终渲染图片与公开解析结果，不提供原始素材访问。

## 🔌 公开接口

### 🖼️ 1. 渲染身高装扮图片

```
GET /img/render
```

**常用参数：**

| 参数 | 说明 | 示例 |
| :--- | :--- | :--- |
| `bg_x` / `bg_y` | 输出图片宽高 | `1920` / `1080` |
| `currentHeight_txt` | 当前身高 | `7.00000` |
| `scale_txt` | 体型值（s 值） | `1.23456` |
| `height_txt` | 当前 h 值 | `0.5` |
| `minHeight_txt` | 最低身高 | `0.2` |
| `maxHeight_txt` | 最高身高 | `1.0` |

**请求示例：**
```bash
curl -s -o render.jpg -w '%{http_code} %{content_type} %{size_download}\n' \
  "https://cf-skykid-height-cosmetic-image.vincentzyu233.cn/img/render?bg_x=1920&bg_y=1080&currentHeight_txt=7.00000&scale_txt=1.23456&height_txt=0.5&minHeight_txt=0.2&maxHeight_txt=1.0"
```

**返回：** `200`，`image/jpeg` 二进制图片。

### 🎨 2. 获取装扮缩略图

```
GET /img/cosmetic/{item}/{outfit_id}?size=small
```

**参数：**
- `item`：装扮部位，如 `body`
- `outfit_id`：装扮 ID / 名称
- `size`：`minimal` / `small` / `medium` / `large` / `xlarge` / `original`

**请求示例：**
```bash
curl -s -o icon.png -w '%{http_code} %{content_type} %{size_download}\n' \
  "https://cf-skykid-height-cosmetic-image.vincentzyu233.cn/img/cosmetic/body/772190650?size=small"
```

**返回：** `200`，`image/png` 透明底缩略图。

### 🏷️ 3. 批量解析装扮名称

```
POST /api/v1/resolve-outfits
Content-Type: application/json
```

**请求示例：**
```bash
curl -s -X POST "https://cf-skykid-height-cosmetic-image.vincentzyu233.cn/api/v1/resolve-outfits" \
  -H "Content-Type: application/json" \
  -d '{"items":{"body":"772190650"}}'
```

**返回示例（200）：**
```json
{
  "code": 200,
  "message": "ok",
  "data": {
    "body": "【待标】"
  }
}
```

### 🏠 4. 文档入口

```
GET /
```

返回服务说明页面（HTML）。

## 💡 使用示例

### 🐍 Python

> 依赖 `requests`，可用 `uv run --with requests python your_script.py` 运行。

```python
import requests

base = "https://cf-skykid-height-cosmetic-image.vincentzyu233.cn"
params = {
    "bg_x": 1920,
    "bg_y": 1080,
    "currentHeight_txt": "7.00000",
    "scale_txt": "1.23456",
    "height_txt": "0.5",
    "minHeight_txt": "0.2",
    "maxHeight_txt": "1.0",
}

render = requests.get(f"{base}/img/render", params=params, timeout=30)
print(render.status_code, render.headers.get("content-type"), len(render.content))

icon = requests.get(f"{base}/img/cosmetic/body/772190650", params={"size": "small"}, timeout=30)
print(icon.status_code, icon.headers.get("content-type"), len(icon.content))

resolved = requests.post(
    f"{base}/api/v1/resolve-outfits",
    json={"items": {"body": "772190650"}},
    timeout=30,
)
print(resolved.json())
```

### 🟨 Node.js JavaScript

```javascript
const base = 'https://cf-skykid-height-cosmetic-image.vincentzyu233.cn'
const params = new URLSearchParams({
  bg_x: '1920',
  bg_y: '1080',
  currentHeight_txt: '7.00000',
  scale_txt: '1.23456',
  height_txt: '0.5',
  minHeight_txt: '0.2',
  maxHeight_txt: '1.0',
})

const render = await fetch(`${base}/img/render?${params}`)
console.log(render.status, render.headers.get('content-type'), (await render.arrayBuffer()).byteLength)

const icon = await fetch(`${base}/img/cosmetic/body/772190650?size=small`)
console.log(icon.status, icon.headers.get('content-type'), (await icon.arrayBuffer()).byteLength)

const resolved = await fetch(`${base}/api/v1/resolve-outfits`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ items: { body: '772190650' } }),
})
console.log(await resolved.json())
```

### 🌐 Linux Bash cURL

```bash
base="https://cf-skykid-height-cosmetic-image.vincentzyu233.cn"

curl -s -o render.jpg -w '%{http_code} %{content_type} %{size_download}\n' \
  "$base/img/render?bg_x=1920&bg_y=1080&currentHeight_txt=7.00000&scale_txt=1.23456&height_txt=0.5&minHeight_txt=0.2&maxHeight_txt=1.0"
curl -s -o icon.png -w '%{http_code} %{content_type} %{size_download}\n' \
  "$base/img/cosmetic/body/772190650?size=small"
curl -s -X POST "$base/api/v1/resolve-outfits" \
  -H "Content-Type: application/json" \
  -d '{"items":{"body":"772190650"}}'
```

### 🪟 Windows PowerShell cURL（`curl.exe`）

> PowerShell 中直接执行 `curl` 可能会命中 `Invoke-WebRequest` 别名，显式使用 `curl.exe` 才是原生 cURL。

```powershell
$base = "https://cf-skykid-height-cosmetic-image.vincentzyu233.cn"

curl.exe -s -o render.jpg -w "%{http_code} %{content_type} %{size_download}`n" "$base/img/render?bg_x=1920&bg_y=1080&currentHeight_txt=7.00000&scale_txt=1.23456&height_txt=0.5&minHeight_txt=0.2&maxHeight_txt=1.0"
curl.exe -s -o icon.png -w "%{http_code} %{content_type} %{size_download}`n" "$base/img/cosmetic/body/772190650?size=small"
curl.exe -s -X POST "$base/api/v1/resolve-outfits" -H "Content-Type: application/json" -d '{\"items\":{\"body\":\"772190650\"}}'
```

### 🪟 Windows CMD cURL（`curl.exe`）

```cmd
set "base=https://cf-skykid-height-cosmetic-image.vincentzyu233.cn"

curl.exe -s -o render.jpg "%base%/img/render?bg_x=1920&bg_y=1080&currentHeight_txt=7.00000&scale_txt=1.23456&height_txt=0.5&minHeight_txt=0.2&maxHeight_txt=1.0"
curl.exe -s -o icon.png "%base%/img/cosmetic/body/772190650?size=small"
curl.exe -s -X POST "%base%/api/v1/resolve-outfits" -H "Content-Type: application/json" -d "{\"items\":{\"body\":\"772190650\"}}"
```

### 🪟 Windows PowerShell Native Cmdlet（`Invoke-RestMethod` / `Invoke-WebRequest`）

```powershell
$base = "https://cf-skykid-height-cosmetic-image.vincentzyu233.cn"

$render = Invoke-WebRequest "$base/img/render?bg_x=1920&bg_y=1080&currentHeight_txt=7.00000&scale_txt=1.23456&height_txt=0.5&minHeight_txt=0.2&maxHeight_txt=1.0" -OutFile render.jpg -PassThru -UseBasicParsing
"$($render.StatusCode) $($render.Headers['Content-Type'])"

$icon = Invoke-WebRequest "$base/img/cosmetic/body/772190650?size=small" -OutFile icon.png -PassThru -UseBasicParsing
"$($icon.StatusCode) $($icon.Headers['Content-Type'])"

Invoke-RestMethod "$base/api/v1/resolve-outfits" -Method Post -ContentType "application/json" -Body '{"items":{"body":"772190650"}}' | ConvertTo-Json -Depth 5
```

### 🧪 自动化测试脚本（4 语言等价）

默认同时测试 CF 主线和国内直连两条线路的 4 个公开接口，测试装扮 ID 为 `772190650`：

```bash
# Python 版
uv run python docs/scripts/test-api.py

# Node.js 版
node docs/scripts/test-api.js

# PowerShell 版 (Windows)
powershell -ExecutionPolicy Bypass -File docs/scripts/test-api.ps1

# Bash / WSL 版
bash docs/scripts/test-api.sh
```

调试本机或局域网服务时，可设置 `SKYKID_API_BASE` 只测试指定地址：

```bash
SKYKID_API_BASE="http://192.168.31.37:60704" bash docs/scripts/test-api.sh
SKYKID_API_BASE="http://192.168.31.37:60704" uv run python docs/scripts/test-api.py
SKYKID_API_BASE="http://192.168.31.37:60704" node docs/scripts/test-api.js
```

PowerShell：

```powershell
$env:SKYKID_API_BASE = "http://192.168.31.37:60704"
powershell -ExecutionPolicy Bypass -File docs/scripts/test-api.ps1
```
