<p align="center">
  <a href="./README.md">中文</a> · <a href="./README.en.md">English</a>
</p>

# 历史开奖数据集

这里存放 [AI-Spinach Lab](https://www.ai-spinachlab.com) 使用的各彩种历史开奖数据，按地区 / 玩法归类，每个玩法一个 zip 包。

数据来自公开开奖渠道，**仅供学习、研究与技术娱乐使用，不构成任何投注建议**。

- 总清单：[`manifest.json`](./manifest.json)
- 返回主介绍：[README](../README.md)

## 目录结构

```
datasets/
├── manifest.json              # 总清单：每个玩法的期数、时间范围、下载路径
├── china/
│   ├── ssq.zip                # 双色球
│   ├── dlt.zip                # 大乐透
│   ├── qlc.zip                # 七乐彩
│   ├── qxc.zip                # 七星彩
│   ├── pls.zip                # 排列三
│   ├── plw.zip                # 排列五
│   ├── sd.zip                 # 福彩3D
│   └── kl8.zip                # 快乐8
├── us/us_powerball.zip        # 美国强力球
├── hk/hk_mark_six.zip         # 香港六合彩
├── uk/uk_euromillions.zip     # 欧洲百万
├── jp/jp_loto7.zip            # 日本乐透7
├── au/au_powerball.zip        # 澳大利亚强力球
├── sg/sg_toto.zip             # 新加坡多多
└── tw/
    ├── tw_super_lotto.zip     # 台湾威力彩
    └── tw_lotto_649.zip       # 台湾大乐透
```

## 每个 zip 里有什么

| 文件 | 说明 |
| --- | --- |
| `data.csv` | 表格格式 |
| `data.json` | 数组格式，**推荐用于导入网站** |
| `meta.json` | 玩法元信息：规则、期数、时间范围、来源 |

所有数据均按**时间升序**排列（最早的一期在前，最新的一期在后）。

### data.csv

表头固定为 `issue,date` + 主号列 + 特别号列。没有特别号的玩法则没有 `blue_*` 列。

```csv
issue,date,red_1,red_2,red_3,red_4,red_5,red_6,blue_1
26140,2026-12-06,1,6,7,10,12,18,2
26141,2026-12-08,10,15,20,28,32,33,1
```

- `issue`：期号
- `date`：开奖日期（`YYYY-MM-DD`；少数数据源不提供日期时为空）
- `red_1..red_N`：主号，从小到大
- `blue_1..blue_M`：特别号 / 辅助号

### data.json

顶层是数组，每个元素对应一期，字段与站内导入格式兼容：

```json
[
  { "draw": "26140", "date": "2026-12-06", "numbers": [1, 6, 7, 10, 12, 18, 2] },
  { "draw": "26141", "date": "2026-12-08", "numbers": [10, 15, 20, 28, 32, 33, 1] }
]
```

`numbers` 中**主号在前、特别号在后**，导入时网站会按玩法规则切分。

### meta.json

```json
{
  "id": "ssq",
  "name": { "zh": "双色球", "en": "Double Color Ball" },
  "rule": { "redCount": 6, "blueCount": 1, "redMax": 33, "blueMax": 16 },
  "count": 3538,
  "firstDraw": { "issue": "03001", "date": "2003-02-23" },
  "lastDraw": { "issue": "26141", "date": "2026-12-08" },
  "source": "datachart.500.com"
}
```

## 使用方式

### 1. 下载

在上面的目录里点进对应玩法的 zip 下载即可；也可以用命令行：

```bash
curl -L -o ssq.zip \
  https://github.com/zepen/ai-spinach-lab/raw/main/datasets/china/ssq.zip
unzip ssq.zip -d ssq
```

### 2. 上传到网站训练

> **专业版已内置开通全部彩票数据集**，无需下载或上传，登录后在「工作台」的数据集下拉框直接选择即可。以下步骤面向免费用户与需要自定义数据的用户。

1. 打开 [www.ai-spinachlab.com](https://www.ai-spinachlab.com) 并登录；
2. 进入「工作台」，在数据集选择框旁点击「上传数据」；
3. 填写**数据集名称**；
4. **数据结构**选择「自动识别」（推荐）或「号码 / 集合数据」；
5. 在**上传数据文件**处选择该玩法的 `data.json`（推荐，含真实期号与日期；`data.csv` 也支持）；
6. 可选把同目录的 `meta.json` 放到**meta 文件**处。上传后系统会**自动识别玩法规则**（主/附加序列个数与范围、是否 0 起始），并启用红/蓝球显示；
7. 未上传 meta 时，参考 `meta.json` 的 `rule` 手动填写：主序列个数 / 红球个数、红球最小值与最大值、蓝球个数、蓝球最小值与最大值；
8. 保存后弹窗自动关闭，数据集会出现在下拉框并自动选中，加载数据即可开始训练。

> 同名数据集保存时会提示是否覆盖，确认后用新数据替换原数据集。上传会逐行校验号码个数、范围、重复号码、序号唯一性与递增性；不合规时会取消上传，请修正后重新上传。完整上传逻辑见 [主 README 的上传数据章节](../README.md#上传数据)。

数据会持续更新，随时回来下载最新版本即可。

### 3. 极客版本地 MCP（即将开放）

极客版正在开发中，未来将提供本地 MCP 服务，使这些数据集可以直接接入 AI Agent。具体接入方式将在开放后公布，详见[主 README](../README.md)。

## 数据来源

| 地区 | 来源 |
| --- | --- |
| 中国各类玩法 | `datachart.500.com` |
| 美国强力球 | 纽约州开放数据平台（Socrata） |
| 香港六合彩 | 公开开奖文本源 |
| 欧洲百万、日本乐透7、澳洲强力球、新加坡多多、台湾威力彩 / 大乐透 | `lottolyzer.com` |
| 巴西 Mega-Sena / 俄罗斯 Gosloto 6/45 | Caixa / Stoloto 官方接口（部分网络受限） |

## 声明

- 数据版权归各开奖机构 / 数据源所有，本项目仅做聚合与格式整理。
- 开奖数据是随机事件的结果，适合做数据处理与机器学习流程练习，**不能用于稳定预测未来结果**。
- 请遵守当地法律法规，理性看待随机结果。
