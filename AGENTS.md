# Koishi 插件维护约定

本仓库在 Yarn 4 工作区中开发。使用 Yarn Berry，不使用 npm 或 pnpm。构建时在工作区根目录运行 `yarn build skykid-height-cosmetic-query`。

## 预览图审核

- 可直接在插件目录执行 `yarn preview:generate-preview-images --open`。生成物和审核清单只写入已忽略的 `temp/preview/`。生成和测试步骤不得写入仓库的 `docs/images/preview/`。
- 仅自动生成 dryrun、live 两组的 Puppeteer、Takumi、FastAPI 图片。Text、Forward、QQ Markdown Style、QQ Markdown Table 的 8 张真实聊天截图由开发者手动更新。不得用模拟界面或其他图片代替。
- 替换正式图片之前，先展示对比页、批次号、文件清单、成功数、警告和失败原因。必须获得开发者对本批具体图片的明确覆盖授权。要求生成、查看、测试或发布代码均不代表同意覆盖图片。
- 仅使用 `yarn preview:replace-preview-images` 写回。交互模式由开发者输入确认语。已在对话中收到本批明确授权时，Agent 才能使用 `--confirm <批次号>`。禁止自行代替开发者确认、绕过校验或直接复制文件覆盖。
- 失败批次不得写回。清单、临时图或正式原图如有变化，重新生成并取得新批次授权。保留 `temp/preview-backups/<批次号>/` 中的原图备份。
- 预览流程不发送 QQ 消息、不查询真实好友码、不读私人账号数据，不自动提交、推送或发布。涉及写回的回归测试仅能在隔离的临时目录中执行。
