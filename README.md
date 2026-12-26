# Steam Extension All-in-One

将 Steam 历史最低价、游戏进包记录、HLTB 通关时长和 SteamPy 查价整合到 Steam 网页中。仓库保留两份用途相近、运行环境不同的脚本：

- **脚本一：Tampermonkey 整合版 v1.12**
- **脚本二：Steam++ 快捷版 v2.67**（由 Steamcommunity 302 的 UserScript 功能加载，也可在 Tampermonkey 中运行）

> **两份脚本二选一。不要同时启用。** 两份脚本包含重复的史低、进包和 SteamPy 功能，同时运行可能导致重复请求、重复按钮或界面冲突。

## 一键安装

### 脚本一：Tampermonkey 整合版 v1.12

[![安装脚本一](https://img.shields.io/badge/Install-Script%201-brightgreen?style=for-the-badge)](https://raw.githubusercontent.com/WuLinLee/steam-extension-all-in-one/main/wo%20bi%20jiao%20xi%20huan%20yong%20de%20steamcha%20jian%20zheng%20he.user.js) [![下载脚本一](https://img.shields.io/badge/Download-Script%201-lightgrey?style=for-the-badge)](https://github.com/WuLinLee/steam-extension-all-in-one/blob/main/wo%20bi%20jiao%20xi%20huan%20yong%20de%20steamcha%20jian%20zheng%20he.user.js)

### 脚本二：Steam++ 快捷版 v2.67

[![安装脚本二](https://img.shields.io/badge/Install-Script%202-lightgrey?style=for-the-badge)](https://raw.githubusercontent.com/WuLinLee/steam-extension-all-in-one/main/%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81Steam%2B%2B%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%20%281%29.user.js) [![下载脚本二](https://img.shields.io/badge/Download-Script%202-blue?style=for-the-badge)](https://github.com/WuLinLee/steam-extension-all-in-one/blob/main/%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81Steam%2B%2B%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%20%281%29.user.js)

**Tampermonkey 安装：** 先安装 Tampermonkey，再点击对应的 INSTALL 按钮并确认安装。也可以打开脚本文件页，点击 Raw。

**Steamcommunity 302 安装脚本二（当前使用的加载方式）：** 下载脚本二的 .js 文件，在 Steamcommunity 302 的用户脚本（UserScript）功能中导入并启用。该功能需要 Ver.15.0.10 及以上版本；302 的脚本数据保存在 `C:\ProgramData\Steamcommunity_302\userscripts`，导入方式为本地文件。

两个脚本都配置了 @updateURL 和 @downloadURL。脚本管理器可按自身更新检查设置获取更新；Steamcommunity 302 以本地文件导入的脚本不读取 @updateURL，脚本更新后需要在 302 里重新导入该文件才能生效。

## 功能区别

| 功能 | 脚本一：Tampermonkey | 脚本二：Steam++ |
| :--- | :---: | :---: |
| 愿望单中国区历史最低价 | ✓ | ✓ |
| 单个游戏 / 套餐 / Bundle 详情页史低 | ✓ | ✓ |
| 游戏进包次数标记 | ✓ | ✓ |
| HLTB 页面内完整通关时长面板 | ✓ | — |
| HLTB 标题行内嵌时长摘要 | — | ✓ |
| HLTB 查询按钮及结果弹窗 | — | ✓ |
| SteamDB 快捷入口 | — | ✓ |
| SteamPy 代购 / CDK 查价 | ✓ | ✓ |

## 功能说明

### 1. 历史最低价

在愿望单游戏条目旁显示历史最低价、折扣幅度和发生日期；愿望单右上角提供刷新按钮。当前两个脚本都固定查询**中国区**，不提供国家 / 地区切换。

在单个游戏、套餐或捆绑包详情页，也会尝试在标题附近显示中国区历史最低价。数据请求使用 Augmented Steam 的价格接口；接口返回内容和 Steam 页面结构变化可能影响显示。

### 2. 游戏进包次数

在识别到 AppID 的 Steam 游戏卡片上显示黄色标签，例如“进过 3 包”。数据来自 [Barter.vg](https://barter.vg/) 的公开 Bundle JSON 数据，并在用户脚本管理器中缓存约 48 小时。

标签表示 Barter.vg 数据中记录的 Bundle 数量，不代表这些 Bundle 目前仍在售，也不能据此判断游戏未来一定会再次进包。

### 3. HLTB 通关时长

**脚本一**在 Steam 游戏详情页提供页面内 HLTB 面板，包含综合游玩时长、主线、主线 + 支线和完美通关等数据。自动匹配失败时可以手动输入游戏名称重新搜索，也可以清理当前游戏的查询缓存后重试。此功能使用 HLTB 网站的内部搜索 / 数据接口；网站验证、反爬挑战或接口改版可能导致搜索失败。

**脚本二**不包含脚本一的完整面板，而是直接在标题右侧显示无底色、无边框的 2×3 信息网格。第一行为蓝色 `HLTB` 与 `SCANNED YY-MM-DD` 扫描日期、`STEAM ID`、`HLTB ID`；第二行为“主线剧情 / 主线 + 支线 / 完美通关”。所有标签统一为 11px、600 字重，顶部 ID 与日期数值同样为 11px，底部时长为 14px；每格标签靠左、数值在固定宽度区域内居中，列间不使用竖线。摘要挂在标题行容器（`.apphub_HeaderStandardTop`，响应式页面为 `#gameHeaderImageCtn`）内绝对定位，以最左侧游戏标题的文字垂直中心线为基准，并把上下两排之间的分界线精确对齐到标题中心线；水平方向紧跟标题文字右侧 24px。标题不可见时回退到正式购买框标题下方。`STEAM ID` 和 `HLTB ID` 只采用当前 HLTB 在线接口实际返回的 `steamAppId`、`hltbId`；接口缺少字段时不会把页面 URL 或页面文字冒充接口结果，只允许脚本内已核实映射作为回退，缺少的值显示 `—`。`SCANNED` 日期来自接口的 `lastUpdatedAt`，显示时格式化为 `YY-MM-DD`。该摘要一进页面就先显示“加载中…”，查询结束后无论成功、失败还是无数据都会更新为对应状态：成功显示三列数据，接口不可用显示“查询失败”，接口正常但没有该游戏数据显示“暂无数据”。内嵌摘要复用同一套 HLTB 查询与格式化逻辑。Steam 站内跳转不会重跑整页脚本，因此脚本监听 `history.pushState/replaceState`、`popstate`、`hashchange`、`pageshow`，并用 URL 轮询与 `MutationObserver` 兜底：切换 AppID 后自动为当前游戏重建摘要和 HLTB / SteamDB 按钮，无需刷新页面。点击内嵌摘要或页面上的 HLTB 按钮会在点击时同步打开 Steam 客户端原生 CEF 独立弹窗，显示完整数据。查询流程如下：

1. 读取当前 Steam AppID 的在线数据；若 Steam 条目是 DLC，则尝试使用 Steam /api/appdetails 返回的 fullgame.appid 回退到本体。
2. 首先请求 hltbapi.codepotatoes.de 的 /steam/{AppID} 接口。
3. 未命中时，如果 AppID 属于脚本内人工核实的映射组，则依次尝试同组的其他地区版 AppID，并核对返回的 HLTB ID。
4. 仍未命中时，如果映射组内已有核实的 HLTB ID，则请求 /hltb/{HLTB ID}，并核对返回的 HLTB ID 与映射值一致后采用。
5. 成功时显示主线、主线 + 额外内容、100% 完成时长，以及在线接口提供的最后更新时间（如果有）。

脚本二当前包含 **18 组人工核实映射**：16 组地区版关联映射、OneShot 和 Wuppo。OneShot 使用 Steam AppID 420530 对应 HLTB ID 36582；Wuppo 使用 Steam AppID 400630 对应 HLTB ID 40259。

**脚本二不使用 HLTB 官网站内搜索、搜索令牌获取、离线 HLTB 数据库或本地 HLTB 时长缓存**；`/hltb/{HLTB ID}` 直查仅在映射表存在已核实 HLTB ID 时作为最后回退。如果当前 AppID、已核实的关联 AppID 及已核实 HLTB ID 均未返回可用数据，弹窗会显示失败原因和“重新查询”按钮；它不会自动在 HLTB 官网搜索，也不会注入 HLTB 网页脚本。

### 4. SteamDB 快捷入口（仅脚本二）

在 Steam 游戏购买区域提供 SteamDB 按钮，直接打开对应 AppID 页面。

### 5. SteamPy 查价

在 Steam 游戏商店页，脚本会尝试查询当前选择的版本，并显示可用的代购或 CDK 购买入口。

在愿望单中，点击“PY查价”按钮后开始查询。成功时显示“代”（代购页面）和 / 或“K”（CDK 页面）；服务正常返回但没有可用结果时显示“无价格”，不保留空白链接。网络错误、超时或服务异常时显示“查价失败，点击重试”，可再次点击重试。

SteamPy 价格、库存、版本和购买资格由第三方服务决定，可能变化。跳转购买前请自行核对游戏名称、版本、地区限制、激活条件和卖家信息。

**SteamPy 链接保持原始直开方式。** 当前脚本不会对 SteamPy 页面执行自动横向滚动、窗口尺寸修改或 iframe 嵌入，也不会为了这些功能修改 Steam++ Hosts 设置。

## 上游来源与许可证

本项目是混合来源的整合脚本，并非所有代码均为从零原创。可确认的来源包括：

| 功能 | 上游来源 |
| :--- | :--- |
| Steam 历史最低价 | [GreasyFork：Steam 史低自动查询](https://greasyfork.org/zh-CN/scripts/586080-steam-%E5%8F%B2%E4%BD%8E%E8%87%AA%E5%8A%A8%E6%9F%A5%E8%AF%A2-%E6%84%BF%E6%9C%9B%E5%8D%95-%E4%B8%AD%E6%97%A5%E5%9C%9F%E7%BE%8E-%E5%8D%95%E5%95%86%E5%93%81%E9%A1%B5-%E4%B8%AD-%E6%89%8B%E6%9C%BA%E7%94%B5%E8%84%91%E9%80%9A%E7%94%A8) |
| 愿望单刷新图标 | [SteamTracking：Steam Labs 原始资源](https://github.com/SteamTracking/SteamTracking/blob/master/store.steampowered.com/public/javascript/labs/divingbell.js) |
| 进包次数 | [GreasyFork：Steam Family Game Analysis](https://greasyfork.org/zh-CN/scripts/588235-steam-family-game-analysis-publishable) |
| HLTB | [HLTB for Steam（Chrome Web Store）](https://chromewebstore.google.com/detail/hltb-for-steam/hcfnndjmgbpndcninokmfmlblngabgap) |
| SteamPy 查价 | [PY查价助手（Chrome Web Store）](https://chromewebstore.google.com/detail/py%E6%9F%A5%E4%BB%B7%E5%8A%A9%E6%89%8B/aeapdkmgpgihkiebomafllebjbjpmfok) |

HLTB for Steam 1.1.8 和 PY查价助手 1.0 的个人解包备份位于 [WuLinLee/back](https://github.com/WuLinLee/back)。该仓库是维护者的个人备份，不是两个扩展作者的官方源码仓库或原始发布渠道。

**本仓库没有覆盖所有文件的统一开源许可证。** 两个 GreasyFork 上游项目标注了 GPL 系列许可证；涉及这些代码的部分应遵守各自适用条款。个人备份中没有找到 HLTB for Steam 和 PY查价助手的 LICENSE 文件或明确授权，因此不能据此推定原作者允许再分发、改授权或商用。请阅读仓库中的 [LICENSE](LICENSE)，不要把整个仓库误认为已获 MIT、GPL 或其他单一许可证授权。

如上游作者认为需要补充署名或移除相关部分，请通过 [GitHub Issues](https://github.com/WuLinLee/steam-extension-all-in-one/issues) 联系。

## 更新记录

### 当前版本（2026-12-26）

| 脚本 | 版本 | 运行环境 |
| :--- | :---: | :--- |
| 脚本一：Tampermonkey 整合版 | **1.12** | Tampermonkey / 兼容用户脚本管理器 |
| 脚本二：Steam++ 快捷版 | **2.67** | Steamcommunity 302 UserScript / Tampermonkey |

**v2.67：**
- 移除内嵌 HLTB 摘要的 `title` 属性及其在所有状态下的提示文案，悬停时不再弹出黑色原生提示框；点击摘要或原 HLTB 按钮打开弹窗的行为保持不变。

**v2.66：**
- 顶部日期标签由 `UPDATED` 改为 `SCANNED`，格式保持 `YY-MM-DD`。
- 垂直定位改用最左侧游戏标题的文字垂直中心线，而不是“社区中心”按钮中心；成功状态会把 2×3 网格上下两排之间的分界线精确对齐到标题中心线。

**v2.65：**
- 将 2×3 网格的上下两排行间距从 4px 收紧为 0，两排文字更紧凑。
- 每个格子的标签与数值改用垂直中心对齐，使下方时长数字和“小时”与左侧标签共用同一条水平中心线，不再按文字基线显得靠上。

**v2.64：**
- 标题行 HLTB 摘要改为紧跟游戏标题右侧 24px 的 2×3 网格，移除全部竖线；标签靠左，每列数值在统一宽度区域内居中，上下两排共用列宽。
- 顶部增加接口返回的 `STEAM ID`、`HLTB ID` 与 `UPDATED YY-MM-DD` 数据更新日期；顶部标签和数值统一为 11px / 600，下方时长保持 14px / 600。
- 严格区分 ID 来源：只显示 HLTB 在线接口返回的 `steamAppId` 和 `hltbId`；字段缺失时只允许脚本内已核实映射回退，否则显示 `—`，不再用页面 AppID 静默补齐。
- 成功状态始终保留三列时长，缺失的单项显示 `—`；加载、失败和无数据状态继续单独显示。

**v2.63：**
- 移除 HLTB 标题行摘要的深色渐变背景、细边框、圆角、悬停边框和内边距，改为直接显示在页面背景上的纯文字。
- 垂直定位改用“社区中心”按钮所在区域的中心，缺失时回退到游戏标题中心，修复摘要与标题、社区中心按钮不在同一水平中心线的问题；水平居中和长标题避让保持不变。

**v2.62：**
- 移除标题行 HLTB 摘要中 `HLTB` 小字的胶囊边框、半透明背景、圆角和悬停高亮；改为无底色的普通蓝色小字，深色卡片框与其余布局保持不变。

**v2.61：**
- HLTB 标题行摘要恢复为蓝色 `HLTB` 小徽标，移除内嵌 SVG 秒表图标及 `How Long To Beat` 英文文字；深色卡片和三项通关时长保持不变。

**v2.60：**
- 修复 HLTB 卡片位置偏低：改为挂载在标题行容器（`.apphub_HeaderStandardTop`，响应式页面为 `#gameHeaderImageCtn`）内并绝对定位，`top: 50%` + `translate(-50%, -50%)` 与标题、社区中心按钮同处一条水平线并水平居中，不再排到标题下方贴近媒体区。
- 标题过长或窗口变窄时，自动把卡片移到标题文字与“社区中心”按钮之间的空白区居中（与标题至少间隔 16px），并重新计算最大宽度允许换行；窗口 `resize` 时重新计算。
- 品牌区新增内嵌 SVG 秒表图标（16px，`#67c1f5`），显示在 `How Long To Beat` 文字左侧，不依赖外链图片资源。

**v2.59：**
- 参考脚本一重做 HLTB 内嵌摘要：不再覆盖在标题行上，改为独立卡片插在标题块之后、媒体区之前并水平居中；沿用脚本一的深色渐变背景、`#2a3f5f` 边框、3px 圆角与 `8px 14px` 内边距。
- 字号与配色对齐脚本一：`How Long To Beat` 品牌 13px 白色 600，标签 11px 灰字 `#8f98a0`，数值 14px 白色 600，主线剧情数值金色 `#ffcc00`，各项间距 18px、无分隔线。
- 文案对齐脚本一：主线剧情 / 主线 + 支线 / 完美通关，加载状态显示“加载中…”。
- 删除标题覆盖定位相关代码与 `.is-title-overlay` 样式。

**v2.58：**
- 移除探索队列专项适配：删除队列模式判断、队列操作条（`#queueActionsCtn` / `.queue_actions_ctn` / `.queue_ctn` / `.queue_and_playtime`）挂载与回退逻辑，不再针对 `?queue=1` 做任何特殊处理；通用详情页逻辑保留。
- 标题 HLTB 摘要字号改为标题的 0.6 倍（约 15–16px），与标题文字至少间隔 20px，优先在标题行内居中；会压住标题或“社区中心”按钮时移到两者之间的空白区居中。
- `HLTB` 徽标恢复固定小尺寸（10px 字、16px 行高），数值与标签字号按比例微调，修复上一版徽标和分隔线比例失调的问题。

**v2.57：**
- 修复“只有刷新才显示”：监听 Steam 商店站内跳转（`history.pushState/replaceState`、`popstate`、`hashchange`、`pageshow`），并以 URL 轮询与 `MutationObserver` 兜底；切换游戏后自动清理旧界面、为当前 AppID 重建 HLTB 摘要与 HLTB / SteamDB 按钮，无需刷新。
- 修复 Steam 重渲染页面后注入元素被清掉的问题：摘要或按钮容器缺失时会自动补挂，复用已缓存的 HLTB 查询结果即时显示。
- 修复切换游戏后按钮仍指向旧 AppID 的问题：按钮、摘要和弹窗改为读取当前 `data-appid`。
- 标题 HLTB 摘要改为绝对定位覆盖在标题行内并垂直居中，不再作为第二行把下方视频往下挤；字号继承标题字号（页面标题为 1em），标签、数值、分隔线与徽标按比例缩放。
- 标题文字过长时，摘要自动移到标题右侧到“社区中心”按钮之间的空白区居中，避免压住标题。

**v2.56：**
- HLTB 标题摘要改为标题下方单独一行居中显示（整行宽、内容居中），不再跟在标题文字后面。
- 标题摘要常驻显示四种状态：进入页面先显示“查询中…”，成功后显示三项时长，接口失败显示“查询失败”，接口正常但无数据时显示“暂无数据”；四种状态都可点击打开详情弹窗。
- 区分 HLTB 接口传输失败与“正常返回但无数据”，不再把请求失败显示成“暂无数据”。
- 修复探索队列（`?queue=1`）页面按钮不显示：按钮不再挂到体验版下载框 `demo_above_purchase`，队列页统一挂到可见的队列操作条（`#queueActionsCtn` / `.queue_actions_ctn`）；普通详情页仍挂在正式购买框。
- 标题不可见时的摘要回退锚点扩展为 `#appHubAppName_responsive`、正式购买框标题、队列操作条。
- 修复“暂无数据”状态被误加失败配色样式的问题。

**v2.55：**
- 新增 HLTB 标题行内嵌时长摘要：普通商店详情页与探索队列（`?queue=1`）详情页通用，标题不可见时自动回退到购买区域标题；点击摘要可打开详情弹窗。
- 优化 HLTB 弹窗三列时长的排版（等宽卡片网格，窄屏自动改为单列），并复用同一套查询结果。
- 修复 HLTB“在线数据更新于”日期格式化正则被双重转义的问题。
- 恢复映射组内已核实 HLTB ID 的 `/hltb/{HLTB ID}` 回退，修复 OneShot、界之轨迹、Wuppo 在线 AppID 查不到时无法显示的问题。
- SteamPy 查价区分服务失败与无结果：网络错误、超时或服务异常时显示“查价失败，点击重试”，不再误报“无价格”并禁用按钮。
- 进包数据请求失败时改用过期缓存或自动重试（最多 2 次）；兼容 302 以字符串保存的缓存值。

**v2.54：**
- 删除通过映射中的 HLTB ID 直接请求 `/hltb/{HLTB ID}` 的回退；保留原有 Steam AppID 查询、关联地区版 AppID 查询及映射校验顺序。

**v2.53：**
- 清理未使用的 GM 权限、重复的页面匹配声明、未读取的数据标记和失效样式。
- 合并愿望单史低插入逻辑，修正 PY 查价按钮的定位选择器。
- 修正商品详情页史低元素缺少 class，导致进包角标无法按预期紧跟史低显示的问题。
- 修复 HLTB 异常处理中的变量作用域问题，确保请求抛错时仍能正常显示错误提示。
- 保留原始 SteamPy 代购 / CDK 直达地址；不包含自动滚动、弹窗尺寸、iframe 或 SteamPy 专用诊断功能。

**v2.47：**
- 增加显示 HLTB 在线接口返回的游戏数据更新时间；没有有效日期时不显示该字段。

**v2.46：**
- 清理此前 HLTB 搜索实验，恢复直接在线 API 查询逻辑。
- 增加 Wuppo 映射；不再包含 HLTB 离线数据分片、别名索引或本地数据生成脚本。

## 问题反馈

发现功能失效、Steam 页面结构变化或第三方接口不可用时，欢迎通过 [GitHub Issues](https://github.com/WuLinLee/steam-extension-all-in-one/issues) 提交问题，并附上出错页面、控制台报错和脚本版本。
