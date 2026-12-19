# 📜 更新日志 (CHANGELOG)

> 🎯 本文件记录 `koishi-plugin-skykid-height-cosmetic-query` 的全部重要变更。
> 🗓️ 格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)（附加 `+YYYYMMDD` 本地构建元数据，npm 发布时会自动清洗）。
> 🏷️ 当前版本 **`0.3.1-beta.17+20261219`**

---

## 0.3.1-beta.17+20261219 — 2026-12-19

- `测身高.api` 新增 `--bg-index`、`--bg-color`，编号优先。配合 0.3.1-beta.17 后端，按主色选图时同一次查询的直连、托管和重发共用同一张背景。
- Puppeteer 右上角固定绘制云海、飞鸟与日月。同一行的装扮之间用浅色短竖线分隔。

## 0.3.0-beta.16+20261219 — 2026-12-19

- Puppeteer 出图改用日间与夜间云海背景，移除多层卡片边框，用刻度显示当前身高在最矮与最高之间的位置。
- 十个装扮部位按每行 3、3、2、2 项排列。`pptrCardColorMode` 控制图标底色，空槽保留灰色小字。

## 0.3.0-beta.15+20261219 — 2026-12-19

- 查询提示优先展示游戏内二维码截图和扫码链接，明确原好友码 API 已失效。统一好友码示例为 `1A2B-3C4D-5E6F`，图片识别和文字输入共用 12 位校验。
- QQ Markdown 的 FastAPI 图片默认选 `origin`，本地出图默认选 `server`。局域网后端请手动将第一项切到 `server` 或 `assets`。不再读取旧托管和旧超时配置。
- 查名、Logo、单品图标、主图与封面统一走 `src/services/api`。每个资源的 `imageApiTimeoutMs` 默认 9999 毫秒，包含重试和间隔。预览脚本复用相同策略。
- Puppeteer 和 Takumi 在装扮卡片中展示真实图标，按部位与完整数字 ID 获取。主图与封面使用 FastAPI beta.15 的内嵌徽标。
- 好友码逻辑移至 `src/services/friend-code`，只读取当前配置的接口路径。QQ 按钮模式只接受数组。

## 0.3.0-beta.14+20261219 — 2026-12-19

- 新增 `preview:generate-preview-images`，复用三个渲染器生成六张 PNG 和本地对比页，逐项报告失败并提示手动更新八张聊天截图。
- 新增 `preview:replace-preview-images`，按开发者确认的批次核验内容、备份并写回。生成命令不改正式图片。
- 假数据同步音韵季白鸟羽翼斗篷名称，补充测试模式仍可能访问图片服务的说明。

## 0.3.0-beta.13+20261219 — 2026-12-19

- Puppeteer、Takumi 和两种 QQ Markdown 标题接入后端 `/img/logo.png`。获取失败时沿用原有标题，查询照常发送。
- 徽标请求按插件实例合并，内存缓存 60 秒。QQ Markdown 沿用原有直连与中转选项，`server` 使用固定路径，`assets` 复用本次上传。无需新增配置、依赖或随包图片。
- 自建服务建议先升级 FastAPI，再构建并重启插件。

## 0.3.0-beta.10+20261218 — 2026-12-18

- 跟随 FastAPI 更新版本号和出图文档。后端补全 55 条中文名、为 5 条装扮补上季节前缀，并调整整图样式。
- 插件运行逻辑、缓存格式与配置保持不变。已运行 beta.9 的实例可在 FastAPI 重启后直接查询新名称，无需重新构建或重启 Koishi。

## 0.3.0-beta.9+20261218 — 2026-12-18

- 扫码结果同时保留装扮 ID 和显示名。整图、封面和单品图标使用部位与 ID，查名失败仍可出图。
- 修复好友码混入装扮列表和扫码误报消费好友码的问题。默认键盘跟随命令开关和后缀。
- 默认开启 API 指令、六种附加封面和 QQ Markdown 输出。主整图与单品图标共用中转开关，普通消息直接发送图片。
- server 整图上限默认 50 张，单品缓存支持开关和分钟级有效期。请先升级至同版 FastAPI。

## 📌 目录

- [🚀 0.0.x · 项目起源（2026-06）](#-00x--项目起源2026-06)
- [🎨 0.1.x · 快速演进期（2026-07）](#-01x--快速演进期2026-07)
- [🛰️ 0.2.0 · 离线扫码与架构重构（2026-10-12）](#-020--离线扫码与架构重构2026-10-12)
- [🧩 0.2.2 ~ 0.2.3 · 交互打磨期（2026-10-13）](#-022--023--交互打磨期2026-10-13)
- [📷 0.2.6 · 离线二维码识别（2026-10-14 ~ 11-25）](#-026--离线二维码识别2026-10-14--11-25)
- [🖼️ 0.2.7 · FastAPI 封面与失败回退（2026-12-16）](#-027--fastapi-封面与失败回退2026-12-16)
- [🚦 0.2.8-rc · 发布候选期（2026-12-16）](#-028-rc--发布候选期2026-12-16)

---

# 🚀 0.0.x · 项目起源（2026-06）

## 🥚 0.0.1（2026-06-30 · 初始版本）

### ✨ 新增 (Added)

- 🌱 **`09e6129` initial commit**：建立插件工程骨架
  - 📦 初始化 `package.json`、`tsconfig.json`、`.editorconfig`、`.gitattributes`、`.gitignore`
  - 🧱 落地最小可运行的 Koishi 插件入口 `src/index.ts` 与 `readme.md`
- 🔁 **`a65a971` feat: port Sky height query plugin**：移植《光·遇》身高查询插件核心能力
  - 🖥️ 四条查询指令雏形：`command_text`（纯文本）、`command_forward`（合并转发）、`command_image_pptr`（Puppeteer 截图）、`command_image_takumi`（Takumi SVG 渲染）
  - 🏗️ 配套生成层 `gen_forward` / `gen_image_pptr` / `gen_image_takumi` / `gen_text`，以及 `common.ts` 指令公共逻辑
  - ⚙️ 新增 `src/config.ts` 配置体系、`src/types.ts` 类型定义、`src/mock.ts` dryrun 假数据、`src/service.ts` 查询服务、`src/logger.ts` 日志、`src/utils.ts` 字体工具、`src/usage.ts` 控制台帮助页面
- 🔤 **`e71306b` feat: 添加自定义字体开关**
  - 🖋️ 配置项支持启用/禁用自定义字体，覆盖 Puppeteer 与 Takumi 两条出图链路
  - 📝 同步更新 `config.ts`、`usage.ts` 与 README 说明

---

# 🎨 0.1.x · 快速演进期（2026-07）

## 💥 0.1.3-beta.1+20260706（2026-07-06 · 重命名与外部 API 出图）

> ### ⚠️ BREAKING CHANGE
> 📛 插件包名、仓库名和 Koishi 插件 name 已从 `sky-shengao-query` 迁移为 `skykid-height-cosmetic-query`，安装名和远程仓库地址需要同步更新。

### ✨ 新增 (Added)

- 🌐 **`537a487` feat!: 重命名插件并新增外部 API 出图**
  - 🖼️ 新增外部 FastAPI 出图指令：`查询身高-api` / `测身高-api` / `身高查询-api`（`command_image_api.ts` + `gen_image_api.ts`）
  - ⚙️ 新增 API 出图配置族：`baseUrl`、`path`、尺寸、超时、装扮名称与额外参数

### 🔄 变更 (Changed)

- 📛 包名 `koishi-plugin-sky-shengao-query` → `koishi-plugin-skykid-height-cosmetic-query`，Koishi 插件 name 同步更新
- 🗂️ 重构查询与工具模块路径：`service.ts` → `query.ts`，`utils.ts` → `utils/fonts.ts`，`logger.ts` → `utils/logger.ts`
- 🎨 重做 Puppeteer 出图版式：优化身高信息、装扮信息与深色模式展示
- 📐 调整 Takumi 出图高度计算，减少底部空白并降低文字字重
- 🧹 清理 dryrun 假数据中的 emoji，避免不同渲染后端显示不一致
- 🔗 更新 README / usage 中的 npm、GitHub、Gitee 链接与展示名称

## 💥 0.1.5-beta.3+20260706（2026-07-06 · 对接 FastAPI Pillow 画图后端）

> ### ⚠️ BREAKING CHANGE
> ⚙️ `imageApiExtraParams` 已更名为 `imageApiExtraQueryParams`，旧配置名不再兼容；外部出图默认接口已从 `/img/file` 迁移到 `/img/render`。

### ✨ 新增 (Added)

- 🖌️ **`f6b790a` feat!: 对接 Fastapi Pillow画图后端并完善配置文档**
  - 🧾 统一各输出方式的指令别名，补充 `aqh`、`awa-query-height`、`查询饰品` 及各模式后缀别名
  - 📚 README / usage 新增按配置分组的配置项表格，usage 配置表设为折叠展示
  - 📖 新增 `/koishi-query-doc` 参数手册入口说明
  - 🖼️ 新增 dryrun 预览图：`docs/images/preview/dryrun/` 下 api / forward / pptr / takumi 四张

### 🔄 变更 (Changed)

- 🛣️ 外部出图默认路径 `/img/file` → `/img/render`
- ✏️ 配置项 `imageApiExtraParams` → `imageApiExtraQueryParams`
- 🏷️ API 出图文案统一为「Fastapi Pillow画图后端」
- 📍 保留 `imageApiBaseUrl` 默认值 `http://127.0.0.1:60704`，便于后续切换公网地址
- 🪄 为 bot 回复与日志文案补充语义 emoji，提升控制台和消息可读性
- 🧪 调整 dryrun 文案和假数据展示，减少不同渲染后端的显示差异
- 📜 按上游作者要求补充后端闭源说明，引导用户直接调用已部署 API

## 🛡️ 0.1.8-beta.6+20260707（2026-07-07 · 隐私保护与展示优化）

### ✨ 新增 (Added)

- 🕶️ **`414029f` feat: 优化查询展示、预览文档与未知装扮 ID 保护**
  - ⚙️ 新增 `showFullUnknownOutfitId` 配置，默认隐藏未知装扮完整 ID
  - 🔒 未知装扮默认从 `未知装扮(123456)` 显示为 `未知装扮(123...)`；`hideFullUuid` 开启时显示 UUID 前 10 位并追加 `......`
  - 📱 新增 Puppeteer 截图设备像素比配置 `pptrDeviceScaleFactor`
  - 🌓 新增 Puppeteer 卡片配色模式配置 `pptrCardColorMode`
  - 🖼️ README 新增 dryrun / live 效果预览区，按输出方式展示预览图（新增 `preview.live.*` 系列与 `preview.dryrun.text.png`）

### 🔄 变更 (Changed)

- 🎯 查询结果展示前统一应用显示层配置，支持隐藏完整 UUID 与未知装扮 ID
- 🎨 优化 Puppeteer / Takumi 图片渲染布局与样式
- 📝 为 text、forward、Puppeteer、Takumi、API 等输出链路及查询、字体、日志、命令注册等核心函数补充 JSDoc 注释

## 📊 0.1.10-beta.8+20260707（2026-07-07 · 接入 QQ Markdown）

### ✨ 新增 (Added)

- 🏗️ **`a6253e6` feat: 接入 QQ Markdown 并重构身高装扮查询指令**
  - 📊 新增 QQ 官方 Bot Markdown **表格模式**（`command_qq_md_table.ts` + `gen_qq_md_table.ts`）与**格式风格模式**（`command_qq_md_style.ts` + `gen_qq_md_style.ts`）
  - 🔘 新增 `src/qq/` 专用模块族：`button.ts`（按钮）、`keyboard.ts`（键盘）、`markdown.ts`（Markdown 组包）、`sender.ts`（发送器）、`assets.ts`（资源）、`image.ts`（图片）、`notify.ts`（通知）、`server.ts`（缓存服务）
  - 🎛️ 新增 QQ Markdown 按钮行为配置，支持 `standalone`（独立消息）与 `append-*`（附加）模式
  - 🔗 支持 text / API 出图 / Puppeteer / Takumi 四种输出挂载 QQ Markdown 按钮
  - 🌍 支持 API 出图直接使用外部 Pillow 后端 URL 作为 Markdown 内联图片；Puppeteer / Takumi 本地图经 assets 或 server 转公网图片 URL
  - 🗄️ 新增 server 模式图片缓存路由 `/skykid-height-cosmetic-query/cache/:name`
  - 📐 新增 QQ Markdown 图片尺寸探测与 Markdown 图片内容生成工具
  - 🔇 新增 `verboseSessionLog`；QQ Markdown / 按钮跳过提示默认静默
  - ❓ 新增身高装扮帮助指令 `command_help.ts`
  - 🧩 外部 Pillow 后端出图 URL 构造逻辑拆分复用，供普通出图与 Markdown 内联图片共用

### 🔄 变更 (Changed)

- 🏗️ 指令重构为「前缀.后缀」结构，默认前缀为 `查询光崽身高装扮`
- 🏷️ 新增 `commandPrefixAliases`，默认支持 `查询光崽身高`、`查询光崽装扮`、`查询身高`、`查询装扮`、`测身高`
- 🗑️ 移除旧 alias 与自然语言快捷触发入口
- 📝 丰富 package description，补充光遇国服身高与装扮查询定位

## ⌨️ 0.1.10-beta.7+20260708（2026-07-08 · 默认键盘优化）

### 🔄 变更 (Changed)

- 🎹 **`6a24f83` feat: 优化 QQ Markdown 默认键盘**
  - 🧹 `qqMarkdownKeyboardJson` 默认值改为空字符串，留空时动态生成默认键盘，减少配置面板噪音
  - 🔗 默认键盘改为一行两个按钮：「获取帮助」「玩玩别的」；「获取帮助」根据 `commandPrefix` 与 `helpCommandSuffix` 拼出当前帮助指令
  - 🛟 JSON 配置解析失败时自动回退到动态默认键盘
  - 🧱 qq 模块内部拼接帮助指令，避免反向依赖 command 模块

## ❓ 0.1.13-beta.11+20260709（2026-07-09 · 帮助指令占位符优化）

### 🔄 变更 (Changed)

- 📋 **`6e0cb97` feat(help)**: 帮助指令输出重构为分块展示，调整帮助文本换行与空行分隔，减少 QQ / Markdown 场景下被压成一行的问题
- 🔤 用户可见的好友码占位符统一为「【好友码】」，避免 `<好友码>`、`XXXX-XXXX-XXXX` 一类写法在部分解析链路中被误处理
- 💡 缺参提示与格式错误提示更新，示例改为「【好友码】」与实际好友码示例并存
- 🌐 公网地址示例改为「【公网地址】:【端口】」
- ⚙️ 保留 Koishi 命令声明中的 `<code:string>` 语法，不影响命令注册行为

## 🧑‍💻 仓库元数据（2026-10-09）

- 📊 **`2b14fb1`** chore: 通过 `.gitattributes` 将 Markdown 文档与 README 纳入 GitHub 语言统计
- 🗑️ **`f7d1796`** style: 随后从 GitHub Linguist 语言统计中移除 `.gitattributes` 本身

---

# 🛰️ 0.2.0 · 离线扫码与架构重构（2026-10-12）

## 🧊 0.2.0-beta.16+20261012（2026-10-12 · 离线扫码链接解析落地）

### ✨ 新增 (Added)

- 🔓 **`4cf158b` feat: 支持光遇离线扫码链接解析，重构查询架构**
  - 🧬 **离线解码器**：手写零依赖 LZ4 Block 解压缩算法（`services/offline/lz4.ts`）与 Base64URL 扫码链接解码器（`services/offline/decoder.ts`）
  - 🏷️ **装扮翻译器**：`services/offline/resolver.ts` 实现装扮 ID 批量翻译，失败时优雅降级回退（fallback 至纯 ID 显示）
  - 🗺️ **架构解耦**：原 `query.ts` 拆分为 `services/api`（`client.ts` / `pow.ts`，负责在线接口与 PoW 挑战）与 `services/offline`（`decoder` / `lz4` / `resolver`）两大服务域
  - 🚦 **facade 分流**：`query.ts` 自动分流识别 `https://sky.thatg.co/o=` 扫码链接与传统好友码两种模式

### 🔄 变更 (Changed)

- ⚙️ 接口后缀配置更名为 `powChallengePathSuffix` 与 `queryHeightPathSuffix`，并添加只读锁定与斜体标注
- 📚 usage 移除冗余全量配置表格，重构为带自定义圆角边框、背景与阴影的折叠卡片流
- 📖 README 补充离线扫码双模式说明与直达链接

## 🏁 0.2.0-rc.1+20261012（2026-10-12 · 首个发布候选）

- 🏷️ **`75c73f1`** chore(release): 版本号提升至 `0.2.0-rc.1+20261012`，进入发布候选阶段

---

# 🧩 0.2.2 ~ 0.2.3 · 交互打磨期（2026-10-13）

## 📣 0.2.2-beta.2+20261013（2026-10-13 · 默认前缀与全渠道反馈提示）

### ✨ 新增 (Added)

- 💬 **`30b7cb9` feat**: 通用输出设置新增固定只读 `outfitFeedbackNotice` 装扮标注反馈提示（带 5 个专属 Emoji），在 8 种输出格式（帮助、text、forward、md-style、md-table、pptr、takumi、api）末尾优雅接入反馈渠道
- 🛡️ 重构 `enableQuote` 引用逻辑：`forwardPlatforms` 与 `qqMarkdownPlatforms` 引入平台过滤与专属 Guard 提示
- ⚙️ 重构指令二级嵌套分组，细化「本地开源」与「远程闭源」出图指令设置

### 🔄 变更 (Changed)

- 🎯 默认指令前缀切换为「**测身高**」，别名包含「查询光崽身高装扮」等，支持发送纯前缀快捷呼出帮助
- 📖 同步更新 readme.md 指令示例与配置表格

### 🐛 修复 (Fixed)

- 📇 **`0e06905` fix(notice)**: 在装扮标注反馈提示中补充交流 Q 群（`1085190201`）与作者 @VincentZyu（QQ：`1830540513`）具体联系方式

## 🖼️ 0.2.3-beta.3+20261013（2026-10-13 · QQ Markdown 嵌入装扮图标）

### ✨ 新增 (Added)

- 💎 **`e414e87` feat(qq-md)**: QQ Markdown 支持嵌入装扮单品图标
  - 🆕 新增 `src/qq/cosmetic_icon.ts` 图标模块与配套 server 缓存链路
  - ⚙️ 新增 `qqMdStyleShowCosmeticIcon` / `qqMdTableShowCosmeticIcon` 图标开关
  - 📝 text / forward 输出同步扩展图标展示与预览图更新

### 🔄 变更 (Changed)

- ✅ **`d56bab2`** chore(config): `qqMdStyleShowCosmeticIcon` 与 `qqMdTableShowCosmeticIcon` 默认值改为 `true`
- 🔀 **`9fa00bd`** feat(qq-md): 支持 API 出图经 Koishi 中转，新增 `qqMarkdownEmbedApiImageProxy` 配置
- ⏱️ **`02d3719`** feat(qq-md): 新增实验性 `qqMdCosmeticIconTimestampBuster` 时间戳参数开关，强制刷新 QQ 图片缓存

### 🐛 修复 (Fixed)

- 📇 **`c5af6ae`** / **`9f206f6`**: 版本发布收尾，usage 中同步丰富反馈提示文案

## 📚 文档与重构（2026-10-13）

- 📸 **`acd218f` / `daefe5c` / `cf19590`**: README 新增 QQ Markdown 格式风格与表格模式的实际效果预览（`preview.live.qqmd-*` / `preview.dryrun.qqmd-*` 四张），测试模式保持表格展示，真实查询改为垂直图文与指令讲解结构
- 🧱 **`7c01d1c`**: 修复控制台 usage HTML 折叠块解析断流问题，微调默认前缀措辞
- 🔗 **`4e3715e`**: 作者 @VincentZyu 跳转链接更新为 VitePress 个人主页
- 🧹 **`839ac4a`**: refactor(qq): `cosmetic_icon.ts` 重命名为更简洁的 `icon.ts`
- 📝 **`50d4a12`**: README 末尾注意部分改用引用块格式并追加装扮标注反馈提示

---

# 📷 0.2.6 · 离线二维码识别（2026-10-14 ~ 11-25）

## 🤳 0.2.6-beta.8+20261014（2026-10-14 · 离线二维码识别与帮助重构）

### ✨ 新增 (Added)

- 📱 **`8581e55` feat**: 支持离线二维码识别与多轮交互 prompt
  - 🧰 新增 `src/utils/qrcode.ts`：基于 `jimp` 解码图片 + `jsqr` 识别二维码内容，超 1600px 大图自动等比例预缩放优化内存与识别性能
  - 💬 支持用户直接发送二维码图片，触发多轮交互式 prompt 引导
  - 🖼️ 新增线下活动外观二维码获取指引海报（`docs/images/help/offline-qrcode/` 四步截图 + `index.html` 长图源文件）
  - 🛠️ 新增 `scripts/screenshot_help_html.py` 指引长图截图自动化脚本
  - 🌐 新增通用静态资源镜像源 `repoImageBaseUrls` 与可用性探针支持（`src/utils/cdn.ts`）
  - 📝 新增开发文档《20261013.二维码参数以及prompt交互扩展捏》

### 🔄 变更 (Changed)

- ❓ 帮助指令重构为统一 Markdown 格式，支持 QQ 原生 Markdown 与普通消息段自适应
- 🗂️ 工具模块整理至 `src/utils`（`cdn.ts`、`qrcode.ts`）

## 🧱 帮助指令修复三连（2026-10-14）

- 🐛 **`75200c1` fix(help)**: 修复非 QQ 平台帮助指令消息段嵌套数组导致的格式化解析异常
- 🎨 **`f883b59` style(help)**: 触发前缀与可选参数段落改用引用块格式展示
- 🧩 **`5a7bf66` fix(help)**: 对齐非 QQ 平台消息段与 QQ Markdown 的图文顺序与小标题
- 🖼️ **`8a1284a`**: README 在效果预览前新增线下活动外观二维码获取指引长图展示

## ⌨️ 0.2.6-beta.9+20261014（2026-10-14 · 4 行 8 键默认键盘）

### ✨ 新增 (Added)

- 🎛️ **`084f817` feat(qq-md)**: 默认按钮扩充为 **4 行 8 键**布局
  - 🔇 首行「获取帮助 / 玩玩别的」支持无感静默回调（`action.type=1`）
  - ⏳ 出图与卡片按钮默认 `enter=false`，填充待补参数
  - 🧩 按钮支持 `\` 动态占位符并提供显式紧凑 JSON 默认配置
  - 📏 默认装扮图标尺寸调整为 `small` 并为各选项补充 Emoji 图标

## 🌍 文档基础设施（2026-11-05 ~ 11-25）

- 🚀 **`f2bebcd`**: README 图片切换至 jsDelivr GH CDN，版本提升至 `0.2.6-beta.10+20261105`
- 📉 **`92db8a4`**: 新增 1600px 紧凑版指引长图 `index.compact.png` 并更新 README 图片链接
- 🈯 **`bc51263`**: 补充线下活动外观二维码指引长图 UI 语言与来源说明

---

# 🖼️ 0.2.7 · FastAPI 封面与失败回退（2026-12-16）

## 🎀 0.2.7-beta.11+20261216（2026-12-16 · 全输出封面支持）

### ✨ 新增 (Added)

- 🖼️ **`b1e74a4` feat**: 支持各查询输出附加 FastAPI 封面
  - 🎛️ 为 text / forward / pptr / takumi / md-style / md-table 六种输出新增可选 FastAPI 封面开关
  - 🔁 封面与 md 装扮图标请求失败**最多重试 2 次**（新增 `src/utils/retry.ts`），仍失败则优雅回退为无封面 / 无图标的原始样式
  - 🗄️ QQ Markdown server 模式预取图标缓存，避免后端异常时输出裂图
  - 🆕 新增 `src/qq/cover.ts` 封面模块，`icon.ts` / `image.ts` / `server.ts` 配套改造

### 📚 文档

- 🧑‍💻 **`67ff9f9`**: 新增开发文档《20261216.url以及qrcode编码思路讲解》，讲解扫码链接 URL 与二维码编码思路

---

# 🚦 0.2.8-rc · 发布候选期（2026-12-16）

## ⚙️ 0.2.8-rc.1+20261216（2026-12-16 · API 失效适配）

### 🔄 变更 (Changed)

- 🌐 **`32be79a` feat(config)**: 更新默认出图 API 地址并在配置与 usage 中补充接口失效提示
  - `imageApiBaseUrl` 默认值从 `http://127.0.0.1:60704` 切换为公网 Cloudflare 线路 `https://cf-skykid-height-cosmetic-image.vincentzyu233.cn`，同机调试仍可手动填写本地地址
  - 📉 原好友码 `sky.cesgao.cn` API 已失效：`package.json` description、`baseUrl`、`queryAction`、`enablePromptInput` 以及对应配置分组说明均补充失效/弃用提示
  - 🔌 `src/services/api/client.ts` 顶部补充模块失效与后续弃用/移除/替换说明注释
  - 💬 `src/usage.ts` 新增红色醒目告警块，并同步调整多模态能力、两种查询模式与底部友情提示，引导优先使用离线扫码链接 / 二维码图片
- 🏷️ **`1fbd662`** chore: 版本号升级至 `0.2.8-rc.1+20261216`

## 📚 文档收尾（2026-12-16）

- 📖 **`bdd995a`**: 新增 `docs/api.md` 出图 API 文档与好友码失效说明，附带 `docs/scripts/` 四语言测试脚本（js / ps1 / py / sh）
- 📜 **`fe0d625`**: 添加 `LICENSE`（MIT）与使用风险提示
- 🏅 **`9b72667` / `09687d4` / `9a8e7ff` / `35c0b42` / `80e1a6e`**: README 生态徽章系列优化——补充徽章与跨仓库链接、调整排版、npm 徽章加 logo、Koishi Forum 徽章改用 base64 Koishi 图标、npm 下载量徽章跳转 npm-stat
- 📌 **`7060503`**: 填写 Koishi 论坛帖子 ID `13891`

## 🐛 0.2.8-rc.2+20261216（2026-12-16 · 按钮丢失修复）

- 🔘 **`38815d2` fix(qq)**: 修复 Markdown 独立消息和图文回复的按钮丢失
  - 🧩 根因：`buildRawMarkdownAttrs` 中 keyboard 以对象形式直挂 `attrs.keyboard`，QQ 侧未正确识别
  - ✅ 修复：改为 `attrs.keyboard = { content: keyboard }` 包裹传递，独立 Markdown 消息与图文混排回复的按钮恢复显示

## 📡 0.2.8-rc.3+20261216（2026-12-16 · 二维码识别增强）

### ✨ 新增 (Added)

- 📷 **`29e9e28` feat(qrcode)**: 全面增强二维码图片识别（`src/utils/qrcode.ts`）
  - 🧰 新增 **`zxing-wasm`** 双引擎兜底（本地按需加载 `zxing_reader.wasm`，支持旋转 `tryRotate` / 反色 `tryInvert` / 降噪 `tryDenoise` / `tryHarder`），初始化失败自动跳过深度识别并警告
  - 🪜 多级识别流水线：
    1. **A1** jsQR 整图原生/有界分辨率（上限 2400px）
    2. **A2** 居中 72% 裁剪识别，排除截图背景与卡片边框干扰
    3. **A3** 整图放大（≤1.6x，上限 3200px），提升小模块二维码可读性
    4. **B1** zxing-wasm 整图兜底（上限 3200px）
    5. **A4+B2** 重叠分块识别（2/3/4 级自适应网格，块上限 2000px），覆盖码不在中心、尺寸极小或拍屏场景
  - 📦 新增依赖 `zxing-wasm: ^3.1.9`

### 🏷️ 版本

- ⬆️ 版本号提升至 **`0.2.8-rc.3+20261216`**

## 🧭 0.2.8-rc.4+20261217（2026-12-17 · 出图 API 线路说明完善）

### 🔄 变更 (Changed)

- 🌐 **`src/config.ts`**: 完善 `imageApiBaseUrl` 配置说明，按推荐顺序列出三类线路：
  1. 同机 / 局域网直连：`http://127.0.0.1:60704`（示例：`http://192.168.1.100:60704`）
  2. 公网 Cloudflare 默认线：`https://cf-skykid-height-cosmetic-image.vincentzyu233.cn`
  3. 国内直连备用线：`https://skykid-height-cosmetic-image.vincentzyu233.cn`
- 🏷️ 默认值保持 Cloudflare 线路不变。

### 🏷️ 版本

- ⬆️ 版本号提升至 **`0.2.8-rc.4+20261217`**（当前版本）

---

## 🔗 相关链接

- 📦 npm：[koishi-plugin-skykid-height-cosmetic-query](https://www.npmjs.com/package/koishi-plugin-skykid-height-cosmetic-query)
- 💬 Koishi 论坛：[帖子 #13891](https://forum.koishi.chat/d/13891)
- 📖 出图 API 文档：[docs/api.md](./docs/api.md)
