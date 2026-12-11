<p align="center">
  <img src="assets/logo.png" alt="AI-Spinach Lab" width="112" />
</p>

<h1 align="center">AI-Spinach Lab</h1>

<p align="center"><b>在浏览器里训练序列模型的实验室</b></p>

<p align="center">
  <a href="https://www.ai-spinachlab.com"><img alt="Website" src="https://img.shields.io/badge/Website-www.ai--spinachlab.com-10b981?style=flat-square&logo=googlechrome&logoColor=white" /></a>
  <img alt="Datasets" src="https://img.shields.io/badge/Datasets-16_games-2563eb?style=flat-square" />
</p>

<p align="center">
  <a href="https://www.ai-spinachlab.com">在线体验</a> ·
  <a href="https://www.ai-spinachlab.com/docs">技术文档</a> ·
  <a href="./datasets/README.md">数据集说明</a>
</p>

> 本项目仅用于技术学习、研究与娱乐，不构成任何投注建议。开奖是随机事件，历史数据不保证任何未来结果。

## 这是什么

**AI-Spinach Lab** 是一个运行在浏览器里的序列模型实验平台：无需安装、数据不出本地，打开网页就能训练 **LSTM** 与 **Transformer** 模型，查看 loss 曲线、做回测评估。

线上产品：[**www.ai-spinachlab.com**](https://www.ai-spinachlab.com)

- 纯浏览器端训练，基于 TensorFlow.js + WebGL 调用本机 GPU
- 内置 LSTM 与 Transformer，一键切换对比
- 可视化评估：loss 曲线、误差指标、概率分布
- 支持上传自己的 CSV / JSON 数据集
- **专业版内置全部历史数据集**，无需下载或上传，开箱即训
- 中文 / English 双语

## 快速开始

1. 打开 [www.ai-spinachlab.com](https://www.ai-spinachlab.com)；
2. 选择彩种 / 数据集，选择 LSTM 或 Transformer；
3. 调整窗口、轮次等参数，在浏览器本地训练并查看 loss 曲线；
4. 训练完成后做预测、回测。

想先了解原理，可以看[技术文档](https://www.ai-spinachlab.com/docs)。

## 数据集

仓库的 [`datasets/`](./datasets) 下按地区 / 玩法提供 16 种彩票的历史开奖数据，每个玩法一个 zip 包，内含 `data.csv`、`data.json`、`meta.json`。

<!-- DATASETS_TABLE_START -->
| 玩法 | 地区 | 规则 | 期数 | 时间范围 | 下载 |
| --- | --- | --- | ---: | --- | --- |
| **双色球 / Double Color Ball** | 中国 | 6 主 + 1 辅（1–33 / 1–16） | 3539 | 2003-02-23 → 2026-12-10 | [`ssq.zip`](datasets/china/ssq.zip) |
| **大乐透 / Super Lotto** | 中国 | 5 主 + 2 辅（1–35 / 1–12） | 2959 | 2007-05-30 → 2026-12-09 | [`dlt.zip`](datasets/china/dlt.zip) |
| **七乐彩 / Seven Star Color** | 中国 | 7 主 + 1 辅（1–30 / 1–30） | 3023 | 2007-01-03 → 2026-12-11 | [`qlc.zip`](datasets/china/qlc.zip) |
| **七星彩 / Seven Star** | 中国 | 6 主 + 1 辅（0–9 / 0–9） | 3105 | 2004-05-21 → 2026-12-08 | [`qxc.zip`](datasets/china/qxc.zip) |
| **排列三 / Pick 3** | 中国 | 3 主（0–9） | 7806 | 2004-11-14 → 2026-12-11 | [`pls.zip`](datasets/china/pls.zip) |
| **排列五 / Pick 5** | 中国 | 5 主（0–9） | 7804 | 2004-11-14 → 2026-12-11 | [`plw.zip`](datasets/china/plw.zip) |
| **福彩3D / 3D** | 中国 | 3 主（0–9） | 7838 | 2004-10-18 → 2026-12-11 | [`sd.zip`](datasets/china/sd.zip) |
| **快乐8 / Happy 8** | 中国 | 20 主（1–80） | 30 | 无日期（源站仅提供近期数据） | [`kl8.zip`](datasets/china/kl8.zip) |
| **强力球 / Powerball** | 美国 | 5 主 + 1 辅（1–69 / 1–26） | 1444 | 2015-10-07 → 2026-12-09 | [`us_powerball.zip`](datasets/us/us_powerball.zip) |
| **香港六合彩 / Mark Six** | 香港 | 6 主 + 1 辅（1–49 / 1–49） | 3459 | 2002-01-03 → 2026-12-10 | [`hk_mark_six.zip`](datasets/hk/hk_mark_six.zip) |
| **欧洲百万 / EuroMillions** | 英国 | 5 主 + 2 辅（1–50 / 1–12） | 1200 | 2015-06-12 → 2026-12-08 | [`uk_euromillions.zip`](datasets/uk/uk_euromillions.zip) |
| **乐透7 / Loto 7** | 日本 | 7 主 + 2 辅（1–37 / 1–37） | 707 | 2013-04-05 → 2026-12-11 | [`jp_loto7.zip`](datasets/jp/jp_loto7.zip) |
| **强力球 / Powerball** | 澳大利亚 | 7 主 + 1 辅（1–35 / 1–20） | 452 | 2018-04-19 → 2026-12-10 | [`au_powerball.zip`](datasets/au/au_powerball.zip) |
| **多多 / TOTO** | 新加坡 | 6 主 + 1 辅（1–49 / 1–49） | 1200 | 2015-03-26 → 2026-12-10 | [`sg_toto.zip`](datasets/sg/sg_toto.zip) |
| **威力彩 / Super Lotto** | 台湾 | 6 主 + 1 辅（1–38 / 1–8） | 1200 | 2015-05-25 → 2026-12-10 | [`tw_super_lotto.zip`](datasets/tw/tw_super_lotto.zip) |
| **大乐透 / Lotto 649** | 台湾 | 6 主 + 1 辅（1–49 / 1–49） | 1200 | 2016-05-13 → 2026-12-11 | [`tw_lotto_649.zip`](datasets/tw/tw_lotto_649.zip) |

> 上表由脚本根据 `datasets/manifest.json` 自动生成（更新于 2026-12-11）；数据每日更新，随时回来下载最新版本即可。
<!-- DATASETS_TABLE_END -->

### 下载并上传到网站训练

> **专业版用户无需下载、也无需上传**：站内已内置开通上表全部数据集，登录后在「工作台」的数据集下拉框直接选择即可开训。以下流程主要面向免费用户，以及想离线保存或使用自定义数据的用户。

1. 在上表下载对应玩法的 zip 并解压（内含 `data.json`、`data.csv`、`meta.json`）；
2. 打开网站并登录，进入「工作台」，在数据集下拉框旁点击「上传数据」；
3. 在上传弹窗中：
   - 在「数据文件」处选择 `data.json`（推荐，含真实期号与日期；`data.csv` 也支持）；
   - 在「meta 文件」处选择同目录的 `meta.json`（**可选**）。上传后系统会**自动识别玩法规则**（主/附加序列个数与范围、是否 0 起始、是否按位），并启用红/蓝球显示。没有 meta 也能正常上传，只是需要手动填写规则；
4. 未上传 meta 时，参考 zip 内 `meta.json` 的 `rule` 手动填写：序列长度（主序列个数）、最小值、最大值、附加序列个数、附加序列最大号码；
5. 在工作台上传弹窗中保存后，弹窗会自动关闭，数据集会出现在下拉框中并自动选中，加载数据即可开始训练。

> 同名数据集保存时会提示是否覆盖，确认后将用新数据替换原数据集。

完整字段说明见 [数据集说明](./datasets/README.md)。

## MCP 服务（即将上线）

> 把 AI-Spinach Lab 的整套「训练 → 预测 → 回测」能力，直接装进你的本地 AI Agent。

我们正在把站点核心能力封装为 **本地 MCP（Model Context Protocol）服务**，作为 **极客版（Geek）** 订阅的一部分提供下载与接入。开箱即可让 Claude Desktop、WorkBuddy、DeepSeek Harness 等支持 MCP 的 Agent 直接调用：

- **一句话全托管**：告诉 Agent 你的目标，自动完成数据加载、模型训练、号码预测与回测分析。
- **本地运行，数据不出本地**：基于本机 CPU / GPU 训练，隐私可控。
- **完全自定义**：序列长度、窗口、轮次、模型结构、采样策略……想怎么调就怎么调。
- **数据即插即用**：本仓库 `datasets/` 下的历史开奖数据与站内上传格式完全一致，下载解压即可作为 MCP 数据源。
- **与 Agent 无缝协作**：把重复的分析流程交给 Agent，你只负责提需求。

> 适合想让 AI Agent 接管重复分析、又希望数据只在本地流转的进阶玩家与研究者。

极客版为独立订阅（即将开放），可在站内「极客 / Geek」页生成 API Key 并绑定设备。MCP 服务正式发布后，将在此处补充下载方式与接入文档，欢迎 Star / Watch 本仓库获取第一手更新。

了解极客版权益：[www.ai-spinachlab.com](https://www.ai-spinachlab.com)

## 常见问题

**专业版还需要下载 / 上传数据吗？**
不需要。专业版已在站内内置开通全部数据集，登录后在「工作台」的数据集下拉框直接选择即可训练；本仓库的下载主要用于免费用户、离线备份或自定义数据。

**怎么把数据上传到网站？**
登录后进入「工作台」，点击数据集旁的「上传数据」，选择该玩法的 `data.json`；建议同时上传 `meta.json`，让系统自动识别规则。

**上传 `data.csv` 还是 `data.json`？**
优先推荐 `data.json`（含真实期号与日期，兼容性最好）；`data.csv` 也支持，程序会自动识别期号与日期列。

**`meta.json` 是必须的吗？**
不是，可选。上传 `meta.json` 后能精准识别玩法并自动填好主/附加序列个数与范围，同时启用红/蓝球显示；不上传则需手动填写规则。

**新建玩法时规则怎么填？**
最省事的方式是同时上传 `meta.json`，系统会自动填好；也可参考 `meta.json` 的 `rule` 手动填写序列长度、最小值、最大值、附加序列个数、附加序列最大号码。

**导入后数据被跳过 / 报错？**
检查号码个数与范围是否和玩法规则一致（尤其是 0 起始的玩法要把最小值设为 0）、期号是否唯一、日期格式是否正确；调整后重新上传。

**数据会更新吗？**
会。数据会持续更新，随时回来下载最新的 zip 即可。

**极客版 / MCP 是什么？**
极客版是本站为进阶用户提供的独立订阅，包含可下载的本地 MCP 服务，让本地 AI Agent 直接托管训练、预测与回测。详见上方「MCP 服务（即将上线）」章节。

## 声明

- 本项目仅供**技术学习、研究与娱乐**，不构成任何投注建议。
- 请理性看待随机结果，遵守当地法律法规。
- 开奖数据版权归各开奖机构 / 数据源所有，本仓库仅做聚合与格式整理。

<p align="center"><sub>Built with care · <a href="https://www.ai-spinachlab.com">www.ai-spinachlab.com</a></sub></p>
