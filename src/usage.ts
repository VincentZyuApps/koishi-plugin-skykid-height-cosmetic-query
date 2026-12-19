import { FRIEND_CODE_EXAMPLE } from './services/friend-code/client'

const pkg = require('../package.json')

const containerStyle = [
  'margin: 12px 0;',
  'padding: 16px 20px;',
  'border: 1px solid var(--k-color-border, rgba(127, 127, 127, 0.25));',
  'border-radius: 13px;',
  'background: var(--k-card-bg, rgba(127, 127, 127, 0.04));',
  'box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);',
  'color: var(--k-text-dark, inherit);',
  'line-height: 1.6;',
].join('')

const detailsStyle = [
  'margin: 12px 0;',
  'border: 1px solid var(--k-color-border, rgba(127, 127, 127, 0.3));',
  'border-radius: 10px;',
  'background: var(--k-card-bg, rgba(127, 127, 127, 0.03));',
  'overflow: hidden;',
  'box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);',
  'transition: border-color .2s ease, background-color .2s ease;',
].join('')

const summaryStyle = [
  'padding: 10px 14px;',
  'background: var(--k-hover-bg, rgba(127, 127, 127, 0.09));',
  'color: var(--k-text-dark, inherit);',
  'cursor: pointer;',
  'user-select: none;',
  'font-size: 14.5px;',
].join('')

const detailsBodyStyle = [
  'padding: 12px 16px 14px;',
  'border-top: 1px solid var(--k-color-divider, rgba(127, 127, 127, 0.2));',
  'background: var(--k-card-bg, transparent);',
  'color: var(--k-text-dark, inherit);',
  'line-height: 1.65;',
].join('')

const KOISHI_LOGO_BASE64 = 'data%3Aimage%2Fpng%3Bbase64%2CiVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAABU0lEQVR42p2UQSsFYRSGnxnqLuytKWKpKFkQNsS%2FsOHPWPADLCmxU5S7UzYWNrJR7lYiRF2FeWzOMKZ7mXHqNNP5vvP2nu%2B850CY2lP4X1K31ZbaDm%2BpO%2Bpyp5wfAXVEPfRvO1JHf4AVQGbUh7j4EZ4VkrNCXPVRnf3CUBN1SH2KC28VGOV3ntRhNclZHdcAKYM11QR1oVBOXctzFlNgBTC8qmXxPQEegbVeYApIgJT6tg%2F0AdMp0B%2FBpCabK2AAmAAa%2F2GRBft1oBFPkqTAba7LCiAfQC9wClwAY1HJHepuiO29Yrsf1Dn1uiDU3RTYCtTkl1Leg8k9MB4NGgReI28rV3azgyCz0og01Xl1Uz1QX8uCTELm3UbkTF1VJ9Wr0tn3iBSGdjYG0XivE3VN3VD31PM4a3cc2tIGGI0VkTO7rLxGuiy25ejmjfqsvkSXui62TxaK03td4FXTAAAAAElFTkSuQmCC'

export const usage = `
<div style="${containerStyle}">

  <h1 style="margin: 0 0 8px 0; color: #0284c7; font-size: 22px; display: flex; align-items: center; gap: 8px;">
    <span>🌌</span> Koishi 插件：光遇国服身高与装扮查询
  </h1>
  <div style="font-size: 13.5px; opacity: 0.85; margin-bottom: 12px;">
    🎯 <b>插件版本：</b><code>v${pkg.version}</code>
  </div>

  <p style="margin: 10px 0;">
    <a href="https://www.npmjs.com/package/koishi-plugin-skykid-height-cosmetic-query" target="_blank">
      <img src="https://img.shields.io/npm/v/koishi-plugin-skykid-height-cosmetic-query?style=flat-square&logo=npm" alt="npm version">
    </a>
    <a href="https://npm-stat.com/charts.html?package=koishi-plugin-skykid-height-cosmetic-query" target="_blank">
      <img src="https://img.shields.io/npm/dm/koishi-plugin-skykid-height-cosmetic-query?style=flat-square&logo=npm" alt="npm downloads">
    </a>
    <br>
    <a href="https://github.com/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query" target="_blank">
      <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub">
    </a>
    <a href="https://gitee.com/vincent-zyu/koishi-plugin-skykid-height-cosmetic-query" target="_blank">
      <img src="https://img.shields.io/badge/Gitee-C71D23?style=for-the-badge&logo=gitee&logoColor=white" alt="Gitee">
    </a>
    <br>
    <a href="https://forum.koishi.xyz/t/topic/13891" target="_blank">
      <img src="https://img.shields.io/badge/Koishi%20Forum-13891-5546A3?style=for-the-badge&logo=${KOISHI_LOGO_BASE64}&logoColor=white" alt="Koishi Forum">
    </a>
    <a href="https://qm.qq.com/q/rvrRosfKMw" target="_blank">
      <img src="https://img.shields.io/badge/awa群_zyu建的qq群-1085190201-12B7F5?style=flat-square&logo=qq&logoColor=white" alt="awa群-zyu建的qq群">
    </a>
  </p>

  <h2 style="margin: 18px 0 8px 0; font-size: 16px; border-bottom: 1px solid var(--k-color-divider, rgba(127, 127, 127, 0.2)); padding-bottom: 6px;">
    💬 交流反馈
  </h2>
  <p style="margin: 4px 0;">🐛 Bug 反馈 / 💡 建议 / 👨‍💻 插件开发交流，欢迎加群：</p>
  <p style="margin: 4px 0;"><del>💬 插件使用问题 / 🐛 Bug反馈 / 👨‍💻 插件开发交流，欢迎加入QQ群：<b>259248174</b>   🎉（这个群G了）</del></p>
  <p style="margin: 4px 0;">💬 插件使用问题 / 🐛 Bug反馈 / 👨‍💻 插件开发交流，欢迎加入 awa群-zyu建的qq群：<b style="color: #12B7F5;">1085190201</b> 🎉</p>
  <p style="margin: 4px 0;">💡 在群里直接艾特我，回复的更快哦~ ✨</p>

  <blockquote style="margin: 14px 0; padding: 10px 14px; border-left: 5px solid #dc2626; border-radius: 6px; background: rgba(220, 38, 38, 0.08); line-height: 1.6;">
    <b style="color: #dc2626;">⚠️ 好友码联网查询 API 已失效（G 了）：</b><br>
    • 原 <code>sky.cesgao.cn</code> 好友码查询接口已不可用，依赖 <code>src/services/friend-code</code> 的传统好友码模式暂时无法使用。<br>
    • 作者后续考虑将 <code>src/services/friend-code</code> 相关源代码标记为弃用、直接移除，或自建类似效果的 API 替代。<br>
    • 当前请优先使用下方 <b>离线扫码链接 / 二维码图片</b> 本地解析，不消耗好友码且不依赖外部接口。
  </blockquote>

  <blockquote style="margin: 14px 0; padding: 10px 14px; border-left: 5px solid #0284c7; border-radius: 6px; background: rgba(2, 132, 199, 0.08); line-height: 1.6;">
    <b style="color: #0284c7;">💡 多模态与双模式查询能力：</b><br>
    • 原支持光遇<b>好友码联网查询</b>（基于 <code>sky.cesgao.cn</code>，⚠️ 该上游 API 已 G/失效，会消费一次性好友码）<br>
    • 支持<b>离线扫码链接与名片二维码图片解析</b>（支持 <code>https://sky.thatg.co/o=...</code> 或游戏内二维码截图，纯本地零外部依赖秒级解码，不消耗好友码）<br>
    • 支持<b>直接传参</b>、<b>消息引用 (Quote)</b> 与 <b>交互等待 (Prompt)</b> 三种灵活输入途径
  </blockquote>

  <!-- 折叠区域 1 -->
  <details style="${detailsStyle}">
    <summary style="${summaryStyle}"><b style="color: #0284c7;">🔍 两种查询数据模式说明（好友码 vs 离线扫码/二维码图片）</b></summary>
    <div style="${detailsBodyStyle}">
      <p style="margin: 4px 0;"><b>1️⃣ 传统好友码模式（联网查询，⚠️ 上游 API 已 G）：</b></p>
      <ul style="margin: 4px 0; padding-left: 20px;">
        <li><b>旧好友码格式：</b>如 <code>${FRIEND_CODE_EXAMPLE}</code> 或去掉横杠的 <code>${FRIEND_CODE_EXAMPLE.replaceAll('-', '')}</code>。原查询 API 已失效，请改用二维码截图或扫码链接。</li>
        <li><b>行为机制：</b>原本通过 POW 运算向 <code>sky.cesgao.cn</code> 发起查询（默认 <code>action=delete</code> 会消费一次性好友码）。<b>⚠️ 该上游 API 已失效/停用，依赖 <code>src/services/friend-code</code> 的好友码查询暂不可用；作者后续考虑将该部分源码标记为弃用、直接移除，或自建类似效果的 API 替代。</b></li>
      </ul>
      <p style="margin: 8px 0 4px 0;"><b>2️⃣ 离线扫码与二维码图片模式（零依赖本地秒解，不耗好友码）：</b></p>
      <ul style="margin: 4px 0; padding-left: 20px;">
        <li><b>输入格式：</b>
          ① 游戏内名片<b>二维码图片</b>（纯 JS 图像算法自动识别，免除手动扫码）；<br>
          ② 严格以 <code>https://sky.thatg.co/o=</code> 开头的扫码 URL，例如 <code>https://sky.thatg.co/o=8RZ7...</code>。
        </li>
        <li><b>行为机制：</b>纯本地 Base64URL 解码 ➔ 手写 LZ4 Block 算法解压 ➔ 提取体型值与身高值 ➔ 按身高公式自动换算。<b>完全离线，不消耗好友码，毫秒级响应。</b></li>
        <li><b>装扮名称解析</b>　按部位和数字 ID 查名。查名失败时保留 ID。默认启用六种附加封面，出图会向后端发送身高数值与装扮 ID。</li>
      </ul>
      <p style="margin: 8px 0 4px 0;"><b>📲 三种极简输入流转途径：</b></p>
      <ul style="margin: 4px 0; padding-left: 20px;">
        <li><b>方式 A（直接传参）：</b>指令后附完整扫码链接，或在同条消息中发送二维码截图。</li>
        <li><b>方式 B（引用回复 Quote）：</b>引用扫码链接或二维码截图，回复查询指令。</li>
        <li><b>方式 C（交互会话 Prompt）：</b>只发查询指令，按提示发送二维码截图或扫码链接。默认等待 30 秒，发送 <code>取消</code> 或 <code>0</code> 退出。</li>
      </ul>
    </div>
  </details>

  <!-- 折叠区域 2 -->
  <details style="${detailsStyle}">
    <summary style="${summaryStyle}"><b style="color: #b45309;">📌 指令列表与输出形态（文字 / 转发 / 多引擎出图 / QQ Markdown）</b></summary>
    <div style="${detailsBodyStyle}">
      <p style="margin: 4px 0;">默认配置的主指令前缀是 <code>测身高</code>。默认配置的前缀别名包含 <code>查询光崽身高装扮</code>、<code>查询光崽身高</code>、<code>查询光崽装扮</code>、<code>查询身高</code>、<code>查询装扮</code>，每个前缀均可与以下子指令后缀自由搭配：</p>
      <ul style="margin: 4px 0; padding-left: 20px;">
        <li>📝 <b>查询光崽身高装扮.text</b> - 文字回复，默认附加封面、项目徽标和逐件装扮图标</li>
        <li>🖼️ <b>查询光崽身高装扮.pptr</b> - Puppeteer 浏览器渲染卡片图</li>
        <li>⚡ <b>查询光崽身高装扮.takumi</b> - 极速轻量的 <code>@takumi-rs/wasm</code> 本地出图</li>
        <li>🌐 <b>查询光崽身高装扮.api</b> - 外部 Fastapi Pillow 绘图后端出图</li>
        <li>📨 <b>查询光崽身高装扮.forward</b> - OneBot 合并转发，默认首节点放封面，正文显示徽标和装扮图标</li>
        <li>💫 <b>查询光崽身高装扮.md-style</b> - QQ 官方 Bot 专属 Markdown 格式风格</li>
        <li>📊 <b>查询光崽身高装扮.md-table</b> - QQ 官方 Bot 专属 Markdown 表格模式</li>
        <li>❔ <b>查询光崽身高装扮.帮助</b> - 快速查看命令使用帮助</li>
      </ul>
      <p style="margin: 8px 0 2px 0;"><b>多样化用法示例：</b></p>
      <ul style="margin: 4px 0; padding-left: 20px;">
        <li><b>直接跟链接：</b><code>查询光崽身高装扮.pptr https://sky.thatg.co/o=8RZ7...</code>（查离线扫码）</li>
        <li><b>直接附带图片：</b><code>[二维码图片] 查询光崽身高装扮.takumi</code>（同发图片与指令）</li>
        <li><b>引用消息回复：</b>长按引用包含二维码图片或扫码链接的消息 ➔ 回复 <code>查询光崽身高装扮.pptr</code></li>
        <li><b>空参多轮交互：</b>直接发送 <code>查询光崽身高装扮.api</code> ➔ 按提示发送二维码截图、扫码链接或输入 <code>取消</code></li>
      </ul>
    </div>
  </details>

  <!-- 折叠区域 3 -->
  <details style="${detailsStyle}">
    <summary style="${summaryStyle}"><b style="color: #059669;">🧪 常用命令修饰选项（测试 / 背景 / 深色 / 调试）</b></summary>
    <div style="${detailsBodyStyle}">
      <p style="margin: 4px 0;"><b>🧪 样式测试模式（--dry / --dryrun）：</b></p>
      <p style="margin: 2px 0;">跳过账号查询与数据解码，使用假数据测试排版。绘图、封面、徽标和图标仍可能请求图片服务。</p>
      <pre style="margin: 4px 0; padding: 8px 12px; border-radius: 6px; background: var(--k-card-bg, rgba(0, 0, 0, 0.05)); border: 1px solid var(--k-color-divider, rgba(127, 127, 127, 0.2)); font-family: ui-monospace, Consolas, monospace; font-size: 13px;"><code>查询光崽身高装扮.pptr --dryrun
  查询光崽身高装扮.takumi --dry
  查询光崽身高装扮.api --dryrun</code></pre>
      <p style="margin: 8px 0 2px;"><b>🌄 FastAPI 主图背景</b>（后端 0.3.1-beta.17 起）</p>
      <p>给 <code>测身高.api</code> 加 <code>--bg-index 37</code> 或 <code>--bg-color 蓝色</code>。编号从 1 开始，优先于颜色。用 <code>--bg random</code> 临时取消预设背景。</p>
      <p style="margin: 8px 0 2px 0;"><b>🌙 深色模式（-d / --dark / --darkmode）：</b></p>
      <p style="margin: 2px 0;">支持 <code>pptr</code> 和 <code>takumi</code> 出图。可选值：<code>true</code> / <code>false</code> / <code>on</code> / <code>off</code> / <code>dark</code> / <code>light</code> / <code>深色</code> / <code>浅色</code>：</p>
      <pre style="margin: 4px 0; padding: 8px 12px; border-radius: 6px; background: var(--k-card-bg, rgba(0, 0, 0, 0.05)); border: 1px solid var(--k-color-divider, rgba(127, 127, 127, 0.2)); font-family: ui-monospace, Consolas, monospace; font-size: 13px;"><code>查询光崽身高装扮.pptr 【扫码链接】 -d true
  查询光崽身高装扮.takumi 【扫码链接】 --dark 深色</code></pre>
      <p style="margin: 8px 0 2px 0;"><b>🛠️ 调试日志（-v / --verbose）：</b></p>
      <p style="margin: 2px 0;">在会话和控制台输出本次解析到的详尽参数：</p>
      <pre style="margin: 4px 0; padding: 8px 12px; border-radius: 6px; background: var(--k-card-bg, rgba(0, 0, 0, 0.05)); border: 1px solid var(--k-color-divider, rgba(127, 127, 127, 0.2)); font-family: ui-monospace, Consolas, monospace; font-size: 13px;"><code>查询光崽身高装扮.text 【扫码链接】 -v</code></pre>
    </div>
  </details>

  <!-- 折叠区域 4 -->
  <details style="${detailsStyle}">
    <summary style="${summaryStyle}"><b style="color: #7c3aed;">💬 QQ 官方 Bot Markdown 适配设置提醒</b></summary>
    <div style="${detailsBodyStyle}">
      <p style="margin: 4px 0;"><b>🤖 平台要求：</b>QQ Markdown 仅对 QQ 官方 Bot 平台生效，其他平台不会强行调用。</p>
      <p style="margin: 4px 0;"><b>🔘 按钮模式：</b>由 <code>qqMarkdownButtonMode</code> 控制。内联图片挂按钮（如 <code>append-api-image</code>）需要对应的内联图片开关打开；否则静默跳过。</p>
      <p style="margin: 4px 0;"><b>🖼️ QQ Markdown 图片</b> 由 FastAPI 提供的主图、封面、徽标和单品图标默认选 <code>origin</code>。腾讯直接访问原始 URL，整图链接含身高和装扮 ID。使用局域网后端时请选 <code>server</code> 或 <code>assets</code>。</p>
      <p style="margin: 4px 0;">Puppeteer 和 Takumi 始终直连后端获取徽标和图标。本地成品默认用 <code>server</code>，需提供公网 selfUrl，默认保留 50 张整图。也可选 <code>assets</code>，上传后由资源服务管理。</p>
      <p style="margin: 4px 0;">后端请求按单项计时，默认 9999 毫秒，包含重试及间隔。项目徽标在内存中保留 30 分钟，单品图标的 server 磁盘缓存默认保留 1440 分钟。</p>
    </div>
  </details>

  <blockquote style="margin: 16px 0 6px 0; padding: 12px 16px; border-left: 5px solid #eab308; border-radius: 6px; background: rgba(234, 179, 8, 0.1); color: var(--k-text-dark, inherit); line-height: 1.6;">
    <b>⚠️ 友情提示：</b><br>
    • 原好友码模式默认参数 <code>action=delete</code> 会消费一次性好友码；⚠️ 但上游 <code>sky.cesgao.cn</code> API 已 G/失效，依赖 <code>src/services/friend-code</code> 的好友码查询暂不可用，作者后续考虑将该部分源码标记弃用、移除或自建类似 API；<br>
    • 若想反复查看同一身高的装扮或避免好友码被销毁，推荐使用 <code>https://sky.thatg.co/o=...</code> 离线扫码链接进行查询；<br>
    • 若发现装扮物品的中文标注或图标图片显示有误或缺失 🎒，欢迎加入<a href="https://qm.qq.com/q/rvrRosfKMw" target="_blank" style="color: #0284c7; font-weight: bold; text-decoration: underline;">交流 Q 群</a>（<b style="color: #12B7F5;">1085190201</b>）或联系作者 <a href="https://vincentzyu-vitepress.pages.dev/" target="_blank" style="color: #0284c7; font-weight: bold; text-decoration: underline;">@VincentZyu</a>（QQ：<b>1830540513</b>）反馈更正 🛠️ 感谢光崽们的支持与陪伴 ✨🕯️；<br>
    • 完整且详细的配置项说明文档请移步至本插件的 <a href="https://github.com/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query#readme" target="_blank" style="color: #0284c7; font-weight: bold; text-decoration: underline;">GitHub README.md</a> 在线查看。
  </blockquote>

</div>
`
