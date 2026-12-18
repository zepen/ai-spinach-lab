<p align="center">
  <a href="./README.md">中文</a> · <a href="./README.en.md">English</a>
</p>

<p align="center">
  <img src="assets/logo.png" alt="AI-Spinach Lab" width="112" />
</p>

<h1 align="center">AI-Spinach Lab</h1>

<p align="center"><b>A browser-based laboratory for sequence models</b></p>

<p align="center">
  <a href="https://www.ai-spinachlab.com"><img alt="Website" src="https://img.shields.io/badge/Website-www.ai--spinachlab.com-10b981?style=flat-square&logo=googlechrome&logoColor=white" /></a>
  <img alt="Types" src="https://img.shields.io/badge/Types-Lottery%20%C2%B7%20Stocks%20%C2%B7%20Crypto%20%C2%B7%20Series-2563eb?style=flat-square" />
</p>

<p align="center">
  <a href="https://www.ai-spinachlab.com">Live Demo</a> ·
  <a href="https://www.ai-spinachlab.com/docs">Documentation</a> ·
  <a href="./datasets/LOTTERY_DATASETS.en.md">Lottery Datasets</a> ·
  <a href="./datasets/README.en.md">Data Format</a>
</p>

> This project is for technical learning, research, and entertainment only. It does not provide investment, betting, or other decision advice. Historical data and model outputs do not guarantee future results.

## What Is This

**AI-Spinach Lab** is a general-purpose sequence-model experimentation platform that runs in your browser. No installation is required and your data stays local: open the website to train **LSTM** and **Transformer** models, inspect loss curves, and run prediction and backtest evaluation.

It is not limited to lottery data. It is built for any data that evolves over time or order:

- Lottery / number sets
- Stock price and factor sequences
- Cryptocurrency price-volume sequences
- Football match sequences
- Generic univariate / multivariate time series
- Custom CSV / JSON datasets

Live product: [**www.ai-spinachlab.com**](https://www.ai-spinachlab.com)

- Pure browser-side training powered by TensorFlow.js + WebGL using your local GPU
- Built-in LSTM and Transformer models with one-click comparison
- Visual evaluation: loss curves, error metrics, probability distributions, and backtest reports
- Regression, direction prediction, multi-step forecasting, and number / price prediction
- Upload custom CSV / JSON datasets with automatic data-structure detection
- **Pro includes all built-in historical lottery datasets, more stock / crypto assets, and full history**
- **Geek (coming soon)**: a future local MCP service that connects data, training, prediction, and backtests to your AI Agent
- Chinese / English bilingual interface

## Supported Dataset Types

| Type | Description |
| --- | --- |
| Lottery / number sets | 16 built-in lottery games plus custom number sets, main/bonus sequences, position-based evaluation, and variable-length sequences |
| Football | Match result / score prediction modeled from recent team sequences |
| Stocks | A-share and US market data with OHLCV, market benchmark factors, feature importance, and rolling evaluation |
| Crypto | Binance Vision USDT spot pairs with Yahoo Finance fallback; optional funding-rate and Fear & Greed features |
| Generic time series | Univariate / multivariate numeric series with regression or direction targets, multi-step forecasting, and target channel selection |
| Custom data | CSV / JSON upload, wide / long tables / number sets, stored locally in the browser |

## Quick Start

1. Open [www.ai-spinachlab.com](https://www.ai-spinachlab.com);
2. Choose a dataset type and dataset (lottery / stocks / crypto / generic series / custom, etc.);
3. Select LSTM or Transformer and adjust window, epochs, and other parameters;
4. Train locally in your browser and watch the loss curve;
5. Predict, backtest, and inspect reports after training completes.

To learn the underlying concepts first, see the [documentation](https://www.ai-spinachlab.com/docs).

## Data and Datasets

### Built-in Lottery Datasets

The [`datasets/`](./datasets) directory provides historical draw data for 16 lottery games, with one zip per game containing `data.csv`, `data.json`, and `meta.json`.

The full game list, draw counts, date ranges, and download links have moved to:

- [Lottery Historical Datasets (English)](./datasets/LOTTERY_DATASETS.en.md)
- [彩票历史数据集（中文）](./datasets/LOTTERY_DATASETS.md)
- [Dataset Details (English)](./datasets/README.en.md) · [数据格式与字段说明](./datasets/README.md)

> Pro users already have all lottery datasets built into the site and do not need to download or upload anything. After signing in, select a dataset directly in the Workspace. Repository downloads are mainly for Free users, offline backups, and custom data workflows.

### Stock and Crypto Data

- **Stocks**: search and add A-share / US tickers in the site; quotes and features are fetched automatically, with market benchmark factors, feature selection, feature importance, and rolling evaluation.
- **Crypto**: search and add USDT spot pairs; data comes from Binance Vision first with Yahoo Finance as fallback, plus optional funding-rate and Fear & Greed features.
- On the Free plan, each type allows 1 asset and loads only the latest 100 rows. Pro allows up to 10 assets per type and full available history.

## Uploading Data

The site now classifies uploaded data by **data structure**. Entry: sign in, open **Workspace**, and click **Upload Data** next to the dataset selector.

### 1. Basic Information

- **Dataset name**: for example, `My SSQ`, `Daily Temperature`, or `Sales Forecast`
- **Data structure**:
  - **Auto detect** — infer the structure from file content, headers, and value distribution
  - **Numbers / sets** — each row is a set of numbers or a discrete sequence
  - **Univariate time series** — one numeric value per row, modeled across time rows
  - **Multivariate time series** — multiple numeric channels per row, modeled across time rows

### 2. Numbers / Sets Data

For lottery draws, number combinations, discrete sets, etc. CSV / JSON are supported, with a maximum file size of **100 MB**.

CSV example:

```csv
draw,date,v1,v2,v3,v4,v5,v6,v7
2026001,2026-01-02,3,8,14,22,25,31,7
2026002,2026-01-04,1,9,12,18,26,33,5
```

JSON example:

```json
[
  { "draw": "2026001", "date": "2026-01-02", "numbers": [3, 8, 14, 22, 25, 31, 7] },
  { "draw": "2026002", "date": "2026-01-04", "numbers": [1, 9, 12, 18, 26, 33, 5] }
]
```

Fields to fill in or apply automatically:

- **Max main sequences / Red count**: number of main numbers per row
- **Red min / Red max**: number range (set min to `0` for games starting from 0)
- **Blue count / Blue min / Blue max**: auxiliary sequence settings; use `0` count if there is no auxiliary sequence
- Optional **meta file (`meta.json`)**: automatically reads main/auxiliary counts and ranges and enables main/bonus display; without it, fill in the rules manually

Pro also supports:

- **Variable-length sequences**: allow a different number of values per row
- **Position-based hit / Position match**: position N must match position N exactly to count as a hit
- **Fun prediction**: adds a fun prediction view

Every row is validated on upload for number count, range, duplicates within a sequence, and issue uniqueness / ascending order. If any row violates the rules, the upload is cancelled with an error. Numbers are displayed sorted ascending after import, and descending time order is automatically reordered to ascending.

### 3. Univariate / Multivariate Time Series

For continuous numeric data such as temperature, sales, sensors, traffic, and prices. CSV / JSON are supported in both wide and long formats.

Univariate CSV (wide):

```csv
date,value
2026-01-02,12.5
2026-01-03,13.1
2026-01-04,14.8
```

Multivariate CSV (wide):

```csv
date,temperature,humidity,pressure
2026-01-02,12.5,68,1012
2026-01-03,13.1,65,1010
2026-01-04,14.8,61,1008
```

Long CSV (`time, variable, value`):

```csv
date,variable,value
2026-01-02,temperature,12.5
2026-01-02,humidity,68
2026-01-02,pressure,1012
```

JSON example:

```json
[
  { "date": "2026-01-02", "values": [12.5, 68, 1012] },
  { "date": "2026-01-03", "values": [13.1, 65, 1010] }
]
```

After upload, a preview lets you adjust:

- **Table format**: Auto / Wide / Long
- **Time column**: auto row index or a specific time column
- **Entity column**: if an `entity`, `symbol`, `store`, `device`, etc. column exists, select a single entity to train
- **Statistics**: rows, channels, missing values, duplicate times, sampling interval
- **Target channels**: checked channels are prediction targets; unchecked channels are input features
- Time series are sorted ascending before saving; missing values are marked in the preview and handled before training (target-missing rows skipped; missing inputs filled / masked)
- Univariate time series allow only 1 numeric value per row; choose multivariate for multiple columns
- Pro supports **variable-length channels**: rows may have different channel counts, with missing channels filled automatically before training

> Note: the per-row number count for number sets is different from the model's input window. The model input window is configured in the training parameters.

### 4. Saving and Storage

- After saving, the modal closes automatically and the dataset is selected in the dropdown
- Saving a dataset with the same name asks whether to overwrite it
- Custom uploads are stored only in the current browser (IndexedDB / localStorage), not uploaded to the server
- Switching browsers or computers, or clearing browser data, requires uploading again
- Maximum upload file size: **100 MB**

For complete field formats and examples, see [Dataset Details](./datasets/README.en.md) / [数据格式与字段说明](./datasets/README.md).

## Training and Evaluation

1. Select a dataset and load historical data
2. Choose LSTM / Transformer and training parameters
3. For continuous series, choose regression or direction prediction and the prediction horizon (single-step / multi-step)
4. Watch training logs, loss curves, and backtest reports
5. Reports include error metrics, baseline comparisons, feature analysis, rolling evaluation, and more
6. Models support quick prediction, retraining, download, cloud sync, rename, and delete

Model IDs use the format: `DATASET-MODEL-WINDOW-TIME`.

## Geek — Local MCP Service (Coming Soon)

**Geek** is currently under development. It will provide a downloadable **local MCP (Model Context Protocol) service**, allowing MCP-capable Agents such as Claude Desktop, WorkBuddy, Codex, and DeepSeek Harness to call AI-Spinach Lab's data, training, prediction, and backtest capabilities directly.

- Runs locally, with data staying on your machine
- Customize sequence length, window, epochs, model structure, and sampling strategy
- Hand repetitive analysis pipelines to your Agent

Geek will be a separate subscription. Detailed features, installation steps, and integration documentation will be announced when it launches. Star / Watch this repository for updates.

Learn more: [www.ai-spinachlab.com](https://www.ai-spinachlab.com)

## FAQ

**Is this project only for lottery data?**  
No. AI-Spinach Lab is a general browser-based sequence-model laboratory supporting lottery / number sets, stocks, crypto, football, generic univariate / multivariate time series, and custom CSV / JSON datasets.

**Do Pro users still need to download / upload data?**  
No. Pro includes all built-in historical lottery datasets, and stocks / crypto can be searched and added directly in the site with history loaded. Repository downloads are mainly for Free users, offline backups, or custom data.

**Where do I download lottery data?**  
Open [Lottery Historical Datasets](./datasets/LOTTERY_DATASETS.en.md), find the game in the table, and download its zip.

**How do I upload lottery data to the site?**  
Sign in and go to **Workspace → Upload Data**, enter a name, choose **Auto detect** or **Numbers / sets** as the data structure, upload `data.json` (recommended) or `data.csv`, optionally add `meta.json` to apply main/bonus rules automatically, then save.

**How do I choose the "Data structure" when uploading?**  
- Number draws, lottery results, discrete sets → Auto detect or **Numbers / sets**
- One numeric value per row ordered by time → **Univariate time series**
- Multiple numeric channels per row → **Multivariate time series**

**Should I upload `data.csv` or `data.json`?**  
For lottery data, `data.json` is recommended because it contains real issue numbers and dates; `data.csv` is also supported. Time series support both CSV and JSON in wide or long formats.

**Is `meta.json` required?**  
No. For numbers / sets, uploading `meta.json` automatically applies main/auxiliary counts, ranges, zero-based rules, and main/bonus display; without it, fill in the rules manually. Time series also support v2 `meta.json` (`structure`, `timeKey`, `channels`) to configure channels and targets automatically.

**Why was my upload rejected or marked invalid?**  
Numbers / sets are validated row by row for number count, range, duplicate numbers, issue uniqueness, and ascending issue order; fix the invalid rows and upload again. For time series, check that numeric columns are parseable and the time column is correct; missing values and duplicate times are shown in the preview.

**How do target channels work for time series?**  
Checked channels are the targets the model predicts; unchecked channels are input features used for training. You can predict one target with the remaining multivariate channels as features, or select multiple targets.

**What is single-step vs. multi-step prediction?**  
Single-step predicts only the next time point. Multi-step (`prediction horizon > 1`) directly predicts several future steps and reports metrics for each step.

**Why choose table format / time column for time series?**  
The parser detects wide tables (one time point per row) and long tables (`time, variable, value`) automatically, and you can also switch table format, time column, and entity column manually. If time is not ascending, data is reordered before saving.

**Where is custom data stored?**  
Locally in the current browser only, not on the server. Switching computers / browsers or clearing browser data requires uploading again; the maximum file size is 100 MB.

**What are the Free plan limits?**  
Some features require check-in unlocks or Pro. On Free, each of stocks and crypto allows 1 asset and only the latest 100 rows; Pro allows up to 10 assets per type and full history. Pro also supports variable-length sequences, position matching, fun prediction, and more.

**Does the data get updated?**  
Lottery repository datasets are updated regularly; download the latest zip when needed. Pro built-in datasets and stock / crypto data use the latest data on the site.

**What is Geek / MCP?**  
Geek is an upcoming separate subscription that will provide a local MCP service for local AI Agents to call data, training, prediction, and backtest capabilities. It is not available yet; installation and integration details will be announced at launch.

## Disclaimer

- This project is for **technical learning, research, and entertainment only** and does not provide investment, betting, or other decision advice.
- Treat random outcomes and model predictions rationally and follow local laws and regulations.
- Lottery draw data is owned by the respective lottery operators / data sources; this repository only aggregates and reformats it.

<p align="center"><sub>Built with care · <a href="https://www.ai-spinachlab.com">www.ai-spinachlab.com</a></sub></p>
