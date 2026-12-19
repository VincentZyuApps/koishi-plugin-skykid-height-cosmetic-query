<p align="center">
  <img src="./docs/images/logo.png" width="192" height="192" alt="光遇身高与装扮">
</p>
<h1 align="center">koishi-plugin-skykid-height-cosmetic-query</h1>

[![npm](https://img.shields.io/npm/v/koishi-plugin-skykid-height-cosmetic-query?style=flat-square&logo=npm&logoColor=white)](https://www.npmjs.com/package/koishi-plugin-skykid-height-cosmetic-query)
[![npm-download](https://img.shields.io/npm/dm/koishi-plugin-skykid-height-cosmetic-query?style=flat-square&logo=npm&logoColor=white)](https://npm-stat.com/charts.html?package=koishi-plugin-skykid-height-cosmetic-query)

[![GitHub - FastAPI项目](https://img.shields.io/badge/GitHub-FastAPI%E9%A1%B9%E7%9B%AE-3776AB?logo=github&style=for-the-badge&labelColor=181717)](https://github.com/VincentZyuApps/skykid-height-cosmetic-image-draw-api) [![Gitee - FastAPI项目](https://img.shields.io/badge/Gitee-FastAPI%E9%A1%B9%E7%9B%AE-3776AB?logo=gitee&style=for-the-badge&labelColor=C71D23)](https://gitee.com/vincent-zyu/skykid-height-cosmetic-image-draw-api)<br>
[![GitHub - WinUI & WebUI项目](https://img.shields.io/badge/GitHub-WinUI%20%26%20WebUI%E9%A1%B9%E7%9B%AE-F7DF1E?logo=github&style=for-the-badge&labelColor=181717)](https://github.com/VincentZyuApps/SkyModelViewerWinuiAndWebui) [![Gitee - WinUI & WebUI项目](https://img.shields.io/badge/Gitee-WinUI%20%26%20WebUI%E9%A1%B9%E7%9B%AE-F7DF1E?logo=gitee&style=for-the-badge&labelColor=C71D23)](https://gitee.com/vincent-zyu/SkyModelViewerWinuiAndWebui)<br>
[![GitHub - Koishi插件](https://img.shields.io/badge/GitHub-Koishi%E6%8F%92%E4%BB%B6-5546A3?logo=github&style=for-the-badge&labelColor=181717)](https://github.com/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query) [![Gitee - Koishi插件](https://img.shields.io/badge/Gitee-Koishi%E6%8F%92%E4%BB%B6-5546A3?logo=gitee&style=for-the-badge&labelColor=C71D23)](https://gitee.com/vincent-zyu/koishi-plugin-skykid-height-cosmetic-query)<br>
[![GitHub - VitePress文档页](https://img.shields.io/badge/GitHub-VitePress%E6%96%87%E6%A1%A3%E9%A1%B5-646CFF?logo=github&style=for-the-badge&labelColor=181717)](https://github.com/VincentZyuApps/skykid-height-cosmetic-image-query-vitepress-doc-page) [![Gitee - VitePress文档页](https://img.shields.io/badge/Gitee-VitePress%E6%96%87%E6%A1%A3%E9%A1%B5-646CFF?logo=gitee&style=for-the-badge&labelColor=C71D23)](https://gitee.com/vincent-zyu/skykid-height-cosmetic-image-query-vitepress-doc-page)

[![Koishi Forum](https://img.shields.io/badge/Koishi%20Forum-13891-5546A3?style=for-the-badge&logo=data%3Aimage%2Fpng%3Bbase64%2CiVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABU0lEQVR42p2UQSsFYRSGnxnqLuytKWKpKFkQNsS%2FsOHPWPADLCmxU5S7UzYWNrJR7lYiRF2FeWzOMKZ7mXHqNNP5vvP2nu%2B850CY2lP4X1K31ZbaDm%2BpO%2Bpyp5wfAXVEPfRvO1JHf4AVQGbUh7j4EZ4VkrNCXPVRnf3CUBN1SH2KC28VGOV3ntRhNclZHdcAKYM11QR1oVBOXctzFlNgBTC8qmXxPQEegbVeYApIgJT6tg%2F0AdMp0B%2FBpCabK2AAmAAa%2F2GRBft1oBFPkqTAba7LCiAfQC9wClwAY1HJHepuiO29Yrsf1Dn1uiDU3RTYCtTkl1Leg8k9MB4NGgReI28rV3azgyCz0og01Xl1Uz1QX8uCTELm3UbkTF1VJ9Wr0tn3iBSGdjYG0XivE3VN3VD31PM4a3cc2tIGGI0VkTO7rLxGuiy25ejmjfqsvkSXui62TxaK03td4FXTAAAAAElFTkSuQmCC&logoColor=white)](https://forum.koishi.xyz/t/topic/13891)
[![QQ群](https://img.shields.io/badge/QQ群-1085190201-12B7F5?style=flat-square&logo=qq&logoColor=white)](https://qm.qq.com/q/ZN7fxZ3qCq)

<h2>💬 交流反馈</h2>
<p>🐛 Bug 反馈 / 💡 建议 / 👨‍💻 插件开发交流，欢迎加群：</p>
<p><del>💬 插件使用问题 / 🐛 Bug反馈 / 👨‍💻 插件开发交流，欢迎加入QQ群：<b>259248174</b>   🎉（这个群G了）</del></p> 
<p>💬 插件使用问题 / 🐛 Bug反馈 / 👨‍💻 插件开发交流，欢迎加入QQ群：<b>1085190201</b> 🎉</p>
<p>💡 在群里直接艾特我，回复的更快哦~ ✨</p>

🌌 查询国服光遇的玩家身高信息捏。当前推荐使用 **离线扫码链接解析**（`https://sky.thatg.co/o=...`）；原 **好友码联网查询**（基于 `sky.cesgao.cn`）因上游 API 已 G 暂不可用。

> ⚠️ **好友码联网查询 API 已失效（G 了）**：原 `sky.cesgao.cn` 好友码查询接口已不可用，依赖 `src/services/friend-code` 的传统好友码模式暂时无法使用。作者后续考虑将该部分源代码标记为弃用、直接移除，或自建类似效果的 API 替代。请优先使用下方的离线扫码链接 / 二维码图片本地解析。

- `【二维码截图】`：发送游戏内「线下活动外观」二维码截图，机器人会自动识别。
- `【扫码链接】`：以 `https://sky.thatg.co/o=` 开头的完整链接。本地零外部依赖极速解码，**不消耗好友码**，安全快捷。
- `【好友码】`：旧格式示例为 `1A2B-3C4D-5E6F` 或 `1A2B3C4D5E6F`。原好友码查询 API 已失效，请改用二维码截图或扫码链接。

## 扫码数据和图片

链接和二维码在 Koishi 本地解码。装扮按部位与完整数字 ID 查名、取图，中文名只用于显示。查名失败时保留 ID。默认启用六种附加封面，因此文字和本地出图也会向绘图后端发送身高数值与装扮 ID，不发送二维码、原链接或 UUID。

| 输出 | 图片处理 |
| --- | --- |
| `.text` | 默认先放封面，正文标题带 Logo，装扮图标紧挨对应的部位和中文名。QQ 官方 Bot 使用一条 Markdown，发送失败时回退为普通文字和可用的封面。 |
| `.forward` | 默认首节点放封面，状态节点带 Logo。十件装扮的图标和中文名按行放在同一个装扮节点内。 |
| `.pptr`、`.takumi` | Koishi 直连后端获取 Logo 和装扮图标，本地合成。普通消息先发可选封面，再发本地图。QQ Markdown 分别按来源托管。 |
| `.api` | FastAPI 主整图。QQ Markdown 可使用公网直链。 |
| `.md-style`、`.md-table` | 可附加封面，标题 Logo 和每件装扮的图标共用 FastAPI 图片托管方式。 |

**QQ Markdown 按图片来源配置。** 使用默认的公网 FastAPI 时，保持 `origin` 即可。腾讯直接拉取原图，整图链接包含身高数值和装扮 ID。使用局域网后端时，请将 `qqMarkdownApiImageStorageMode` 改为 `server` 并配置公网 `selfUrl`，或选择能返回公网地址的 `assets` 服务。

本地成品图默认用 `server`，按数量自动清理。选择 `assets` 时插件仅上传，由资源服务管理文件。托管失败时图片指令回退普通消息，附加封面或图标可单独省略。普通消息和本地出图所用的素材不受这两项设置影响。

**从 beta.14 或更早版本升级** 请重新选择上述托管方式，并按毫秒填写出图超时。旧配置不会自动换算或迁移。

## 📌 指令

默认前缀是 `测身高`。默认前缀别名是 `查询光崽身高装扮`、`查询光崽身高`、`查询光崽装扮`、`查询身高`、`查询装扮`，每个前缀都会和相同后缀组合成可用指令。此外，直接发送纯前缀（如 `测身高` 或 `查询光崽身高装扮`）也可快捷呼出帮助菜单。

```text
测身高
测身高.帮助
测身高.pptr 【二维码截图 / 扫码链接】
测身高.text 【二维码截图 / 扫码链接】
测身高.forward 【二维码截图 / 扫码链接】
测身高.takumi 【二维码截图 / 扫码链接】
测身高.api 【二维码截图 / 扫码链接】
测身高.md-style 【二维码截图 / 扫码链接】
测身高.md-table 【二维码截图 / 扫码链接】

查询光崽身高装扮.pptr 【二维码截图 / 扫码链接】
查询光崽身高.pptr 【二维码截图 / 扫码链接】
```

## 🧪 测试模式

所有查询命令都支持 `--dry` / `--dryrun`。测试模式跳过真实账号查询，使用假数据测试文字和图片样式。出图、封面、徽标和装扮图标仍可能访问绘图服务。

```text
测身高.pptr --dryrun
测身高.text --dry
测身高.forward --dryrun
测身高.takumi --dryrun
测身高.api --dryrun
测身高.md-style --dryrun
测身高.md-table --dryrun
```

## 🌄 选择 FastAPI 主图背景

升级出图服务到 `0.3.1-beta.17` 或更高版本后，可以给 `测身高.api` 加下列选项。去掉 `--dry` 并附上二维码或扫码链接即可用于实际查询。

```text
测身高.api --dry --bg-index 37
测身高.api --dry --bg-color 蓝色
测身高.api --dry -b 37 -c pink
测身高.api --dry --bg random
```

- `--bg-index`、`--bg`、`-b` 选择从 1 开始的编号。编号和颜色同时出现时只看编号，编号无效会提示重新选择。
- `--bg-color`、`-c` 接受中文或英文颜色，如 `蓝色`、`blue`。服务端从具有该主色的背景中随机选一张，QQ 直连、托管和失败重发共用选中的编号。
- 不带选项时沿用管理员预设，不额外请求选图接口。`--bg random` 只在本次主图中取消预设背景，其他参数和附加封面保持原样。

## 🌙 深色模式

Puppeteer 和 Takumi 出图命令支持 `-d` / `--dark` / `--darkmode`。可选值：`true` / `false` / `on` / `off` / `dark` / `light` / `深色` / `浅色`。

```text
查询光崽身高装扮.pptr 【扫码链接】 -d true
查询光崽身高装扮.pptr 【扫码链接】 --dark on
查询光崽身高装扮.takumi 【扫码链接】 --dark dark
查询光崽身高装扮.takumi 【扫码链接】 --darkmode 深色
```

## 🛠️ 调试参数

所有查询命令支持 `-v` / `--verbose`，会在 session 和 console 打印本次命令解析到的详细参数。

```text
查询光崽身高装扮.pptr --dryrun -v
```

## 🖼️ 输出方式

- 📝 `text` 文字与装扮图标
- 📨 `forward`：OneBot 合并转发
- 🖼️ `pptr`：Puppeteer 出图
- ⚡ `takumi`：`@takumi-rs/wasm` 出图
- 🌐 `api`：调用外部 Fastapi Pillow画图后端出图
- 💫 `md-style`：QQ 官方 Bot Markdown 格式风格
- 📊 `md-table`：QQ 官方 Bot Markdown 表格

## 💬 QQ 官方 Bot Markdown

QQ Markdown 相关输出仅支持 Koishi 的 QQ 官方 Bot 平台，非 QQ 平台不会 fallback 成其他格式。默认注册 `.md-style` 和 `.md-table`，并启用帮助及 API、Puppeteer、Takumi 的 Markdown 输出。

按钮行为由 `qqMarkdownButtonMode` 控制，默认勾选所有 append 行为，不勾选 standalone。`append-api-image` / `append-pptr-image` / `append-takumi-image` 需要对应的内联图片开关为 `true` 才能挂按钮；否则默认静默跳过，只有开启 `verboseSessionLog` / `verboseConsoleLog` 才会提示。

## 📱 线下活动外观二维码获取指引

若没有生成好友码（或好友码接口失效），可直接截取游戏内“线下活动外观二维码”直接发送给机器人识别测算：

<p align="center">
  <img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/help/offline-qrcode/index.compact.png" width="600" alt="线下活动外观二维码获取指引">
</p>

> ↑ 提示：截图中的设置 UI 包含较多英文是因为截取指引时测试设备的系统语言设置为了英文，该截图流程实际完全来源于《光·遇》国服客户端，国内玩家对照相同位置操作即可。

Puppeteer / Takumi 是本地生成图片。若要嵌入 QQ Markdown，需要通过 `server` 或 `assets` 生成公网图片 URL；server 模式缓存目录为 `ctx.baseDir/cache/skykid-height-cosmetic-query`，暴露路由为 `/skykid-height-cosmetic-query/cache/:name`。

## 🖼️ 效果预览

<details>
<summary>开发者工具 · 一键生成和审核 6 张原生预览图</summary>

在安装好依赖的 Yarn 4 工作区内进入本插件目录。使用 Node.js 22 或更高版本和本机 Chrome / Edge，默认字体位于工作区的 `data/fonts/LXGWWenKaiMono-Regular.ttf`。

```bash
yarn preview:generate-preview-images --open
yarn preview:generate-preview-images --base-url http://127.0.0.1:60704
yarn preview:generate-preview-images --preset 3
yarn preview:generate-preview-images --mode live --renderer pptr --preset 2 --dark
```

默认从插件的绘图服务获取图片和中文名。每次运行只把所选图片、`index.html` 和 `manifest.json` 写入已忽略的 `temp/preview/`。打开对比页可以筛选、放大、滑动对照新旧图片。只审核当前批次列出的文件。

| 参数 | 用途 |
| --- | --- |
| `--mode dryrun\|live\|all` | 假数据和脱敏实测样本，默认两组。不会查询好友码或发送 QQ 消息。 |
| `--renderer pptr\|takumi\|api\|all` | 默认包含三种渲染器。FastAPI 返回的 JPEG 会转为 PNG。 |
| `--preset 1\|2\|3` | live 使用国服白鸟斗、猫猫头或美西螈，默认白鸟斗。 |
| `--base-url` | 指定绘图服务，支持路径前缀。 |
| `--browser`、`--font` | 指定浏览器和霞鹜文楷的路径。 |
| `--light`、`--dark` | Puppeteer 和 Takumi 默认将白天与黑夜按原尺寸左右拼成一张 PNG，左浅右深。指定其中一个选项可只生成对应主题。FastAPI 保持单图。 |
| `--open` | 生成后打开对比页。 |

单张失败会打印文件名和原因，继续处理其他图片，末尾输出成功数与总数。有失败时退出码非零，禁止写回。缺少徽标或查名失败时可以沿用原始标题或样本名称，控制台和对比页会标出警告。其余 8 张 Text、Forward、QQ Markdown Style 和 Table 由开发者手动截图。

开发者审核并明确同意后，执行 `yarn preview:replace-preview-images` 并按提示输入确认语。脚本校验批次和新旧文件的 SHA-256，备份到 `temp/preview-backups/<批次号>/`，仅复制本批有变化的原生图片，不重新渲染。详见 [AGENTS.md](./AGENTS.md)。

</details>

### 🧪 测试模式 dryrun

| 输出方式 | 预览 |
| --- | --- |
| pptr<br>（浏览器截图出图）<br>`查询光崽身高装扮.pptr` | <img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/dryrun/preview.dryrun.pptr.png" width="420" alt="dryrun pptr preview"> |
| api<br>（外部 Pillow 后端出图）<br>`查询光崽身高装扮.api` | <img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/dryrun/preview.dryrun.api.png" width="420" alt="dryrun api preview"> |
| forward<br>（OneBot 合并转发）<br>`查询光崽身高装扮.forward` | <img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/dryrun/preview.dryrun.forward.png" width="420" alt="dryrun forward preview"> |
| takumi<br>（wasm 渲染图片）<br>`查询光崽身高装扮.takumi` | <img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/dryrun/preview.dryrun.takumi.png" width="420" alt="dryrun takumi preview"> |
| text<br>（直接拼接文本）<br>`查询光崽身高装扮.text` | <img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/dryrun/preview.dryrun.text.png" width="420" alt="dryrun text preview"> |
| md-style<br>（QQ Markdown 格式风格）<br>`查询光崽身高装扮.md-style` | <img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/dryrun/preview.dryrun.qqmd-style.png" width="420" alt="dryrun qqmd-style preview"> |
| md-table<br>（QQ Markdown 表格模式）<br>`查询光崽身高装扮.md-table` | <img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/dryrun/preview.dryrun.qqmd-table.png" width="420" alt="dryrun qqmd-table preview"> |

### 🌐 真实查询 live

#### 🖼️ Puppeteer 浏览器截图出图 (`.pptr`)

> 💡 **指令调用**：`测身高.pptr [二维码截图/扫码链接]`（别名：`查询光崽身高装扮.pptr` 等）<br>
> 📌 **方式解析**：调用无头浏览器渲染 HTML/CSS 卡片后截图生成图片，排版精美细腻，支持深浅色模式与自定义字体。

↓ 实际效果预览：

<img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/live/preview.live.pptr.png" width="600" alt="live pptr preview">

---

#### 🌐 外部 Pillow 后端出图 (`.api`)

> 💡 **指令调用**：`测身高.api [二维码截图/扫码链接]`（别名：`查询光崽身高装扮.api` 等）<br>
> 📌 **方式解析**：调用本地或远程 Fastapi Pillow 绘图后端接口极速合成高清游戏卡片，内置周年庆全套饰品双层内框排版。

↓ 实际效果预览：

<img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/live/preview.live.api.png" width="600" alt="live api preview">

---

#### 📨 OneBot 合并转发消息 (`.forward`)

> 💡 **指令调用**：`测身高.forward [二维码截图/扫码链接]`（别名：`查询光崽身高装扮.forward` 等）<br>
> 📌 合并转发通过首节点展示封面。状态节点显示项目徽标，装扮节点按部位展示图标与中文名。下方历史截图仅供参考。

↓ 实际效果预览：

<img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/live/preview.live.forward.png" width="500" alt="live forward preview">

---

#### ⚡ Takumi wasm 极速出图 (`.takumi`)

> 💡 **指令调用**：`测身高.takumi [二维码截图/扫码链接]`（别名：`查询光崽身高装扮.takumi` 等）<br>
> 📌 **方式解析**：基于 `@takumi-rs/wasm` 本地编译级快速渲染卡片图片，毫秒级响应，开销极低。

↓ 实际效果预览：

<img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/live/preview.live.takumi.png" width="600" alt="live takumi preview">

---

#### 📝 文字与装扮图标 (`.text`)

> 💡 **指令调用**：`测身高.text [二维码截图/扫码链接]`（别名：`查询光崽身高装扮.text` 等）<br>
> 📌 回复里的身高和装扮名称可以直接复制。关闭 `textShowApiCover` 和 `textShowInlineImages` 后只发文字。下方为历史截图。

↓ 实际效果预览：

<img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/live/preview.live.text.png" width="500" alt="live text preview">

---

#### 💫 QQ 官方 Markdown 格式风格 (`.md-style`)

> 💡 **指令调用**：`测身高.md-style [二维码截图/扫码链接]`（别名：`查询光崽身高装扮.md-style` 等）<br>
> 📌 **方式解析**：QQ 官方 Bot 原生 Markdown 格式流输出，装扮文字左侧支持嵌入 10×10 ~ 192×192 单品微标小图与底部交互按钮。

↓ 实际效果预览：

<img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/live/preview.live.qqmd-style.png" width="500" alt="live qqmd-style preview">

---

#### 📊 QQ 官方 Markdown 表格模式 (`.md-table`)

> 💡 **指令调用**：`测身高.md-table [二维码截图/扫码链接]`（别名：`查询光崽身高装扮.md-table` 等）<br>
> 📌 **方式解析**：QQ 官方 Bot 原生 Markdown 表格输出，部位与装扮图文合并单元格排版，整齐规范，移动端自适应良好。

↓ 实际效果预览：

<img src="https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/docs/images/preview/live/preview.live.qqmd-table.png" width="500" alt="live qqmd-table preview">

---

## 📲 智能输入流转与二维码识别

插件现已支持 **全自动三合一多模态输入**（直接参数 / 引用带图消息 / 空参交互等待）：

```mermaid
flowchart TD
    A["用户触发指令 (如: 测身高.pptr)"] --> B{"是否有直接输入参数?"}
    B -- 有 --> E["提取原始参数"]
    B -- 无 --> C{"是否有引用消息 session.quote?"}
    C -- 有 --> E2["从 quote.content 提取文本或图片"]
    C -- 无 --> D["向会话发起 session.prompt() 提示用户发送"]
    D --> F{"等待超时前是否收到用户回复?"}
    F -- 超时 --> G["提示: ⌛ 等待输入超时，已取消本次查询"]
    F -- 收到回复 --> H{"是否命中 promptExitWords 退出词?"}
    H -- 命中退出词 --> I["提示: 🚪 已取消本次查询"]
    H -- 正常输入 --> E3["提取回复中的文本或图片元素"]
    E --> J{"输入中是否包含图片元素 (h.select img)?"}
    E2 --> J
    E3 --> J
    J -- 包含图片 --> K["下载图片 ➔ 纯 JS (jimp + jsqr) 扫码提取 URL"]
    J -- 纯文本 --> L{"是否为 sky.thatg.co 离线扫码链接?"}
    K -- 成功解析到离线链接 --> M["进入离线数据解码与出图渲染管线"]
    L -- 是 --> M
    L -- 否 --> O["旧版 12 位好友码查询（原 API 已失效）"]
    K -- 未能识别出二维码 --> N["提示: ❌ 未能在图片中识别到有效二维码"]
```

- 📷 **扫码图片支持**：直接发送游戏内保存的二维码名片截图，纯前端算法解码，无需手动提取长链接。
- 💬 **上下文引用**：引用二维码截图或扫码链接，回复 `测身高.text` 即可解析。
- ⏳ **交互式会话**：只发送 `测身高.text` 等查询指令，按提示发送二维码截图或扫码链接。默认等待 30 秒，发送 `取消` 或 `0` 即可退出。

---

## ⚙️ 配置项

### 🌐 后端设置

> ⚠️ 原 `sky.cesgao.cn` 好友码查询 API 已失效（G 了），下列与旧好友码接口相关的配置暂时无法提供查询服务；作者后续考虑将 `src/services/friend-code` 相关源码标记为弃用、直接移除，或自建类似效果的 API 替代。离线扫码链接 / 二维码解析不受影响。

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `baseUrl` | `string` | `https://sky.cesgao.cn` | `sky.cesgao.cn` 基础地址。⚠️ 该上游好友码 API 已 G，后续可能弃用/移除或替换为自建 API。 |
| `powChallengePathSuffix` | `string` | `/web/v1/pow/challenge` | POW challenge 接口相对路径（固定接口，暂不可修改）。 |
| `queryHeightPathSuffix` | `string` | `/web/v1/query` | 身高查询接口相对路径（固定接口，暂不可修改）。 |
| `httpTimeout` | `number` | `75` | HTTP 总超时时间，单位秒。 |
| `queryTimeout` | `number` | `60` | 提交给查询接口的 `timeout` 参数，单位秒。 |
| `queryAction` | `string` | `delete` | 提交给查询接口的 `action` 参数；默认会消费一次性好友码。⚠️ 上游 API 已 G，此项后续可能随旧好友码接口一并弃用/移除。 |
| `powMaxNonce` | `number` | `20000000` | POW 最大尝试 nonce。 |
| `sendRunningTip` | `boolean` | `true` | 查询前是否发送“⏳ 正在查询”提示。 |
| `userAgent` | `string` | `Edge/Chrome UA` | 请求查询接口时使用的 User-Agent。 |

### 📌 指令设置

#### 📌 通用前缀设置

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `commandPrefix` | `string` | `测身高` | 查询指令共同前缀；实际命令格式为 `前缀.后缀`。直接发送纯前缀亦可快捷呼出帮助。 |
| `commandPrefixAliases` | `string[]` | `查询光崽身高装扮`, `查询光崽身高`, `查询光崽装扮`, `查询身高`, `查询装扮` | 查询指令前缀别名；每个别名都会和相同后缀组合成指令 alias，例如 `查询光崽身高装扮.pptr`。 |

#### ❔ 帮助指令设置

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `enableHelpCommand` | `boolean` | `true` | 注册帮助指令。 |
| `helpCommandSuffix` | `string` | `帮助` | 帮助指令后缀。 |

#### 📝 文字指令设置

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `enableTextCommand` | `boolean` | `true` | 注册文字查询指令。 |
| `textCommandSuffix` | `string` | `text` | 文字指令后缀。 |
| `textShowApiCover` | `boolean` | `true` | 在回复开头附加 FastAPI 封面图。 |
| `textShowInlineImages` | `boolean` | `true` | 正文显示 Logo 和单品图标。QQ 官方 Bot 使用 QQ Markdown 的图片托管和图标尺寸设置。 |

#### 📨 合并转发指令设置

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `enableForwardCommand` | `boolean` | `true` | 注册合并转发查询指令。 |
| `forwardCommandSuffix` | `string` | `forward` | 合并转发指令后缀。 |
| `forwardShowApiCover` | `boolean` | `true` | 合并转发是否在首节点附加 FastAPI 封面图；Koishi 获取失败时省略封面。 |
| `forwardShowInlineImages` | `boolean` | `true` | 状态节点显示 Logo，装扮节点逐行显示图标和中文名。 |
| `forwardPlatforms` | `Array<ForwardPlatformConfig>` | `onebot(否), red(否), discord(否)` | 允许合并转发的平台与引用策略列表表格；配置平台名称、是否quote触发指令的消息以及是否启用。 |

#### 🖼️ 本地开源渲染出图设置

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `enablePptrCommand` | `boolean` | `true` | 注册本地开源 Puppeteer 出图查询指令。 |
| `pptrCommandSuffix` | `string` | `pptr` | Puppeteer 出图指令后缀。 |
| `enableTakumiCommand` | `boolean` | `true` | 注册本地开源 Takumi wasm 出图查询指令。 |
| `takumiCommandSuffix` | `string` | `takumi` | Takumi wasm 出图指令后缀。 |

#### 🌐 开源可自建 API 出图设置

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `enableApiCommand` | `boolean` | `true` | 注册开源可自建 FastAPI Pillow 后端出图查询指令。 |
| `apiCommandSuffix` | `string` | `api` | 开源可自建 FastAPI Pillow 后端出图指令后缀。 |

#### 💫 QQ Markdown 指令设置

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `enableQqMdTableCommand` | `boolean` | `true` | 注册 QQ Markdown 表格模式查询指令；仅 QQ 官方 Bot 平台支持。 |
| `qqMdTableCommandSuffix` | `string` | `md-table` | QQ Markdown 表格模式指令后缀。 |
| `enableQqMdStyleCommand` | `boolean` | `true` | 注册 QQ Markdown 格式风格查询指令；仅 QQ 官方 Bot 平台支持。 |
| `qqMdStyleCommandSuffix` | `string` | `md-style` | QQ Markdown 格式风格指令后缀。 |
| `qqMarkdownPlatforms` | `Array<ForwardPlatformConfig>` | `qq(是)` | 允许 QQ Markdown 渲染的平台列表表格（固定只读，仅支持官方 QQ 平台）。 |

### 💬 通用输出设置

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `enableQuote` | `boolean` | `true` | 回复时是否引用触发消息。 |
| `textMaxLength` | `number` | `1500` | 文字正文长度上限，图片数据不计入长度。 |
| `hideFullUuid` | `boolean` | `true` | 是否不显示完整 UUID；开启后显示前 10 个字符并追加 `......`，关闭后显示完整 UUID。 |
| `showFullUnknownOutfitId` | `boolean` | `true` | 未知装扮是否显示完整 ID；默认显示完整 ID `未知装扮(123456)`，关闭时显示为 `未知装扮(123...)`。 |
| `useCustomFont` | `boolean` | `true` | 是否使用自定义字体路径；开启后会检查 `ctx.baseDir/data/fonts/LXGWWenKaiMono-Regular.ttf`，缺失或 hash 校验失败时尝试从 Gitee / GitHub 下载；关闭后 Puppeteer / Takumi 使用系统默认字体，并跳过字体下载。 |
| `outfitFeedbackNotice` | `string` | `📢 若发现装扮物品的中文标注...` | 装扮标注反馈提示（固定只读，在所有 8 种指令返回形式末尾展示联系作者 @VincentZyu 的反馈渠道）。 |

### ⏳ 交互式输入与二维码设置

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `enablePromptInput` | `boolean` | `true` | 缺少参数时是否启用多轮交互等待输入（支持发送图片二维码、离线链接或旧好友码；⚠️ 好友码上游 API 已 G/失效）。 |
| `promptTimeout` | `number` | `30` | 交互式等待用户输入的超时时间，单位秒。 |
| `promptExitWords` | `string[]` | `['取消', 'exit', 'quit', '0', '-1']` | 交互式等待时主动取消查询的关键词列表表格（忽略大小写与首尾空格）。 |

### 🖼️ Puppeteer 出图设置

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `pptrWidth` | `number` | `880` | Puppeteer 图片宽度。 |
| `pptrDeviceScaleFactor` | `number` | `2.5` | Puppeteer 截图设备像素比，越高越清晰但图片体积越大。 |
| `pptrImageType` | `"png" \| "jpeg" \| "webp"` | `png` | Puppeteer 图片类型。 |
| `pptrCardColorMode` | `"solid" \| "fixed" \| "random"` | `random` | Puppeteer 装扮图标底色。`solid` 统一使用主题色，`fixed` 按部位和装扮固定配色，`random` 每次出图随机配色。空槽始终为灰色。 |
| `pptrQuality` | `number` | `90` | Puppeteer 图片质量；`png` 无效。 |
| `pptrFontPath` | `string` | `process.cwd()/data/fonts/LXGWWenKaiMono-Regular.ttf` | Puppeteer 字体路径；运行时会映射到 `ctx.baseDir/data/fonts/LXGWWenKaiMono-Regular.ttf`，留空则使用系统默认字体。 |
| `pptrShowRenderInfo` | `boolean` | `true` | Puppeteer 回复中是否显示渲染耗时。 |
| `pptrShowApiCover` | `boolean` | `true` | Puppeteer 出图是否附加 FastAPI 封面；Koishi 获取失败时省略封面。 |

### ⚡ Takumi wasm 出图设置

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `takumiWidth` | `number` | `880` | Takumi 图片宽度。 |
| `takumiDarkMode` | `boolean` | `false` | Takumi 默认是否使用深色模式。 |
| `takumiFontPath` | `string` | `process.cwd()/data/fonts/LXGWWenKaiMono-Regular.ttf` | Takumi 字体路径；运行时会映射到 `ctx.baseDir/data/fonts/LXGWWenKaiMono-Regular.ttf`。 |
| `takumiShowRenderInfo` | `boolean` | `true` | Takumi 回复中是否显示渲染耗时。 |
| `takumiShowApiCover` | `boolean` | `true` | Takumi 出图是否附加 FastAPI 封面；Koishi 获取失败时省略封面。 |

### 🌐 API 出图设置

后端开源，默认使用作者提供的公网 CF 线路。也可以将 `imageApiBaseUrl` 改为自建地址，例如 `http://127.0.0.1:60704`。升级时先更新并重启后端，已有插件配置中的显式值优先。

FastAPI 在主图和附加封面中直接绘制项目徽标。普通文字消息、合并转发、Puppeteer 和 Takumi 从 `/img/logo.png`、`/img/cosmetic/{slot}/{id}?size=medium` 并行读取素材，插件在内存中缓存徽标 30 分钟、单品图标 5 分钟。普通消息中的徽标和单品图标均为 48×48 像素，实际显示大小由客户端决定。关闭封面或封面失败时仍可显示正文图片。单件图标获取失败时保留 🏷️ 和文字。

查名、徽标、每个图标、整图和封面分别计时。封面和图标遇到临时故障最多重试 2 次，首次请求、重试和间隔共用单次资源的预算。耗尽预算立即停止。开发者预览使用同一默认值。该设置不控制腾讯直连、资源上传和本地绘图耗时。

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `imageApiBaseUrl` | `string` | `https://cf-skykid-height-cosmetic-image.vincentzyu233.cn` | 统一用于查名、项目徽标、单品图标与整图。支持路径前缀。 |
| `imageApiPath` | `string` | `/img/render` | 外部出图 API 图片路径；默认对接 Fastapi Pillow画图后端的 `/img/render`。背景、logo、字体和版式建议在 Fastapi Pillow画图后端的 `config/config.yaml` 调整。 |
| `imageApiTimeoutMs` | `number` | `9999` | 每个 FastAPI 资源的总等待时间，单位毫秒，包含重试及间隔。 |
| `imageApiWidth` | `number` | `1920` | 传给外部出图 API 的 `bg_x` 输出宽度。 |
| `imageApiHeight` | `number` | `1080` | 传给外部出图 API 的 `bg_y` 输出高度。 |
| `imageApiShowOutfitName` | `boolean` | `true` | 是否显示具体装扮名称，对应 `body-txt_name` / `hair-txt_name` 等参数。 |
| `imageApiExtraQueryParams` | `string` | 空字符串 | 追加或覆盖 FastAPI 出图参数，例如 `gm=20&title_txt=光崽档案`。从后端 beta.15 起，填写 `show_project_logo=false` 可隐藏整图及附加封面的标题徽标。详见 `/koishi-query-doc`。 |
| `imageApiShowRenderInfo` | `boolean` | `true` | API 出图回复中是否显示查询和出图总耗时。 |

### 💬 QQ 官方 Bot Markdown 适配设置

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `qqMarkdownButtonMode` | `string[]` | append 除 standalone 外全部勾选 | QQ Markdown 按钮发送行为；包含 `standalone` / `append-api-image` / `append-md-style` / `append-md-table` / `append-pptr-image` / `append-takumi-image`（按指令字典序排列）。 |
| `qqMarkdownKeyboardJson` | `string` | 四行八键 | 默认键盘跟随已启用指令及其后缀，支持自定义 JSON。 |
| `qqMarkdownApiImageStorageMode` | `origin` / `server` / `assets` | `origin` | FastAPI 主整图、附加封面、Markdown Logo 和单品图标。 |
| `qqMarkdownLocalImageStorageMode` | `server` / `assets` | `server` | Puppeteer、Takumi 本地成品图。 |
| `qqMarkdownImageSelfUrl` | `string` | 空字符串 | server 模式公网 URL 覆盖值；留空则回退 `ctx.server.config.selfUrl`。 |
| `qqMarkdownImageMaxFiles` | `number` | `50` | server 模式整图和封面合计上限。非正数不限制，不计单品图标。 |
| `qqMarkdownHelpCommand` | `boolean` | `true` | 在 QQ 官方平台使用 Markdown 帮助。 |
| `qqMarkdownEmbedApiImage` | `boolean` | `true` | QQ 官方平台下，API 出图是否改为 QQ Markdown 内联图片。 |
| `qqMarkdownEmbedPptrImage` | `boolean` | `true` | QQ 官方平台下，Puppeteer 出图是否改为 QQ Markdown 内联图片。 |
| `qqMarkdownEmbedTakumiImage` | `boolean` | `true` | QQ 官方平台下，Takumi 出图是否改为 QQ Markdown 内联图片。 |
| `qqMdStyleShowCosmeticIcon` | `boolean` | `true` | QQ Markdown 格式风格（`md-style`）装扮文字左侧是否展示单品图标图片；图标获取失败最多重试 2 次，仍失败则省略图标回退原始样式（需要对应模式公网可访问，如frp或assets服务）。 |
| `qqMdTableShowCosmeticIcon` | `boolean` | `true` | QQ Markdown 表格模式（`md-table`）装扮单元格左侧是否展示单品图标图片（方案 B1 图文同单元格）；图标获取失败最多重试 2 次，仍失败则省略图标回退原始样式。 |
| `qqMdStyleShowApiCover` | `boolean` | `true` | QQ Markdown 格式风格（`md-style`）是否附加 FastAPI 封面图；Koishi 获取失败时省略封面。 |
| `qqMdTableShowApiCover` | `boolean` | `true` | QQ Markdown 表格模式（`md-table`）是否附加 FastAPI 封面图；Koishi 获取失败时省略封面。 |
| `qqMdCosmeticIconSize` | `string` | `small` | 单品图标尺寸，默认 36 × 36。支持 minimal、small、medium、large、xlarge、original。 |
| `qqMdCosmeticIconCacheEnabled` | `boolean` | `true` | 仅控制 server 中转的单品图标磁盘缓存，关闭后按请求取图。 |
| `qqMdCosmeticIconCacheTtlMinutes` | `number` | `1440` | 缓存有效期（分钟）。到期后按需刷新，0 永不过期。 |
| `qqMdCosmeticIconTimestampBuster` | `boolean` | `false` | [实验性] 是否在装扮图标 URL 追加秒级 Unix 时间戳参数（`?t=...`）；如果 QQ 图片不刷新可以尝试打开此项。 |

### 🛠️ 调试设置

| 配置名 | 类型 | 默认值 | 备注 |
| --- | --- | --- | --- |
| `verboseSessionLog` | `boolean` | `false` | 是否在会话中输出详细调试信息；QQ Markdown / 按钮跳过提醒默认不会发送到会话。 |
| `verboseConsoleLog` | `boolean` | `false` | 是否在控制台输出详细调试信息；QQ Markdown / 按钮跳过提醒默认不会输出到控制台。 |

## ⚠️ 注意

> ⚠️ **好友码联网查询 API 已失效（G 了）**：原 `sky.cesgao.cn` 好友码查询接口已不可用，依赖 `src/services/friend-code` 的传统好友码模式暂时无法使用。作者后续考虑将该部分源代码标记为弃用、直接移除，或自建类似效果的 API 替代。请优先使用离线扫码链接 / 二维码图片解析。

> 默认 `queryAction=delete`，会消费一次性好友码。请只提交准备使用的好友码。

> 📢 若发现装扮物品的中文标注或图标图片显示有误或缺失 🎒，欢迎加入交流 Q 群（1085190201）或联系作者 @VincentZyu（QQ：1830540513）反馈更正 🛠️ 感谢光崽们的支持与陪伴 ✨🕯️

## ⚠️ 使用风险提示

> [!WARNING]
> 本项目采用 MIT 许可证，软件按“现状”提供，不附带任何明示或暗示的担保。
>
> **不建议将本项目用于任何盈利目的。** 使用本项目产生的风险与后果由使用者自行承担，出问题作者不承担责任、不负责处理。
>
> 正如 [MIT 许可证](LICENSE) 所述，作者不对使用或无法使用本软件造成的任何索赔、损害或其他责任负责。
