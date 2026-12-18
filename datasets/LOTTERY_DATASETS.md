<p align="center">
  <a href="./LOTTERY_DATASETS.md">中文</a> · <a href="./LOTTERY_DATASETS.en.md">English</a>
</p>

# 彩票历史数据集

这里汇总 AI-Spinach Lab 公开仓库提供的 16 种彩票历史开奖数据。每个玩法打包为一个 zip，内含 `data.csv`、`data.json` 和 `meta.json`。

> 本项目仅用于技术学习、研究与娱乐，不构成任何投注建议。开奖是随机事件，历史数据不保证未来结果。
>
> 专业版用户在站内已内置全部数据集，无需下载或上传；本页主要面向免费用户、离线备份及自定义数据场景。

<!-- DATASETS_TABLE_START -->
| 玩法 | 地区 | 规则 | 期数 | 时间范围 | 下载 |
| --- | --- | --- | ---: | --- | --- |
| **双色球 / Double Color Ball** | 中国 | 6 主 + 1 辅（1–33 / 1–16） | 3539 | 2003-02-23 → 2026-12-10 | [`ssq.zip`](china/ssq.zip) |
| **大乐透 / Super Lotto** | 中国 | 5 主 + 2 辅（1–35 / 1–12） | 2959 | 2007-05-30 → 2026-12-09 | [`dlt.zip`](china/dlt.zip) |
| **七乐彩 / Seven Star Color** | 中国 | 7 主 + 1 辅（1–30 / 1–30） | 3022 | 2007-01-03 → 2026-12-09 | [`qlc.zip`](china/qlc.zip) |
| **七星彩 / Seven Star** | 中国 | 6 主 + 1 辅（0–9 / 0–9） | 3105 | 2004-05-21 → 2026-12-08 | [`qxc.zip`](china/qxc.zip) |
| **排列三 / Pick 3** | 中国 | 3 主（0–9） | 7805 | 2004-11-14 → 2026-12-10 | [`pls.zip`](china/pls.zip) |
| **排列五 / Pick 5** | 中国 | 5 主（0–9） | 7803 | 2004-11-14 → 2026-12-10 | [`plw.zip`](china/plw.zip) |
| **福彩3D / 3D** | 中国 | 3 主（0–9） | 7837 | 2004-10-18 → 2026-12-10 | [`sd.zip`](china/sd.zip) |
| **快乐8 / Happy 8** | 中国 | 20 主（1–80） | 30 | 无日期（源站仅提供近期数据） | [`kl8.zip`](china/kl8.zip) |
| **强力球 / Powerball** | 美国 | 5 主 + 1 辅（1–69 / 1–26） | 1444 | 2015-10-07 → 2026-12-09 | [`us_powerball.zip`](us/us_powerball.zip) |
| **香港六合彩 / Mark Six** | 香港 | 6 主 + 1 辅（1–49 / 1–49） | 3459 | 2002-01-03 → 2026-12-10 | [`hk_mark_six.zip`](hk/hk_mark_six.zip) |
| **欧洲百万 / EuroMillions** | 英国 | 5 主 + 2 辅（1–50 / 1–12） | 1200 | 2015-06-12 → 2026-12-08 | [`uk_euromillions.zip`](uk/uk_euromillions.zip) |
| **乐透7 / Loto 7** | 日本 | 7 主 + 2 辅（1–37 / 1–37） | 706 | 2013-04-05 → 2026-12-04 | [`jp_loto7.zip`](jp/jp_loto7.zip) |
| **强力球 / Powerball** | 澳大利亚 | 7 主 + 1 辅（1–35 / 1–20） | 452 | 2018-04-19 → 2026-12-10 | [`au_powerball.zip`](au/au_powerball.zip) |
| **多多 / TOTO** | 新加坡 | 6 主 + 1 辅（1–49 / 1–49） | 1200 | 2015-03-26 → 2026-12-10 | [`sg_toto.zip`](sg/sg_toto.zip) |
| **威力彩 / Super Lotto** | 台湾 | 6 主 + 1 辅（1–38 / 1–8） | 1200 | 2015-05-25 → 2026-12-10 | [`tw_super_lotto.zip`](tw/tw_super_lotto.zip) |
| **大乐透 / Lotto 649** | 台湾 | 6 主 + 1 辅（1–49 / 1–49） | 1200 | 2016-05-10 → 2026-12-08 | [`tw_lotto_649.zip`](tw/tw_lotto_649.zip) |
<!-- DATASETS_TABLE_END -->

> 上表由脚本根据 `datasets/manifest.json` 自动生成（更新于 2026-12-10）；数据每日更新，随时回来下载最新版本即可。

## 下载

直接点击上表下载对应 zip 并解压，或使用命令行：

```bash
curl -L -o ssq.zip \
  https://github.com/zepen/ai-spinach-lab/raw/main/datasets/china/ssq.zip
unzip ssq.zip -d ssq
```

每个 zip 内含：

- `data.json`：数组格式，**推荐上传**
- `data.csv`：表格格式，也支持上传
- `meta.json`：玩法规则元信息，可选但推荐

## 上传到网站

1. 登录 [www.ai-spinachlab.com](https://www.ai-spinachlab.com)，进入「工作台」；
2. 点击数据集选择框旁的「上传数据」；
3. 填写数据集名称；
4. **数据结构**选择「自动识别」或「号码 / 集合数据」；
5. 上传 `data.json`（推荐）或 `data.csv`；
6. 可选上传同目录的 `meta.json`，系统会自动识别玩法规则；未上传时手动填写主序列个数、红球最小值 / 最大值、蓝球个数、蓝球最小值 / 最大值；
7. 点击保存，数据集会自动出现在下拉框并选中。

完整上传逻辑见 [主 README 的上传数据章节](../README.md#上传数据)，字段格式见 [数据集说明](./README.md)。
