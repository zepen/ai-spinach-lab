<p align="center">
  <a href="./LOTTERY_DATASETS.md">中文</a> · <a href="./LOTTERY_DATASETS.en.md">English</a>
</p>

# Lottery Historical Datasets

This page lists the 16 lottery game datasets published in the AI-Spinach Lab repository. Each game is packaged as a zip archive containing `data.csv`, `data.json`, and `meta.json`.

> This project is for technical learning, research, and entertainment only. It does not provide betting advice. Lottery draws are random events, and historical data does not guarantee future results.
>
> Pro users already have all datasets built into the site and do not need to download or upload anything. This page is mainly for Free users, offline backups, and custom data workflows.

<!-- DATASETS_TABLE_START -->
| Game | Region | Rules | Draws | Date Range | Download |
| --- | --- | --- | ---: | --- | --- |
| **Double Color Ball (SSQ)** | China | 6 main + 1 bonus (1–33 / 1–16) | 3539 | 2003-02-23 → 2026-12-10 | [`ssq.zip`](china/ssq.zip) |
| **Super Lotto (DLT)** | China | 5 main + 2 bonus (1–35 / 1–12) | 2959 | 2007-05-30 → 2026-12-09 | [`dlt.zip`](china/dlt.zip) |
| **Seven Star Color (QLC)** | China | 7 main + 1 bonus (1–30 / 1–30) | 3022 | 2007-01-03 → 2026-12-09 | [`qlc.zip`](china/qlc.zip) |
| **Seven Star (QXC)** | China | 6 main + 1 bonus (0–9 / 0–9) | 3105 | 2004-05-21 → 2026-12-08 | [`qxc.zip`](china/qxc.zip) |
| **Pick 3 (PLS)** | China | 3 main (0–9) | 7805 | 2004-11-14 → 2026-12-10 | [`pls.zip`](china/pls.zip) |
| **Pick 5 (PLW)** | China | 5 main (0–9) | 7803 | 2004-11-14 → 2026-12-10 | [`plw.zip`](china/plw.zip) |
| **3D (SD)** | China | 3 main (0–9) | 7837 | 2004-10-18 → 2026-12-10 | [`sd.zip`](china/sd.zip) |
| **Happy 8 (KL8)** | China | 20 main (1–80) | 30 | No dates (source only provides recent draws) | [`kl8.zip`](china/kl8.zip) |
| **Powerball** | United States | 5 main + 1 bonus (1–69 / 1–26) | 1444 | 2015-10-07 → 2026-12-09 | [`us_powerball.zip`](us/us_powerball.zip) |
| **Mark Six** | Hong Kong | 6 main + 1 bonus (1–49 / 1–49) | 3459 | 2002-01-03 → 2026-12-10 | [`hk_mark_six.zip`](hk/hk_mark_six.zip) |
| **EuroMillions** | United Kingdom | 5 main + 2 bonus (1–50 / 1–12) | 1200 | 2015-06-12 → 2026-12-08 | [`uk_euromillions.zip`](uk/uk_euromillions.zip) |
| **Loto 7** | Japan | 7 main + 2 bonus (1–37 / 1–37) | 706 | 2013-04-05 → 2026-12-04 | [`jp_loto7.zip`](jp/jp_loto7.zip) |
| **Powerball** | Australia | 7 main + 1 bonus (1–35 / 1–20) | 452 | 2018-04-19 → 2026-12-10 | [`au_powerball.zip`](au/au_powerball.zip) |
| **TOTO** | Singapore | 6 main + 1 bonus (1–49 / 1–49) | 1200 | 2015-03-26 → 2026-12-10 | [`sg_toto.zip`](sg/sg_toto.zip) |
| **Super Lotto** | Taiwan | 6 main + 1 bonus (1–38 / 1–8) | 1200 | 2015-05-25 → 2026-12-10 | [`tw_super_lotto.zip`](tw/tw_super_lotto.zip) |
| **Lotto 649** | Taiwan | 6 main + 1 bonus (1–49 / 1–49) | 1200 | 2016-05-10 → 2026-12-08 | [`tw_lotto_649.zip`](tw/tw_lotto_649.zip) |
<!-- DATASETS_TABLE_END -->

> This table is generated from `datasets/manifest.json` (updated 2026-12-10). Data is updated regularly; download the latest zip whenever needed.

## Download

Click a zip link in the table above and extract it, or use the command line:

```bash
curl -L -o ssq.zip \
  https://github.com/zepen/ai-spinach-lab/raw/main/datasets/china/ssq.zip
unzip ssq.zip -d ssq
```

Each zip contains:

- `data.json`: JSON array format, **recommended for upload**
- `data.csv`: CSV table format, also supported
- `meta.json`: game rule metadata, optional but recommended

## Upload to the Website

1. Sign in at [www.ai-spinachlab.com](https://www.ai-spinachlab.com) and open **Workspace**;
2. Click **Upload Data** next to the dataset selector;
3. Enter a dataset name;
4. Set **Data structure** to **Auto detect** or **Numbers / sets**;
5. Upload `data.json` (recommended) or `data.csv`;
6. Optionally upload the matching `meta.json` to apply the game rules automatically. Without it, fill in the max main sequences, red min/max, blue count, and blue min/max manually;
7. Click **Save**; the dataset appears in the dropdown and is selected automatically.

For the complete upload flow, see [Uploading Data in the main README](../README.en.md#uploading-data). For field formats, see [Dataset Details](./README.en.md).
