# Steam Extension All-in-One

将 Steam 历史最低价、游戏进包记录、HLTB 通关时长和 SteamPy 查价整合到 Steam 网页中。仓库保留两份用途相近、运行环境不同的脚本：

- **脚本一：Tampermonkey 整合版 v1.12**
- **脚本二：Steam++ 快捷版 v2.54**（也可在 Tampermonkey 中运行）

> **两份脚本二选一。不要同时启用。** 两份脚本包含重复的史低、进包和 SteamPy 功能，同时运行可能导致重复请求、重复按钮或界面冲突。

## 一键安装

### 脚本一：Tampermonkey 整合版 v1.12

[![安装脚本一](https://img.shields.io/badge/Install-Script%201-brightgreen?style=for-the-badge)](https://raw.githubusercontent.com/WuLinLee/steam-extension-all-in-one/main/wo%20bi%20jiao%20xi%20huan%20yong%20de%20steamcha%20jian%20zheng%20he.user.js) [![下载脚本一](https://img.shields.io/badge/Download-Script%201-lightgrey?style=for-the-badge)](https://github.com/WuLinLee/steam-extension-all-in-one/blob/main/wo%20bi%20jiao%20xi%20huan%20yong%20de%20steamcha%20jian%20zheng%20he.user.js)

### 脚本二：Steam++ 快捷版 v2.54

[![安装脚本二](https://img.shields.io/badge/Install-Script%202-lightgrey?style=for-the-badge)](https://raw.githubusercontent.com/WuLinLee/steam-extension-all-in-one/main/%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81Steam%2B%2B%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%20%281%29.user.js) [![下载脚本二](https://img.shields.io/badge/Download-Script%202-blue?style=for-the-badge)](https://github.com/WuLinLee/steam-extension-all-in-one/blob/main/%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81Steam%2B%2B%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%EF%BC%81%20%281%29.user.js)

**Tampermonkey 安装：** 先安装 Tampermonkey，再点击对应的 INSTALL 按钮并确认安装。也可以打开脚本文件页，点击 Raw。

**Steam++ / Watt Toolkit 安装脚本二：** 下载脚本二的 .js 文件，在 Steam++ 的“网络加速 → 加速设置”中启用脚本，再到“网络加速 → 脚本配置 → 导入”选择该文件。具体菜单名称可能随客户端版本变化。

两个脚本都配置了 @updateURL 和 @downloadURL。脚本管理器可按自身更新检查设置获取更新；Steam++ 用户可以在脚本管理界面手动更新导入脚本。

## 功能区别

| 功能 | 脚本一：Tampermonkey | 脚本二：Steam++ |
| :--- | :---: | :---: |
| 愿望单中国区历史最低价 | ✓ | ✓ |
| 单个游戏 / 套餐 / Bundle 详情页史低 | ✓ | ✓ |
| 游戏进包次数标记 | ✓ | ✓ |
| HLTB 页面内完整通关时长面板 | ✓ | — |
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

**脚本二**不包含脚本一的页面内面板。游戏购买区域的 HLTB 按钮会在点击时同步打开 Steam 客户端原生 CEF 独立弹窗，查询流程如下：

1. 读取当前 Steam AppID 的在线数据；若 Steam 条目是 DLC，则尝试使用 Steam /api/appdetails 返回的 fullgame.appid 回退到本体。
2. 首先请求 hltbapi.codepotatoes.de 的 /steam/{AppID} 接口。
3. 未命中时，如果 AppID 属于脚本内人工核实的映射组，则依次尝试同组的其他地区版 AppID，并核对返回的 HLTB ID。
4. 成功时显示主线、主线 + 额外内容、100% 完成时长，以及在线接口提供的最后更新时间（如果有）。

脚本二当前包含 **18 组人工核实映射**：16 组地区版关联映射、OneShot 和 Wuppo。OneShot 使用 Steam AppID 420530 对应 HLTB ID 36582；Wuppo 使用 Steam AppID 400630 对应 HLTB ID 40259。

**脚本二没有 HLTB ID 直查回退、HLTB 官网站内搜索、搜索令牌获取、离线 HLTB 数据库或本地 HLTB 时长缓存。** 如果当前 AppID 及已核实映射组中的关联 AppID 在线查询都无法返回可用数据，弹窗会显示失败原因和“重新查询”按钮；它不会自动在 HLTB 官网搜索，也不会注入 HLTB 网页脚本。

### 4. SteamDB 快捷入口（仅脚本二）

在 Steam 游戏购买区域提供 SteamDB 按钮，直接打开对应 AppID 页面。

### 5. SteamPy 查价

在 Steam 游戏商店页，脚本会尝试查询当前选择的版本，并显示可用的代购或 CDK 购买入口。

在愿望单中，点击“PY查价”按钮后开始查询。成功时显示“代”（代购页面）和 / 或“K”（CDK 页面）；没有可用结果时显示状态文字，不保留空白链接。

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

### 当前版本（2026-12-13）

| 脚本 | 版本 | 运行环境 |
| :--- | :---: | :--- |
| 脚本一：Tampermonkey 整合版 | **1.12** | Tampermonkey / 兼容用户脚本管理器 |
| 脚本二：Steam++ 快捷版 | **2.54** | Steam++ 脚本配置 / Tampermonkey |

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
