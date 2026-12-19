import { Schema } from 'koishi'
import { DEFAULT_QQ_MARKDOWN_KEYBOARD, stringifyCompact } from './qq/keyboard'
import { DEFAULT_LXGW_WENKAI_PATH } from './utils/fonts'

const DEFAULT_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36 Edg/149.0.0.0'

export const DEFAULT_FEEDBACK_NOTICE =
  '📢 若发现装扮物品的中文标注或图标图片显示有误或缺失 🎒，欢迎加入交流 Q 群（1085190201）或联系作者 @VincentZyu（QQ：1830540513）反馈更正 🛠️ 感谢光崽们的支持与陪伴 ✨🕯️'

export const QQ_MARKDOWN_BUTTON_MODE = {
  STANDALONE: 'standalone',
  APPEND_API_IMAGE: 'append-api-image',
  APPEND_MD_STYLE: 'append-md-style',
  APPEND_MD_TABLE: 'append-md-table',
  APPEND_PPTR_IMAGE: 'append-pptr-image',
  APPEND_TAKUMI_IMAGE: 'append-takumi-image',
} as const

export type QQMarkdownButtonModeType = typeof QQ_MARKDOWN_BUTTON_MODE[keyof typeof QQ_MARKDOWN_BUTTON_MODE]

export type LocalImageStorageMode = 'server' | 'assets'
export type ApiImageStorageMode = 'origin' | LocalImageStorageMode

export const QQ_MARKDOWN_COSMETIC_ICON_SIZE = {
  MINIMAL: 'minimal',
  SMALL: 'small',
  MEDIUM: 'medium',
  LARGE: 'large',
  XLARGE: 'xlarge',
  ORIGINAL: 'original',
} as const

export type QQMarkdownCosmeticIconSizeType = typeof QQ_MARKDOWN_COSMETIC_ICON_SIZE[keyof typeof QQ_MARKDOWN_COSMETIC_ICON_SIZE]

export interface ForwardPlatformConfig {
  platform: string
  enableQuote: boolean
  enabled: boolean
}

export interface Config {
  // ----- 🌐 后端接口设置 -----
  baseUrl: string
  powChallengePathSuffix: string
  queryHeightPathSuffix: string
  httpTimeout: number
  queryTimeout: number
  queryAction: string
  powMaxNonce: number
  sendRunningTip: boolean
  userAgent: string
  repoImageBaseUrls: string[]
  repoImageProbeEnable: boolean

  // ----- 📌 指令设置 -----
  // ---------- 📌 通用前缀设置 ----------
  commandPrefix: string
  commandPrefixAliases: string[]
  // ---------- ❔ 帮助指令设置 ----------
  enableHelpCommand: boolean
  helpCommandSuffix: string
  helpGuideImageShow: boolean
  helpGuideImagePath: string
  helpGuideImageWidth: string
  helpGuideImageHeight: string
  // ---------- 📝 文字指令设置 ----------
  enableTextCommand: boolean
  textCommandSuffix: string
  textShowApiCover: boolean
  textShowInlineImages: boolean
  // ---------- 📨 合并转发指令设置 ----------
  enableForwardCommand: boolean
  forwardCommandSuffix: string
  forwardShowApiCover: boolean
  forwardShowInlineImages: boolean
  forwardPlatforms: ForwardPlatformConfig[]
  // ---------- 🖼️ 本地开源渲染出图设置 ----------
  enablePptrCommand: boolean
  pptrCommandSuffix: string
  enableTakumiCommand: boolean
  takumiCommandSuffix: string
  // ---------- 🌐 开源可自建 API 出图设置 ----------
  enableApiCommand: boolean
  apiCommandSuffix: string
  // ---------- 💫 QQ Markdown 指令设置 ----------
  enableQqMdTableCommand: boolean
  qqMdTableCommandSuffix: string
  enableQqMdStyleCommand: boolean
  qqMdStyleCommandSuffix: string
  qqMarkdownPlatforms: ForwardPlatformConfig[]

  // ----- 💬 通用输出设置 -----
  enableQuote: boolean
  textMaxLength: number
  hideFullUuid: boolean
  showFullUnknownOutfitId: boolean
  useCustomFont: boolean
  outfitFeedbackNotice: string

  // ----- ⏳ 交互式输入与二维码设置 -----
  enablePromptInput: boolean
  promptTimeout: number
  promptExitWords: string[]

  // ----- 🖼️ Puppeteer 图片设置 -----
  pptrWidth: number
  pptrDeviceScaleFactor: number
  pptrImageType: 'png' | 'jpeg' | 'webp'
  pptrCardColorMode: 'solid' | 'fixed' | 'random'
  pptrQuality: number
  pptrFontPath: string
  pptrShowRenderInfo: boolean
  pptrShowApiCover: boolean

  // ----- ⚡ Takumi wasm 图片设置 -----
  takumiWidth: number
  takumiDarkMode: boolean
  takumiFontPath: string
  takumiShowRenderInfo: boolean
  takumiShowApiCover: boolean

  // ----- 🌐 API 出图设置 -----
  imageApiBaseUrl: string
  imageApiPath: string
  imageApiTimeoutMs: number
  imageApiWidth: number
  imageApiHeight: number
  imageApiShowOutfitName: boolean
  imageApiExtraQueryParams: string
  imageApiShowRenderInfo: boolean

  // ----- 💬 QQ 官方 Bot Markdown 适配设置 -----
  qqMarkdownButtonMode: QQMarkdownButtonModeType[]
  qqMarkdownKeyboardJson: string
  qqMarkdownApiImageStorageMode: ApiImageStorageMode
  qqMarkdownLocalImageStorageMode: LocalImageStorageMode
  qqMarkdownImageSelfUrl: string
  qqMarkdownImageMaxFiles: number
  qqMarkdownHelpCommand: boolean
  qqMarkdownEmbedApiImage: boolean
  qqMarkdownEmbedPptrImage: boolean
  qqMarkdownEmbedTakumiImage: boolean
  qqMdStyleShowCosmeticIcon: boolean
  qqMdTableShowCosmeticIcon: boolean
  qqMdStyleShowApiCover: boolean
  qqMdTableShowApiCover: boolean
  qqMdCosmeticIconSize: QQMarkdownCosmeticIconSizeType
  qqMdCosmeticIconCacheEnabled: boolean
  qqMdCosmeticIconCacheTtlMinutes: number
  qqMdCosmeticIconTimestampBuster: boolean

  // ----- 🛠️ 调试设置 -----
  verboseSessionLog: boolean
  verboseConsoleLog: boolean
}

const hostingChoices = [
  Schema.const('server').description('🌐 server · 用公网 selfUrl 临时托管，默认保留最近 50 张整图'),
  Schema.const('assets').description('📦 assets · 由资源服务返回公网 URL，插件只上传，不删除'),
]
const localMaterials = 'Puppeteer 和 Takumi 渲染使用的装扮 Icon 与项目 Logo 始终由 Koishi 直连 FastAPI 获取，不受这两个选项影响。普通消息也不受影响。'

export const Config: Schema<Config> = Schema.intersect([
  Schema.object({
    baseUrl: Schema.string().role('link').default('https://sky.cesgao.cn').description('🌐 sky.cesgao.cn 基础地址（⚠️ 该上游好友码 API 已 G/失效；作者后续考虑将 src/services/friend-code 标记弃用、移除或自建类似 API 替代）'),
    powChallengePathSuffix: Schema.string().default('/web/v1/pow/challenge').disabled().description('🧩 POW challenge 接口相对路径<i>（固定接口，暂不可修改）</i>'),
    queryHeightPathSuffix: Schema.string().default('/web/v1/query').disabled().description('📡 身高查询接口相对路径<i>（固定接口，暂不可修改）</i>'),
    httpTimeout: Schema.number().min(5).max(300).step(1).default(75).description('⏱️ HTTP 总超时时间（秒）'),
    queryTimeout: Schema.number().min(5).max(300).step(1).default(60).description('⌛ 提交给查询接口的 timeout 参数（秒）'),
    queryAction: Schema.string().default('delete').description('⚠️ 提交给查询接口的 action 参数。默认 delete，会消费一次性好友码（⚠️ 上游 API 已 G，此项后续可能随旧好友码接口一并弃用/移除）'),
    powMaxNonce: Schema.number().min(1000).max(100000000).step(1000).default(20000000).description('🧮 POW 最大尝试 nonce'),
    sendRunningTip: Schema.boolean().default(true).description('💬 查询前是否发送“正在查询”提示'),
    userAgent: Schema.string().role('textarea', { rows: [2, 4] }).default(DEFAULT_USER_AGENT).description('🧭 请求 User-Agent'),
    repoImageBaseUrls: Schema.array(Schema.string())
      .role('table')
      .default([
        'https://gh-proxy.org/https://raw.githubusercontent.com/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query/main/',
        'https://raw.githubusercontent.com/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query/main/',
        'https://cdn.jsdelivr.net/gh/VincentZyuApps/koishi-plugin-skykid-height-cosmetic-query@main/',
        'https://gitee.com/vincent-zyu/koishi-plugin-skykid-height-cosmetic-query/raw/main/',
      ])
      .description([
        '🌐 <b>仓库公开静态资源 Base URL 镜像源列表。</b>',
        '作为插件内置静态图片（如操作指南、图鉴等）的通用前缀，按数组顺序排列优先级。',
        '<i>注：QQ 官方 Markdown 要求直链 200 直出，Gitee raw 往往会有 302 重定向导致裂图，因此首选推荐 gh-proxy 代理的 GitHub 直链。</i>',
      ].join('<br/>')),
    repoImageProbeEnable: Schema.boolean()
      .default(true)
      .experimental()
      .description([
        '🧪 <b>静态资源图片 URL 自动探测开关。</b>',
        '✅ <b>开启（推荐）</b>：发送前进行轻量探测（3~5s 超时），选用第一个 200 直出、无重定向且为图片的可用链接，带有内存缓存；',
        'ℹ️ <b>关闭</b>：直接按列表顺序使用第一个非空 Base URL 拼接。',
      ].join('<br/>')),
  }).description('🌐 后端设置（⚠️ 原 sky.cesgao.cn 好友码 API 已 G；作者后续考虑将 src/services/friend-code 标记弃用、移除或自建类似 API；离线扫码不受影响）'),

  Schema.intersect([
    Schema.object({
      commandPrefix: Schema.string().default('测身高').description('📌 查询指令共同前缀。实际命令格式为：前缀 + 英文句号 + 后缀，例如 测身高.pptr'),
      commandPrefixAliases: Schema.array(String).role('table').default(['查询光崽身高装扮', '查询光崽身高', '查询光崽装扮', '查询身高', '查询装扮']).description('📌 查询指令前缀别名。每个别名都会和相同后缀组合成指令 alias，例如 查询光崽身高装扮.pptr。'),
    }).description('📌 通用前缀设置'),

    Schema.object({
      enableHelpCommand: Schema.boolean().default(true).description('❔ 注册帮助指令'),
      helpCommandSuffix: Schema.string().default('帮助').description('❔ 帮助指令后缀'),
      helpGuideImageShow: Schema.boolean().default(true).description('🖼️ 查看帮助时是否附带展示线下二维码获取指南长图'),
      helpGuideImagePath: Schema.string().default('docs/images/help/offline-qrcode/index.png').description([
        '🖼️ 线下二维码指南图片的相对仓库路径或完整文件名。',
        '将自动与后端的 <code>repoImageBaseUrls</code> 拼接。',
      ].join('<br/>')),
      helpGuideImageWidth: Schema.string().default('1080px').description('📐 QQ Markdown 内联指南图片宽度（含 px 单位，如 1080px）'),
      helpGuideImageHeight: Schema.string().default('3951px').description('📐 QQ Markdown 内联指南图片高度（含 px 单位，如 3951px，对应 1600x5854 等比缩放）'),
    }).description('❔ 帮助指令设置'),

    Schema.object({
      enableTextCommand: Schema.boolean().default(true).description('📝 注册文字查询指令'),
      textCommandSuffix: Schema.string().default('text').description('📝 文字指令后缀'),
      textShowApiCover: Schema.boolean().default(true).description([
        '🖼️ <b>在文字回复开头附加 FastAPI 封面图。</b>',
        '获取失败时只省略封面，不影响正文里的徽标和装扮图标。',
      ].join('<br/>')),
      textShowInlineImages: Schema.boolean().default(true).description([
        '🏷️ 正文标题显示项目 Logo，每件装扮的中文名前显示对应图标。普通消息由 Koishi 直连后端获取，QQ 官方 Bot 使用 Markdown 图片托管设置。',
        '关闭此项和封面可只发纯文字。QQ Markdown 发送失败时保留文字和可用的封面。',
      ].join('<br/>')),
    }).description('📝 文字指令设置'),

    Schema.object({
      enableForwardCommand: Schema.boolean().default(true).description('📨 注册合并转发查询指令'),
      forwardCommandSuffix: Schema.string().default('forward').description('📨 合并转发指令后缀'),
      forwardShowApiCover: Schema.boolean().default(true).description([
        '🖼️ <b>合并转发指令是否在首节点附加 FastAPI 封面图。</b>',
        '获取失败时只省略封面，不影响正文里的徽标和装扮图标。',
      ].join('<br/>')),
      forwardShowInlineImages: Schema.boolean().default(true).description('🏷️ 在状态节点开头显示项目 Logo，在装扮节点中逐行显示图标和中文名。Koishi 直连后端获取，缺图时保留文字。'),
      forwardPlatforms: Schema.array(Schema.object({
        platform: Schema.string().required().description('平台名称 (如 onebot, red, discord)'),
        enableQuote: Schema.boolean().default(false).description('是否quote触发指令的消息'),
        enabled: Schema.boolean().default(true).description('是否启用此平台'),
      })).role('table').default([
        { platform: 'onebot', enableQuote: false, enabled: true },
        { platform: 'red', enableQuote: false, enabled: true },
        { platform: 'discord', enableQuote: false, enabled: true },
      ]).description('📋 允许合并转发的平台与引用策略列表'),
    }).description('📨 合并转发指令设置'),

    Schema.object({
      enablePptrCommand: Schema.boolean().default(true).description('🖼️ 注册本地开源 Puppeteer 出图查询指令'),
      pptrCommandSuffix: Schema.string().default('pptr').description('🖼️ Puppeteer 指令后缀'),
      enableTakumiCommand: Schema.boolean().default(true).description('⚡ 注册本地开源 Takumi wasm 出图查询指令'),
      takumiCommandSuffix: Schema.string().default('takumi').description('⚡ Takumi 指令后缀'),
    }).description('🖼️ 本地开源渲染出图设置'),

    Schema.object({
      enableApiCommand: Schema.boolean().default(true).description('🌐 注册开源可自建 FastAPI Pillow 后端出图查询指令'),
      apiCommandSuffix: Schema.string().default('api').description('🌐 开源可自建 FastAPI Pillow 后端出图指令后缀'),
    }).description('🌐 开源可自建 API 出图设置'),

    Schema.object({
      enableQqMdTableCommand: Schema.boolean().default(true).description('📊 注册 QQ Markdown 表格模式查询指令。仅 QQ 官方 Bot 平台支持，非 QQ 平台会按调试配置提示并跳过。'),
      qqMdTableCommandSuffix: Schema.string().default('md-table').description('📊 QQ Markdown 表格模式指令后缀'),
      enableQqMdStyleCommand: Schema.boolean().default(true).description('💫 注册 QQ Markdown 格式风格查询指令。仅 QQ 官方 Bot 平台支持，非 QQ 平台会按调试配置提示并跳过。'),
      qqMdStyleCommandSuffix: Schema.string().default('md-style').description('💫 QQ Markdown 格式风格指令后缀'),
      qqMarkdownPlatforms: Schema.array(Schema.object({
        platform: Schema.string().required().description('平台名称'),
        enableQuote: Schema.boolean().default(true).description('是否quote触发指令的消息'),
        enabled: Schema.boolean().default(true).description('是否启用此平台'),
      })).role('table').default([
        { platform: 'qq', enableQuote: true, enabled: true },
      ]).disabled().description('📋 允许 QQ Markdown 渲染的平台列表（固定仅支持官方 QQ 平台）'),
    }).description('💫 QQ Markdown 指令设置'),
  ]).description('📌 指令设置'),

  Schema.object({
    enableQuote: Schema.boolean().default(true).description('💬 回复时引用触发消息'),
    textMaxLength: Schema.number().min(200).max(5000).step(100).default(1500).description('📏 文字指令的正文最大长度，图片数据不计入长度'),
    hideFullUuid: Schema.boolean().default(true).description('🆔 是否不显示完整 UUID。开启后显示前 10 个字符并追加 ......，关闭后显示完整 UUID。'),
    showFullUnknownOutfitId: Schema.boolean().default(true).description('🏷️ 未知装扮是否显示完整 ID。开启时直接显示 未知装扮(123456)，关闭时显示为 未知装扮(123...)。'),
    useCustomFont: Schema.boolean().default(true).description('🔤 是否使用自定义字体路径。关闭后 Puppeteer / Takumi 图片使用系统默认字体，并跳过默认字体下载。'),
    outfitFeedbackNotice: Schema.string().role('textarea', { rows: [2, 5] }).default(DEFAULT_FEEDBACK_NOTICE).disabled().description('📢 装扮标注反馈提示<i>（固定提示，包含作者联系与反馈渠道）</i>'),
  }).description('💬 通用输出设置'),

  Schema.object({
    enablePromptInput: Schema.boolean().default(true).description('缺少参数时是否启用多轮交互等待输入（支持发送图片二维码、离线链接或旧好友码；⚠️ 好友码上游 API 已 G/失效）'),
    promptTimeout: Schema.natural().default(30).description('交互式等待用户输入的超时时间（秒）'),
    promptExitWords: Schema.array(String).role('table').default(['取消', 'exit', 'quit', '0', '-1']).description('交互式等待时主动取消查询的关键词列表（忽略大小写与首尾空格）'),
  }).description('⏳ 交互式输入与二维码设置'),

  Schema.object({
    pptrWidth: Schema.number().min(480).max(1600).step(10).default(880).description('📐 Puppeteer 图片宽度'),
    pptrDeviceScaleFactor: Schema.number().min(0.5).max(5).step(0.1).default(2.5).description('🔍 Puppeteer 截图设备像素比，越高越清晰但图片体积越大'),
    pptrImageType: Schema.union([
      Schema.const('png').description('🖼️ png'),
      Schema.const('jpeg').description('🌄 jpeg'),
      Schema.const('webp').description('🌐 webp'),
    ]).role('radio').default('png').description('📤 Puppeteer 图片类型'),
    pptrCardColorMode: Schema.union([
      Schema.const('solid').description('⬜ 统一配色'),
      Schema.const('fixed').description('🧭 按装扮固定配色'),
      Schema.const('random').description('🎲 随机配色'),
    ]).role('radio').default('random').description('🎨 Puppeteer 装扮图标底色。可统一使用主题色、按部位和装扮固定配色，或每次出图随机配色。未穿戴的部位始终使用浅淡的灰色。'),
    pptrQuality: Schema.number().min(1).max(100).step(1).default(90).description('📏 Puppeteer 图片质量，png 无效'),
    pptrFontPath: Schema.string().role('textarea', { rows: [2, 4] }).default(DEFAULT_LXGW_WENKAI_PATH).description('🔤 Puppeteer 字体路径。默认展示 process.cwd()/data/fonts/LXGWWenKaiMono-Regular.ttf；运行时自动映射到 ctx.baseDir/data/fonts/LXGWWenKaiMono-Regular.ttf。留空则使用系统默认字体。'),
    pptrShowRenderInfo: Schema.boolean().default(true).description('📊 Puppeteer 回复中显示渲染耗时'),
    pptrShowApiCover: Schema.boolean().default(true).description([
      '🖼️ <b>Puppeteer 指令是否附加 FastAPI 封面图。</b>',
      'Koishi 获取封面时在总时限内最多重试 2 次，失败则省略封面。QQ Markdown 直连时由腾讯下载。',
    ].join('<br/>')),
  }).description('🖼️ Puppeteer 出图设置'),

  Schema.object({
    takumiWidth: Schema.number().min(480).max(1600).step(10).default(880).description('📐 Takumi 图片宽度'),
    takumiDarkMode: Schema.boolean().default(false).description('🌙 Takumi 深色模式'),
    takumiFontPath: Schema.string().role('textarea', { rows: [2, 4] }).default(DEFAULT_LXGW_WENKAI_PATH).description('🔤 Takumi 字体路径。默认展示 process.cwd()/data/fonts/LXGWWenKaiMono-Regular.ttf；运行时自动映射到 ctx.baseDir/data/fonts/LXGWWenKaiMono-Regular.ttf。'),
    takumiShowRenderInfo: Schema.boolean().default(true).description('📊 Takumi 回复中显示渲染耗时'),
    takumiShowApiCover: Schema.boolean().default(true).description([
      '🖼️ <b>Takumi 指令是否附加 FastAPI 封面图。</b>',
      'Koishi 获取封面时在总时限内最多重试 2 次，失败则省略封面。QQ Markdown 直连时由腾讯下载。',
    ].join('<br/>')),
  }).description('⚡ Takumi wasm 出图设置'),

  Schema.object({
    imageApiBaseUrl: Schema.string().role('link').default('https://cf-skykid-height-cosmetic-image.vincentzyu233.cn').description([
      '🌐 <b>外部出图 API 基础地址。</b>',
      '项目徽标和单品图标也从此地址获取。填写局域网地址时，请在下方将 QQ Markdown 的 FastAPI 图片托管方式设为 server 或 assets。',
      '推荐线路：① 同机/局域网直连：<code>http://127.0.0.1:60704</code>（示例：<code>http://192.168.1.100:60704</code>）；② 公网 Cloudflare 默认线：<code>https://cf-skykid-height-cosmetic-image.vincentzyu233.cn</code>；③ 国内直连备用线：<code>https://skykid-height-cosmetic-image.vincentzyu233.cn</code>。',
    ].join('<br/>')),
    imageApiPath: Schema.string().default('/img/render').description('🖼️ 外部出图 API 图片路径，默认对接 Fastapi Pillow画图后端的 /img/render'),
    imageApiTimeoutMs: Schema.number().min(1000).max(300000).step(1).default(9999).description([
      '⏱️ <b>FastAPI 单项请求总时限（毫秒）</b>，默认 9999 ms，约 10 秒。',
      '适用于背景选择、装扮中文名、项目 Logo、每个装扮 Icon、FastAPI 主整图和附加封面。不同资源各自计时。',
      '首次请求、重试与间隔共用这一时限。封面和图标遇到临时故障最多重试 2 次，时间用完立即停止。查名失败保留 ID，缺图保留文字，主图失败时提示错误。',
      '不控制腾讯直连下载、assets 上传或本地渲染。开发者预览脚本使用同一默认值。',
    ].join('<br/>')),
    imageApiWidth: Schema.number().min(1).max(3840).step(1).default(1920).description('📐 传给外部出图 API 的 bg_x 输出宽度'),
    imageApiHeight: Schema.number().min(1).max(2160).step(1).default(1080).description('📐 传给外部出图 API 的 bg_y 输出高度'),
    imageApiShowOutfitName: Schema.boolean().default(true).description('🏷️ 装扮标签是否显示具体装扮名称，对应 body-txt_name / hair-txt_name 等参数'),
    imageApiExtraQueryParams: Schema.string().role('textarea', { rows: [2, 5] }).default('').description('🧩 外部出图 API 的额外参数，例如 gm=20&title_txt=光崽档案，可覆盖同名参数。可用 bg_index=37 或 bg_color=蓝色 预设背景。API 指令的背景选项优先，仅影响本次主图。完整手册见后端 /koishi-query-doc。'),
    imageApiShowRenderInfo: Schema.boolean().default(true).description('📊 API 出图回复中显示查询和出图总耗时'),
  }).description('🌐 API 出图设置'),

  Schema.object({
    qqMarkdownButtonMode: Schema.array(Schema.union([
      Schema.const(QQ_MARKDOWN_BUTTON_MODE.STANDALONE).description(`【🔘 ${QQ_MARKDOWN_BUTTON_MODE.STANDALONE}】每次查询成功后额外发送一条 JSON 按钮消息`),
      Schema.const(QQ_MARKDOWN_BUTTON_MODE.APPEND_API_IMAGE).description(`【🌐 ${QQ_MARKDOWN_BUTTON_MODE.APPEND_API_IMAGE}】挂在 API 出图 QQ Markdown 内联图片后面`),
      Schema.const(QQ_MARKDOWN_BUTTON_MODE.APPEND_MD_STYLE).description(`【💫 ${QQ_MARKDOWN_BUTTON_MODE.APPEND_MD_STYLE}】挂在 QQ Markdown 格式风格后面`),
      Schema.const(QQ_MARKDOWN_BUTTON_MODE.APPEND_MD_TABLE).description(`【📊 ${QQ_MARKDOWN_BUTTON_MODE.APPEND_MD_TABLE}】挂在 QQ Markdown 表格模式后面`),
      Schema.const(QQ_MARKDOWN_BUTTON_MODE.APPEND_PPTR_IMAGE).description(`【🖼️ ${QQ_MARKDOWN_BUTTON_MODE.APPEND_PPTR_IMAGE}】挂在 Puppeteer 出图 QQ Markdown 内联图片后面`),
      Schema.const(QQ_MARKDOWN_BUTTON_MODE.APPEND_TAKUMI_IMAGE).description(`【⚡ ${QQ_MARKDOWN_BUTTON_MODE.APPEND_TAKUMI_IMAGE}】挂在 Takumi 出图 QQ Markdown 内联图片后面`),
    ]))
      .role('checkbox')
      .default([
        QQ_MARKDOWN_BUTTON_MODE.APPEND_API_IMAGE,
        QQ_MARKDOWN_BUTTON_MODE.APPEND_MD_STYLE,
        QQ_MARKDOWN_BUTTON_MODE.APPEND_MD_TABLE,
        QQ_MARKDOWN_BUTTON_MODE.APPEND_PPTR_IMAGE,
        QQ_MARKDOWN_BUTTON_MODE.APPEND_TAKUMI_IMAGE,
      ])
      .description([
        '🔘 QQ Markdown 按钮发送行为，可多选。',
        '⚠️ 不想发送 QQ 按钮时保持空选即可。条件不满足时默认静默跳过，除非开启调试日志。',
      ].join('<br/>')),
    qqMarkdownKeyboardJson: Schema.string()
      .role('textarea', { rows: [6, 16] })
      .default(stringifyCompact(DEFAULT_QQ_MARKDOWN_KEYBOARD))
      .description([
        '⌨️ <b>QQ Markdown 按钮 JSON 配置。</b>',
        '默认包含四行八个常用操作与出图按钮，支持 <code>${commandPrefix}</code> 动态前缀占位符。',
        '支持自定义按钮文字、颜色样式 (style) 和点击操作；JSON 解析失败时自动回退默认按钮。',
      ].join('<br/>')),
    qqMarkdownApiImageStorageMode: Schema.union([
      Schema.const('origin').description('🔗 origin · 使用 FastAPI 原始公网 URL（默认）'),
      ...hostingChoices,
    ]).role('radio').default('origin').description([
      '🖼️ <b>QQ Markdown 的 FastAPI 图片</b>，包括主整图、附加封面、标题 Logo 和单品 Icon。',
      '默认公网后端可直接选 origin。腾讯会拿到原始图片 URL，整图链接含身高与装扮 ID。内网后端请选择 server 或 assets。',
      localMaterials,
    ].join('<br/>')),
    qqMarkdownLocalImageStorageMode: Schema.union(hostingChoices).role('radio').default('server').description([
      '🖼️ <b>QQ Markdown 的本地成品图</b>，仅影响 Puppeteer 和 Takumi 生成的完整图片。',
      '推荐使用 server，按数量自动清理。本地成品没有原始公网 URL，当前 QQ Markdown 需要腾讯服务器能下载的地址。托管失败时改发普通图片。',
      localMaterials,
    ].join('<br/>')),
    qqMarkdownImageSelfUrl: Schema.string().role('textarea', { rows: [2, 5] }).default('').description([
      '🌐 server 模式的公网 URL 覆盖值。',
      '示例：<code>http://【公网地址】:【端口】</code>。',
      '仅图片 URL 生成模式为 server 时生效；留空则回退 ctx.server.config.selfUrl。',
    ].join('<br/>')),
    qqMarkdownImageMaxFiles: Schema.number().step(1).default(50).description([
      '🧹 server 模式整图和封面合计数量上限。项目徽标和单品图标不占额度。',
      '缓存目录固定为 ctx.baseDir/cache/skykid-height-cosmetic-query；仅保留最新 N 张，填写 <= 0 表示不设置上限。',
    ].join('<br/>')),
    qqMarkdownHelpCommand: Schema.boolean().default(true).description([
      '❔ <b>QQ 官方平台下帮助指令是否以原生 Markdown 形式发送。</b>',
      '✅ <b>默认开启</b>：在 QQ 官方平台下以原生 Markdown 渲染卡片发送帮助；',
      'ℹ️ <b>关闭或非 QQ 平台</b>：直接将统一的 Markdown 帮助内容作为原始文本发出。',
    ].join('<br/>')),
    qqMarkdownEmbedApiImage: Schema.boolean().default(true).description('🌐 QQ 官方平台下，API 出图是否改为 QQ Markdown 内联图片。关闭后保持普通图片 + 耗时文本。'),
    qqMarkdownEmbedPptrImage: Schema.boolean().default(true).description('🖼️ QQ 官方平台下，Puppeteer 出图是否改为 QQ Markdown 内联图片。关闭后保持普通图片 + 耗时文本。'),
    qqMarkdownEmbedTakumiImage: Schema.boolean().default(true).description('⚡ QQ 官方平台下，Takumi 出图是否改为 QQ Markdown 内联图片。关闭后保持普通图片 + 耗时文本。'),
    qqMdStyleShowCosmeticIcon: Schema.boolean().default(true).description([
      '🖼️ QQ Markdown 格式风格模式下，装扮文字左侧是否展示装扮物品小图标。',
      '⚠️ <b>前置要求</b>：必须配置好 <code>imageApi</code> 后端；且使用 <code>server</code> 模式时必须确保已配置可供腾讯 QQ 访问的公网 <code>selfUrl</code>（如frp）。',
    ].join('<br/>')),
    qqMdTableShowCosmeticIcon: Schema.boolean().default(true).description([
      '📊 QQ Markdown 表格模式下，是否展示装扮物品小图标。',
      '⚠️ <b>前置要求</b>：同上，需配置好 <code>imageApi</code> 后端与可供腾讯 QQ 访问的公网环境（如frp）。',
    ].join('<br/>')),
    qqMdStyleShowApiCover: Schema.boolean().default(true).description([
      '🖼️ <b>QQ Markdown 格式风格是否附加 FastAPI 封面图。</b>',
      'Koishi 获取封面时在总时限内最多重试 2 次，失败则省略封面。QQ Markdown 直连时由腾讯下载。',
    ].join('<br/>')),
    qqMdTableShowApiCover: Schema.boolean().default(true).description([
      '🖼️ <b>QQ Markdown 表格模式是否附加 FastAPI 封面图。</b>',
      'Koishi 获取封面时在总时限内最多重试 2 次，失败则省略封面。QQ Markdown 直连时由腾讯下载。',
    ].join('<br/>')),
    qqMdCosmeticIconSize: Schema.union([
      Schema.const(QQ_MARKDOWN_COSMETIC_ICON_SIZE.MINIMAL).description('【🔹 minimal】10×10 px 极简微标（对齐文字行高无位移）'),
      Schema.const(QQ_MARKDOWN_COSMETIC_ICON_SIZE.SMALL).description('【✨ small】36×36 px 精致小标（默认推荐，表格推荐）'),
      Schema.const(QQ_MARKDOWN_COSMETIC_ICON_SIZE.MEDIUM).description('【📱 medium】48×48 px 列表标准标'),
      Schema.const(QQ_MARKDOWN_COSMETIC_ICON_SIZE.LARGE).description('【🖼️ large】96×96 px 中等单品预览大图'),
      Schema.const(QQ_MARKDOWN_COSMETIC_ICON_SIZE.XLARGE).description('【🌟 xlarge】192×192 px 高清单品展示'),
      Schema.const(QQ_MARKDOWN_COSMETIC_ICON_SIZE.ORIGINAL).description('【📦 original】原始尺寸，不做任何压缩'),
    ]).role('radio').default(QQ_MARKDOWN_COSMETIC_ICON_SIZE.SMALL).description('📐 QQ Markdown 内联装扮图标尺寸规格。'),
    qqMdCosmeticIconCacheEnabled: Schema.boolean().default(true).description('💾 仅 server 中转单品图标时使用磁盘缓存。关闭后每次访问实时取图。直连和 assets 不使用此缓存。'),
    qqMdCosmeticIconCacheTtlMinutes: Schema.number().min(0).step(1).default(1440).description('🕒 单品图标缓存有效期（分钟）。默认一天，到期后下次访问刷新，0 表示永不过期。'),
    qqMdCosmeticIconTimestampBuster: Schema.boolean().default(false).experimental().description([
      '⏱️ <b>[实验性]</b> 装扮图标 URL 追加秒级 Unix 时间戳参数（<code>?t=...</code>）。',
      '⚠️ <b>使用场景</b>：如果发现 QQ 客户端中的装扮图标一直不刷新（显示的是历史本地缓存旧图），可以尝试打开此开关强制每次重新拉取最新图标。',
    ].join('<br/>')),
  }).description('💬 QQ 官方 Bot Markdown 适配设置'),

  Schema.object({
    verboseSessionLog: Schema.boolean().default(false).description('💬 是否在会话中输出详细调试信息。关闭时 QQ Markdown / 按钮跳过提醒默认不会发送到会话；开启后才会同步发送到会话。'),
    verboseConsoleLog: Schema.boolean().default(false).description('🛠️ 是否在控制台输出详细调试信息。关闭时 QQ Markdown / 按钮跳过提醒默认不会输出到控制台；开启后会输出请求 URL、payload 摘要、接口响应 JSON、渲染、发送、assets/server 图片 URL 生成和字体检查细节。'),
  }).description('🛠️ 调试设置'),
]) as unknown as Schema<Config>
