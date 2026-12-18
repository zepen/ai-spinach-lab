<p align="center">
  <a href="./README.md">中文</a> · <a href="./README.en.md">English</a>
</p>

# Historical Lottery Datasets

This directory stores historical lottery draw data used by [AI-Spinach Lab](https://www.ai-spinachlab.com), organized by region / game with one zip per game.

Data comes from public lottery sources and is **for learning, research, and technical entertainment only. It does not provide betting advice.**

- Master list: [`manifest.json`](./manifest.json)
- Game download table: [Lottery Historical Datasets](./LOTTERY_DATASETS.en.md)
- Back to main introduction: [README](../README.en.md)

## Directory Structure

```
datasets/
├── manifest.json              # Master list: draw counts, date ranges, download paths
├── LOTTERY_DATASETS.en.md     # Bilingual game table / downloads
├── china/
│   ├── ssq.zip                # Double Color Ball
│   ├── dlt.zip                # Super Lotto
│   ├── qlc.zip                # Seven Star Color
│   ├── qxc.zip                # Seven Star
│   ├── pls.zip                # Pick 3
│   ├── plw.zip                # Pick 5
│   ├── sd.zip                 # 3D
│   └── kl8.zip                # Happy 8
├── us/us_powerball.zip        # US Powerball
├── hk/hk_mark_six.zip         # Hong Kong Mark Six
├── uk/uk_euromillions.zip     # EuroMillions
├── jp/jp_loto7.zip            # Japan Loto 7
├── au/au_powerball.zip        # Australia Powerball
├── sg/sg_toto.zip             # Singapore TOTO
└── tw/
    ├── tw_super_lotto.zip     # Taiwan Super Lotto
    └── tw_lotto_649.zip       # Taiwan Lotto 649
```

## What Is Inside Each Zip

| File | Description |
| --- | --- |
| `data.csv` | CSV table format |
| `data.json` | JSON array format, **recommended for website upload** |
| `meta.json` | Game metadata: rules, draw count, date range, source |

All data is sorted in **ascending time order** (oldest draw first, latest draw last).

### data.csv

The header is fixed as `issue,date` + main number columns + bonus number columns. Games without bonus numbers have no `blue_*` columns.

```csv
issue,date,red_1,red_2,red_3,red_4,red_5,red_6,blue_1
26140,2026-12-06,1,6,7,10,12,18,2
26141,2026-12-08,10,15,20,28,32,33,1
```

- `issue`: issue number
- `date`: draw date (`YYYY-MM-DD`; empty when a source does not provide dates)
- `red_1..red_N`: main numbers in ascending order
- `blue_1..blue_M`: bonus / auxiliary numbers

### data.json

The top level is an array, each element is one draw, compatible with the site's import format:

```json
[
  { "draw": "26140", "date": "2026-12-06", "numbers": [1, 6, 7, 10, 12, 18, 2] },
  { "draw": "26141", "date": "2026-12-08", "numbers": [10, 15, 20, 28, 32, 33, 1] }
]
```

In `numbers`, **main numbers come first and bonus numbers come last**; the site splits them according to the game rules on import.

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

## Usage

### 1. Download

Open the [Lottery Historical Datasets](./LOTTERY_DATASETS.en.md) page and download the zip for your game, or use the command line:

```bash
curl -L -o ssq.zip \
  https://github.com/zepen/ai-spinach-lab/raw/main/datasets/china/ssq.zip
unzip ssq.zip -d ssq
```

### 2. Upload to the Website for Training

> **Pro already includes all lottery datasets** — no download or upload needed. After signing in, select a dataset directly in the Workspace dropdown. The steps below are for Free users and custom data users.

1. Open [www.ai-spinachlab.com](https://www.ai-spinachlab.com) and sign in;
2. Open **Workspace** and click **Upload Data** next to the dataset selector;
3. Enter a **dataset name**;
4. Set **Data structure** to **Auto detect** (recommended) or **Numbers / sets**;
5. Under **Upload data file**, choose the game's `data.json` (recommended, contains real issue numbers and dates; `data.csv` is also supported);
6. Optionally choose the matching `meta.json` under **meta file**. The site will automatically apply the game rules (main/auxiliary counts and ranges, zero-based rules) and enable main/bonus display;
7. Without `meta.json`, choose **Numbers / sets** and manually fill in: max main sequences / red count, red min/max, blue count, and blue min/max;
8. Save. The modal closes automatically, the dataset appears in the dropdown and is selected, and you can load data to start training.

> Saving a dataset with the same name asks whether to overwrite it. Uploads are validated row by row for number count, range, duplicates, issue uniqueness, and ascending issue order; invalid data cancels the upload. For the complete flow, see [Uploading Data](../README.en.md#uploading-data).

Data is updated regularly; download the latest version whenever needed.

### 3. Geek Local MCP (Coming Soon)

Geek is under development. It will provide a local MCP service so these datasets can be used directly by AI Agents. Integration details will be announced at launch; see the [main README](../README.en.md).

## Data Sources

| Region | Source |
| --- | --- |
| Chinese games | `datachart.500.com` |
| US Powerball | New York State Open Data (Socrata) |
| Hong Kong Mark Six | Public draw text source |
| EuroMillions, Japan Loto 7, Australia Powerball, Singapore TOTO, Taiwan Super Lotto / Lotto 649 | `lottolyzer.com` |
| Brazil Mega-Sena / Russia Gosloto 6/45 | Caixa / Stoloto official APIs (some networks restricted) |

## Disclaimer

- Data copyright belongs to the respective lottery operators / data sources; this project only aggregates and reformats it.
- Lottery draws are random events, suitable for data-processing and machine-learning workflow practice. They **cannot reliably predict future results**.
- Follow local laws and regulations and treat random outcomes rationally.
