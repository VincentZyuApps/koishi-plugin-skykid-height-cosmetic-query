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

从 0.3.0-beta.9 起，推荐用部位和完整数字 ID 定位装扮。例如 `body_id=956064331` 指向迁徙季蓝色裙袍，`body-txt_name=true` 强调名称。同一 ID 可能出现在多个部位。整图兼容旧参数 `body_name` 的唯一名称，两者同时传入时优先读取 `body_id`。

从 0.3.0-beta.10 起，整图右下角的图例标明装扮来源。季节为蓝色、活动为粉色、常驻为金色、联动为紫色。其他来源和名称本体为白色。图标上方显示部位，下方显示装扮名。

例如「背带裤」同时对应两件身体装扮。集结季背带裤用 `body_id=4235588648`，三丽鸥大耳狗背带裤用 `body_id=4101175531`。

**常用参数：**

| 参数 | 说明 | 示例 |
| :--- | :--- | :--- |
| `bg_x` / `bg_y` | 输出图片宽高 | `1920` / `1080` |
| `{item}_bg_op` | 单张卡片外框不透明度，默认 20%，内框为其两倍，最高 100%。设为 0 可隐藏两层底色 | `wing_bg_op=20` |
| `{item}-txt_name` | 加强底部名称的字重和字号，保留上方部位标签 | `wing-txt_name=true` |
| `currentHeight_txt` | 当前身高 | `7.00000` |
| `scale_txt` | 体型值（s 值） | `1.23456` |
| `height_txt` | 当前 h 值 | `0.5` |
| `minHeight_txt` | 最低身高 | `0.2` |
| `maxHeight_txt` | 最高身高 | `1.0` |

**请求示例：**
```bash
curl -s -o render.jpg -w '%{http_code} %{content_type} %{size_download}\n' \
  "https://cf-skykid-height-cosmetic-image.vincentzyu233.cn/img/render?body_id=956064331&bg_x=1920&bg_y=1080&currentHeight_txt=7.00000&scale_txt=1.23456&height_txt=0.5&minHeight_txt=0.2&maxHeight_txt=1.0"
```

**返回：** `200`，`image/jpeg` 二进制图片。

### 🎨 2. 获取装扮缩略图

```
GET /img/cosmetic/{item}/{outfit_id}?size=small
```

单品图标和批量查名只按完整数字精确匹配，不支持中文检索或模糊搜索。支持 32 位有符号与无符号表示，`-1` 和 `0` 表示空槽。单品接口的部位、ID 格式或尺寸无效会返回 `422`。合法 ID 缺图时（例如 `body/772190650`）返回问号 PNG 并标记 `X-Outfit-Status: missing`、`Cache-Control: no-store`。少写一位的 `95606433` 不会命中裙袍。正常与空槽分别标记 `ok` 和 `empty`。

**参数：**
- `item`：装扮部位，如 `body`
- `outfit_id`：完整的十进制装扮 ID
- `size`：`minimal` / `small` / `medium` / `large` / `xlarge` / `original`

**请求示例：**
```bash
curl -s -o icon.png -w '%{http_code} %{content_type} %{size_download}\n' \
  "https://cf-skykid-height-cosmetic-image.vincentzyu233.cn/img/cosmetic/body/956064331?size=small"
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
  -d '{"items":{"body":"956064331"}}'
```

**返回示例（200）：**
```json
{
  "code": 200,
  "message": "ok",
  "data": {
    "body": "迁徙季蓝色裙袍"
  }
}
```

### 🌟 4. 项目徽标

`GET /img/logo.png` 返回 192×192 透明 PNG，允许缓存 300 秒。插件按 `imageApiBaseUrl` 保留路径前缀，本地出图时将徽标缓存 30 分钟。Puppeteer 和 Takumi 同时从单品接口读取 48×48 的 `medium` 缩略图，获取失败时保留文字。

QQ Markdown 中，FastAPI 主图、封面、徽标和图标默认用 `origin` 原始 URL。腾讯直接下载，Koishi 不预取，无法提前检测直连失败。局域网后端应选择 `server` 或 `assets`。本地渲染成品单独选择 `server`（默认）或 `assets`。使用 `server` 时，公网地址需允许访问 `/skykid-height-cosmetic-query/logo.png`。该固定路由不占用整图文件额度。使用 `assets` 时，徽标上传另等最多 1.5 秒，超时则沿用原有标题。单品图标的磁盘缓存开关不影响徽标。

`imageApiTimeoutMs` 默认 9999 毫秒。Koishi 访问 FastAPI 时，每次查名、获取徽标、单品图标、主图和附加封面分别计时。封面和单品图标若快速失败可重试，最多两次，等待间隔也计入同一时限。耗尽后立即停止。开发者预览使用相同默认值。资源服务上传和腾讯拉取直链不属于此时限。

### 🏠 5. 文档入口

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
    "body_id": "956064331",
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

icon = requests.get(f"{base}/img/cosmetic/body/956064331", params={"size": "small"}, timeout=30)
print(icon.status_code, icon.headers.get("content-type"), len(icon.content))

resolved = requests.post(
    f"{base}/api/v1/resolve-outfits",
    json={"items": {"body": "956064331"}},
    timeout=30,
)
print(resolved.json())
```

### 🟨 Node.js JavaScript

```javascript
const base = 'https://cf-skykid-height-cosmetic-image.vincentzyu233.cn'
const params = new URLSearchParams({
  body_id: '956064331',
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

const icon = await fetch(`${base}/img/cosmetic/body/956064331?size=small`)
console.log(icon.status, icon.headers.get('content-type'), (await icon.arrayBuffer()).byteLength)

const resolved = await fetch(`${base}/api/v1/resolve-outfits`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ items: { body: '956064331' } }),
})
console.log(await resolved.json())
```

### 🌐 Linux Bash cURL

```bash
base="https://cf-skykid-height-cosmetic-image.vincentzyu233.cn"

curl -s -o render.jpg -w '%{http_code} %{content_type} %{size_download}\n' \
  "$base/img/render?body_id=956064331&bg_x=1920&bg_y=1080&currentHeight_txt=7.00000&scale_txt=1.23456&height_txt=0.5&minHeight_txt=0.2&maxHeight_txt=1.0"
curl -s -o icon.png -w '%{http_code} %{content_type} %{size_download}\n' \
  "$base/img/cosmetic/body/956064331?size=small"
curl -s -X POST "$base/api/v1/resolve-outfits" \
  -H "Content-Type: application/json" \
  -d '{"items":{"body":"956064331"}}'
```

### 🪟 Windows PowerShell cURL（`curl.exe`）

> PowerShell 中直接执行 `curl` 可能会命中 `Invoke-WebRequest` 别名，显式使用 `curl.exe` 才是原生 cURL。

```powershell
$base = "https://cf-skykid-height-cosmetic-image.vincentzyu233.cn"

curl.exe -s -o render.jpg -w "%{http_code} %{content_type} %{size_download}`n" "$base/img/render?body_id=956064331&bg_x=1920&bg_y=1080&currentHeight_txt=7.00000&scale_txt=1.23456&height_txt=0.5&minHeight_txt=0.2&maxHeight_txt=1.0"
curl.exe -s -o icon.png -w "%{http_code} %{content_type} %{size_download}`n" "$base/img/cosmetic/body/956064331?size=small"
curl.exe -s -X POST "$base/api/v1/resolve-outfits" -H "Content-Type: application/json" -d '{\"items\":{\"body\":\"956064331\"}}'
```

### 🪟 Windows CMD cURL（`curl.exe`）

```cmd
set "base=https://cf-skykid-height-cosmetic-image.vincentzyu233.cn"

curl.exe -s -o render.jpg "%base%/img/render?body_id=956064331&bg_x=1920&bg_y=1080&currentHeight_txt=7.00000&scale_txt=1.23456&height_txt=0.5&minHeight_txt=0.2&maxHeight_txt=1.0"
curl.exe -s -o icon.png "%base%/img/cosmetic/body/956064331?size=small"
curl.exe -s -X POST "%base%/api/v1/resolve-outfits" -H "Content-Type: application/json" -d "{\"items\":{\"body\":\"956064331\"}}"
```

### 🪟 Windows PowerShell Native Cmdlet（`Invoke-RestMethod` / `Invoke-WebRequest`）

```powershell
$base = "https://cf-skykid-height-cosmetic-image.vincentzyu233.cn"

$render = Invoke-WebRequest "$base/img/render?body_id=956064331&bg_x=1920&bg_y=1080&currentHeight_txt=7.00000&scale_txt=1.23456&height_txt=0.5&minHeight_txt=0.2&maxHeight_txt=1.0" -OutFile render.jpg -PassThru -UseBasicParsing
"$($render.StatusCode) $($render.Headers['Content-Type'])"

$icon = Invoke-WebRequest "$base/img/cosmetic/body/956064331?size=small" -OutFile icon.png -PassThru -UseBasicParsing
"$($icon.StatusCode) $($icon.Headers['Content-Type'])"

Invoke-RestMethod "$base/api/v1/resolve-outfits" -Method Post -ContentType "application/json" -Body '{"items":{"body":"956064331"}}' | ConvertTo-Json -Depth 5
```

### 🧪 自动化测试脚本（4 语言等价）

默认同时测试 CF 主线和国内直连两条线路的 4 个公开接口，测试装扮 ID 为 `956064331`：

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
