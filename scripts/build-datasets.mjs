#!/usr/bin/env node
// scripts/build-datasets.mjs
//
// 抓取各彩种的历史开奖数据并打包成 zip（data.csv + data.json + meta.json）。
//
// 设计目标：
//   - 零第三方依赖，只用 Node 内置能力（fetch / zlib / fs）
//   - 与 ai-spinachlab-web 的数据源保持一致，尽量复用其抓取规则
//   - 可重复运行：每天跑一次即可拿到最新数据，解决“快照会过期”的问题
//
// 用法：
//   node scripts/build-datasets.mjs                 # 抓取全部玩法
//   node scripts/build-datasets.mjs ssq dlt hk_mark_six   # 只抓指定玩法
//   GAMES=ssq,dlt node scripts/build-datasets.mjs   # 也可用环境变量指定
//   node scripts/build-datasets.mjs --readme-only   # 不抓取，仅根据 manifest 刷新 README 表格
//
// 输出：
//   datasets/<region>/<game>.zip
//   datasets/manifest.json

import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'datasets');

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

const DATASET_LICENSE =
  '数据来自公开开奖渠道，仅供学习、研究与技术娱乐使用，不构成任何投注建议。';

// ---------------------------------------------------------------------------
// 玩法定义（与 ai-spinachlab-web 的 dataSourceConfigs 保持一致）
// ---------------------------------------------------------------------------
const GAMES = [
  // 中国
  { id: 'ssq', region: 'china', country: '中国', nameZh: '双色球', nameEn: 'Double Color Ball', redCount: 6, blueCount: 1, redMax: 33, blueMax: 16, source: 'datachart.500.com', fetch: chinaGame },
  { id: 'dlt', region: 'china', country: '中国', nameZh: '大乐透', nameEn: 'Super Lotto', redCount: 5, blueCount: 2, redMax: 35, blueMax: 12, source: 'datachart.500.com', fetch: chinaGame },
  { id: 'qlc', region: 'china', country: '中国', nameZh: '七乐彩', nameEn: 'Seven Star Color', redCount: 7, blueCount: 1, redMax: 30, blueMax: 30, source: 'datachart.500.com', fetch: chinaGame },
  { id: 'qxc', region: 'china', country: '中国', nameZh: '七星彩', nameEn: 'Seven Star', redCount: 6, blueCount: 1, redMax: 9, blueMax: 9, redMin: 0, blueMin: 0, positional: true, source: 'datachart.500.com', fetch: chinaGame },
  { id: 'pls', region: 'china', country: '中国', nameZh: '排列三', nameEn: 'Pick 3', redCount: 3, blueCount: 0, redMax: 9, blueMax: 0, redMin: 0, positional: true, source: 'datachart.500.com', fetch: chinaGame },
  { id: 'plw', region: 'china', country: '中国', nameZh: '排列五', nameEn: 'Pick 5', redCount: 5, blueCount: 0, redMax: 9, blueMax: 0, redMin: 0, positional: true, source: 'datachart.500.com', fetch: chinaGame },
  { id: 'sd', region: 'china', country: '中国', nameZh: '福彩3D', nameEn: '3D', redCount: 3, blueCount: 0, redMax: 9, blueMax: 0, redMin: 0, positional: true, source: 'datachart.500.com', fetch: chinaGame },
  { id: 'kl8', region: 'china', country: '中国', nameZh: '快乐8', nameEn: 'Happy 8', redCount: 20, blueCount: 0, redMax: 80, blueMax: 0, note: '无日期（源站仅提供近期数据）', source: 'datachart.500.com', fetch: kl8Game },

  // 美国
  { id: 'us_powerball', region: 'us', country: '美国', nameZh: '强力球', nameEn: 'Powerball', redCount: 5, blueCount: 1, redMax: 69, blueMax: 26, source: 'data.ny.gov (Socrata)', fetch: usPowerball },

  // 香港
  { id: 'hk_mark_six', region: 'hk', country: '香港', nameZh: '香港六合彩', nameEn: 'Mark Six', redCount: 6, blueCount: 1, redMax: 49, blueMax: 49, source: 'wuweicb3.com', fetch: hkMarkSix },

  // 其它地区（Lottolyzer 汇总）
  { id: 'uk_euromillions', region: 'uk', country: '英国', nameZh: '欧洲百万', nameEn: 'EuroMillions', redCount: 5, blueCount: 2, redMax: 50, blueMax: 12, source: 'lottolyzer.com', fetch: lottolyzerGame },
  { id: 'jp_loto7', region: 'jp', country: '日本', nameZh: '乐透7', nameEn: 'Loto 7', redCount: 7, blueCount: 2, redMax: 37, blueMax: 37, source: 'lottolyzer.com', fetch: lottolyzerGame },
  { id: 'au_powerball', region: 'au', country: '澳大利亚', nameZh: '强力球', nameEn: 'Powerball', redCount: 7, blueCount: 1, redMax: 35, blueMax: 20, source: 'lottolyzer.com', fetch: lottolyzerGame },
  { id: 'sg_toto', region: 'sg', country: '新加坡', nameZh: '多多', nameEn: 'TOTO', redCount: 6, blueCount: 1, redMax: 49, blueMax: 49, source: 'lottolyzer.com', fetch: lottolyzerGame },
  { id: 'tw_super_lotto', region: 'tw', country: '台湾', nameZh: '威力彩', nameEn: 'Super Lotto', redCount: 6, blueCount: 1, redMax: 38, blueMax: 8, source: 'lottolyzer.com', fetch: lottolyzerGame },
  { id: 'tw_lotto_649', region: 'tw', country: '台湾', nameZh: '大乐透', nameEn: 'Lotto 649', redCount: 6, blueCount: 1, redMax: 49, blueMax: 49, source: 'lottolyzer.com', fetch: lottolyzerGame },

  // 巴西 / 俄罗斯（部分网络环境会被地域限制，失败时自动跳过）
  { id: 'br_mega_sena', region: 'br', country: '巴西', nameZh: 'Mega-Sena', nameEn: 'Mega-Sena', redCount: 6, blueCount: 0, redMax: 60, blueMax: 0, source: 'servicebus2.caixa.gov.br', fetch: brazilMegaSena },
  { id: 'ru_gosloto_645', region: 'ru', country: '俄罗斯', nameZh: 'Gosloto 6/45', nameEn: 'Gosloto 6/45', redCount: 6, blueCount: 0, redMax: 45, blueMax: 0, source: 'data.stoloto.ru', fetch: russiaGosloto },
];

// ---------------------------------------------------------------------------
// 通用工具
// ---------------------------------------------------------------------------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchBuffer(url, { gbk = false, retries = 2, timeout = 30000, headers = {} } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: '*/*', ...headers },
        signal: AbortSignal.timeout(timeout),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        const snippet = body && !body.trimStart().startsWith('<') ? ` - ${body.slice(0, 120)}` : '';
        throw new Error(`HTTP ${res.status} ${res.statusText}${snippet}`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      return gbk ? new TextDecoder('gbk').decode(buf) : buf.toString('utf8');
    } catch (err) {
      lastErr = err;
      if (attempt < retries) await sleep(500 * (attempt + 1));
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

/** 去掉 HTML 标签、常见实体，压缩空白 */
function text(html) {
  return String(html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function toInt(v) {
  const n = parseInt(String(v).replace(/[^\d-]/g, ''), 10);
  return Number.isFinite(n) ? n : null;
}

function extractNumbers(str) {
  return text(str)
    .split(/[\s,]+/)
    .map((s) => toInt(s))
    .filter((n) => n !== null);
}

function isIsoDate(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(s ?? '').trim());
}

function findDate(cells) {
  for (let i = cells.length - 1; i >= 0; i--) {
    if (isIsoDate(cells[i])) return cells[i].trim();
  }
  return '';
}

function sortAsc(rows) {
  return rows.sort((a, b) => {
    if (a.date && b.date && a.date !== b.date) return a.date < b.date ? -1 : 1;
    const na = toInt(a.issue) ?? 0;
    const nb = toInt(b.issue) ?? 0;
    return na - nb;
  });
}

function dedupeByIssue(rows) {
  const seen = new Set();
  const out = [];
  for (const r of rows) {
    const key = String(r.issue);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(r);
  }
  return out;
}

function makeRow(game, { issue, date, reds, blues }) {
  const cleanReds = reds.map(toInt).filter((n) => n !== null);
  const cleanBlues = blues.map(toInt).filter((n) => n !== null);
  if (cleanReds.length < game.redCount) return null;
  if (game.blueCount > 0 && cleanBlues.length < game.blueCount) return null;
  const redMin = game.redMin ?? 1;
  const blueMin = game.blueMin ?? 1;
  const r = cleanReds.slice(0, game.redCount);
  const b = cleanBlues.slice(0, game.blueCount);
  if (r.some((n) => n < redMin || n > game.redMax)) return null;
  if (game.blueCount > 0 && b.some((n) => n < blueMin || n > game.blueMax)) return null;
  return {
    issue: String(issue).trim(),
    date: String(date).trim(),
    reds: r,
    blues: b,
  };
}

// ---------------------------------------------------------------------------
// 数据源：中国（500.com）
// ---------------------------------------------------------------------------
const DIN_TABLE_RE = /id="tablelist"([\s\S]*?)<\/table>/i;

function parseChinaTablelist(game, html) {
  const m = html.match(DIN_TABLE_RE);
  if (!m) return [];
  const rows = [];
  const trRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let tr;
  while ((tr = trRe.exec(m[1])) !== null) {
    const cellRe = /<td[^>]*>([\s\S]*?)<\/td>/gi;
    const cells = [];
    let c;
    while ((c = cellRe.exec(tr[1])) !== null) cells.push(text(c[1]));
    if (cells.length < 3) continue;

    const issueIdx = cells.findIndex((v) => /^\d{5,}$/.test(v));
    if (issueIdx === -1) continue;
    const issue = cells[issueIdx];
    const date = findDate(cells);
    const after = cells.slice(issueIdx + 1);

    let reds = [];
    let blues = [];
    const stringStyle = ['qlc', 'qxc', 'pls', 'plw', 'sd'].includes(game.id);
    if (stringStyle) {
      const nums = extractNumbers(after[0]);
      reds = nums.slice(0, game.redCount);
      blues = game.blueCount > 0 ? nums.slice(game.redCount, game.redCount + game.blueCount) : [];
    } else {
      const compact = after.filter((v) => /^\d{1,2}$/.test(v)).map(toInt);
      reds = compact.slice(0, game.redCount);
      blues = game.blueCount > 0 ? compact.slice(game.redCount, game.redCount + game.blueCount) : [];
    }

    const row = makeRow(game, { issue, date, reds, blues });
    if (row) rows.push(row);
  }
  return rows;
}

async function chinaGame(game) {
  const { id } = game;
  let url;
  if (['pls', 'plw', 'sd', 'qxc'].includes(id)) {
    const start = id === 'sd' ? 2004001 : 1;
    const end = id === 'sd' ? `${new Date().getFullYear()}999` : 999999;
    url = `https://datachart.500.com/${id}/history/inc/history.php?start=${start}&end=${end}`;
    if (id !== 'qxc') url += '&limit=10000';
  } else {
    url = `https://datachart.500.com/${id}/history/newinc/history.php?start=1&end=999999`;
  }
  const html = await fetchBuffer(url, { gbk: true, timeout: 60000 });
  return parseChinaTablelist(game, html);
}

async function kl8Game(game) {
  const url = 'https://datachart.500.com/kl8/?expect=100&from=&to=&sort=1';
  const html = await fetchBuffer(url, { gbk: true, timeout: 60000 });
  const m = html.match(/id="chartsTable"([\s\S]*?)<\/table>/i);
  if (!m) return [];
  const rows = [];
  const trRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let tr;
  while ((tr = trRe.exec(m[1])) !== null) {
    const tdRe = /<td([^>]*)>([\s\S]*?)<\/td>/gi;
    const cells = [];
    let c;
    while ((c = tdRe.exec(tr[1])) !== null) cells.push({ attrs: c[1], inner: c[2] });
    if (cells.length !== 81) continue;
    const issue = text(cells[0].inner);
    if (!/^\d{5,}$/.test(issue)) continue;
    const reds = [];
    for (let i = 1; i < cells.length; i++) {
      if (/chartBall01/.test(cells[i].attrs)) {
        const n = toInt(text(cells[i].inner));
        if (n !== null) reds.push(n);
      }
    }
    const row = makeRow(game, { issue, date: '', reds, blues: [] });
    if (row) rows.push(row);
  }
  return rows;
}

// ---------------------------------------------------------------------------
// 数据源：美国 Powerball（纽约州开放数据）
// ---------------------------------------------------------------------------
async function usPowerball(game) {
  const params = new URLSearchParams({
    $where: "draw_date >= '2015-10-07'",
    $order: 'draw_date ASC',
    $limit: '50000',
  });
  const urls = [
    `https://data.ny.gov/api/v3/views/d6yy-54nr/query.json?${params}`,
    `https://data.ny.gov/resource/d6yy-54nr.json?${params}`,
  ];
  let data = null;
  let lastErr;
  for (const url of urls) {
    try {
      const raw = await fetchBuffer(url, { timeout: 45000, headers: { Accept: 'application/json' } });
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) { data = parsed; break; }
      throw new Error('空响应');
    } catch (err) { lastErr = err; }
  }
  if (!data) throw lastErr ?? new Error('Powerball 数据获取失败');

  const filtered = data
    .filter((r) => r.draw_date && String(r.draw_date).slice(0, 10) >= '2015-10-07')
    .sort((a, b) => (a.draw_date < b.draw_date ? -1 : a.draw_date > b.draw_date ? 1 : 0));

  const rows = [];
  filtered.forEach((r, i) => {
    const nums = String(r.winning_numbers || '').trim().split(/\s+/).map(toInt);
    const row = makeRow(game, {
      issue: String(i + 1),
      date: String(r.draw_date).slice(0, 10),
      reds: nums.slice(0, 5),
      blues: nums.slice(5, 6),
    });
    if (row) rows.push(row);
  });
  return rows;
}

// ---------------------------------------------------------------------------
// 数据源：香港六合彩
// ---------------------------------------------------------------------------
async function hkMarkSix(game) {
  const raw = await fetchBuffer('https://wuweicb3.com/kj/CBHK1.txt', {
    timeout: 45000,
    headers: { Accept: 'text/plain, */*' },
  });
  const rows = [];
  for (const line of raw.split('\n')) {
    const entries = line.trim().split(/\s+/).filter(Boolean);
    for (const entry of entries) {
      const parts = entry.split(',');
      if (parts.length < 9) continue;
      const date = parts[0];
      if (!isIsoDate(date)) continue;
      const reds = [parts[2], parts[3], parts[4], parts[5], parts[6], parts[7]]
        .map(toInt)
        .filter((n) => n !== null)
        .sort((a, b) => a - b);
      const specialRaw = parts[8];
      const special = toInt(specialRaw.replace(/^T/i, ''));
      const issue = `${date.slice(2, 4)}${String(parts[1]).padStart(3, '0')}`;
      const row = makeRow(game, { issue, date, reds, blues: [special] });
      if (row) rows.push(row);
    }
  }
  return rows;
}

// ---------------------------------------------------------------------------
// 数据源：Lottolyzer（英国 / 日本 / 澳洲 / 新加坡 / 台湾）
// ---------------------------------------------------------------------------
const LOTTO_SLUGS = {
  uk_euromillions: 'europe/euromillions',
  jp_loto7: 'japan/lotto-7',
  au_powerball: 'australia/powerball',
  sg_toto: 'singapore/toto',
  tw_super_lotto: 'taiwan/super-lotto-638',
  tw_lotto_649: 'taiwan/lotto-649',
};

function parseLottolyzerPage(game, html) {
  const tableMatch = html.match(/id="summary-table"([\s\S]*?)<\/table>/i);
  if (!tableMatch) return [];
  const bodyMatch = tableMatch[1].match(/<tbody>([\s\S]*?)<\/tbody>/i);
  const body = bodyMatch ? bodyMatch[1] : tableMatch[1];
  const rows = [];
  const trRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let tr;
  while ((tr = trRe.exec(body)) !== null) {
    const tdRe = /<td[^>]*>([\s\S]*?)<\/td>/gi;
    const cells = [];
    let c;
    while ((c = tdRe.exec(tr[1])) !== null) cells.push(text(c[1]));
    if (cells.length < 4) continue;
    const issue = cells[0];
    const date = cells[1];
    if (!/^\d+$/.test(issue) || !isIsoDate(date)) continue;
    const reds = extractNumbers(cells[2]);
    const blues = extractNumbers(cells[3]);
    const row = makeRow(game, { issue, date, reds, blues });
    if (row) rows.push(row);
  }
  return rows;
}

async function lottolyzerGame(game) {
  const slug = LOTTO_SLUGS[game.id];
  if (!slug) throw new Error(`未配置 Lottolyzer slug: ${game.id}`);
  const perPage = 50;
  const maxPages = Number(process.env.MAX_PAGES || 24);
  const all = [];
  for (let page = 1; page <= maxPages; page++) {
    const url = `https://cn.lottolyzer.com/history/${slug}/page/${page}/per-page/${perPage}/summary-view`;
    const html = await fetchBuffer(url, { timeout: 45000, headers: { Accept: 'text/html' } });
    const pageRows = parseLottolyzerPage(game, html);
    all.push(...pageRows);
    if (pageRows.length < perPage) break;
    await sleep(350);
  }
  return all;
}

// ---------------------------------------------------------------------------
// 数据源：巴西 Mega-Sena（Caixa 官方接口）
// ---------------------------------------------------------------------------
async function brazilMegaSena(game) {
  const base = 'https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena';
  const latestRaw = await fetchBuffer(base, { timeout: 30000, headers: { Accept: 'application/json' } });
  const latest = JSON.parse(latestRaw);
  const latestNo = Number(latest.numero);
  if (!Number.isFinite(latestNo) || latestNo <= 0) throw new Error('Caixa 返回缺少 numero');

  const maxDraws = Number(process.env.BR_MAX_DRAWS || 300);
  const from = Math.max(1, latestNo - maxDraws + 1);
  const numbers = [];
  for (let n = latestNo; n >= from; n--) numbers.push(n);

  const results = new Array(numbers.length).fill(null);
  let cursor = 0;
  const worker = async () => {
    while (cursor < numbers.length) {
      const i = cursor++;
      try {
        const raw = await fetchBuffer(`${base}/${numbers[i]}`, { timeout: 20000, retries: 1, headers: { Accept: 'application/json' } });
        results[i] = JSON.parse(raw);
      } catch { /* 单期失败忽略 */ }
    }
  };
  await Promise.all(Array.from({ length: Math.min(8, numbers.length) }, worker));

  const rows = [];
  for (let i = 0; i < numbers.length; i++) {
    const r = results[i];
    if (!r || !Array.isArray(r.listaDezenas)) continue;
    const date = (() => {
      const m = String(r.dataApuracao || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
    })();
    const row = makeRow(game, {
      issue: String(r.numero ?? numbers[i]),
      date,
      reds: r.listaDezenas.slice(0, 6),
      blues: [],
    });
    if (row) rows.push(row);
  }
  return rows;
}

// ---------------------------------------------------------------------------
// 数据源：俄罗斯 Gosloto 6/45
// ---------------------------------------------------------------------------
async function russiaGosloto(game) {
  const gameId = process.env.STOLOTO_GOSLOTO_645_GAME_ID || '4272';
  const url = `https://data.stoloto.ru/draws-results/api/2.0/draws/published?gameId=${gameId}&pagesize=300&pagenum=0`;
  const raw = await fetchBuffer(url, { timeout: 30000, headers: { Accept: 'application/json' } });
  const parsed = JSON.parse(raw);
  const draws = parsed?.data?.draws;
  if (!Array.isArray(draws) || !draws.length) throw new Error('Stoloto 返回为空或结构不符（可能被地域限制）');
  const rows = [];
  for (const d of draws) {
    const nums = extractNumbers(d.winning?.numbers);
    const m = String(d.drawDate || '').match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    const date = m ? `${m[3]}-${m[2]}-${m[1]}` : '';
    const row = makeRow(game, { issue: String(d.drawNumber ?? ''), date, reds: nums.slice(0, 6), blues: [] });
    if (row) rows.push(row);
  }
  return rows;
}

// ---------------------------------------------------------------------------
// ZIP 打包（存储 + deflate，纯 Node 实现，无第三方依赖）
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function dosDateTime(date = new Date()) {
  const time = ((date.getHours() & 0x1f) << 11) | ((date.getMinutes() & 0x3f) << 5) | (Math.floor(date.getSeconds() / 2) & 0x1f);
  const day = (((date.getFullYear() - 1980) & 0x7f) << 9) | (((date.getMonth() + 1) & 0x0f) << 5) | (date.getDate() & 0x1f);
  return { time, day };
}

function createZip(files, mtime = new Date()) {
  const { time, day } = dosDateTime(mtime);
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBuf = Buffer.from(file.name, 'utf8');
    const input = Buffer.isBuffer(file.data) ? file.data : Buffer.from(file.data, 'utf8');
    const compressed = deflateRawSync(input, { level: 9 });
    const crc = crc32(input);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8 文件名
    local.writeUInt16LE(8, 8); // deflate
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(day, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(input.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);

    localParts.push(local, nameBuf, compressed);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(day, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(input.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, nameBuf);

    offset += local.length + nameBuf.length + compressed.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

// ---------------------------------------------------------------------------
// 序列化
// ---------------------------------------------------------------------------
function csvEscape(v) {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(game, rows) {
  const header = ['issue', 'date'];
  for (let i = 1; i <= game.redCount; i++) header.push(`red_${i}`);
  for (let i = 1; i <= game.blueCount; i++) header.push(`blue_${i}`);
  const lines = [header.join(',')];
  for (const r of rows) {
    const cells = [r.issue, r.date];
    for (let i = 0; i < game.redCount; i++) cells.push(r.reds[i] ?? '');
    for (let i = 0; i < game.blueCount; i++) cells.push(r.blues[i] ?? '');
    lines.push(cells.map(csvEscape).join(','));
  }
  return lines.join('\n') + '\n';
}

function toJson(rows) {
  const arr = rows.map((r) => ({
    draw: r.issue,
    date: r.date,
    numbers: [...r.reds, ...r.blues],
  }));
  return JSON.stringify(arr, null, 0) + '\n';
}

function buildMeta(game, rows, updatedAt) {
  const first = rows[0];
  const last = rows[rows.length - 1];
  return {
    id: game.id,
    region: game.region,
    country: game.country,
    name: { zh: game.nameZh, en: game.nameEn },
    rule: {
      redCount: game.redCount,
      blueCount: game.blueCount,
      redMax: game.redMax,
      blueMax: game.blueMax,
      ...(game.redMin !== undefined ? { redMin: game.redMin } : {}),
      ...(game.blueMin !== undefined ? { blueMin: game.blueMin } : {}),
      ...(game.positional ? { positional: true } : {}),
    },
    format: {
      csv: 'issue,date,red_1..red_N,blue_1..blue_M',
      json: 'array of { draw, date, numbers:[...reds, ...blues] }',
      order: 'ascending by date (oldest first)',
    },
    count: rows.length,
    firstDraw: first ? { issue: first.issue, date: first.date } : null,
    lastDraw: last ? { issue: last.issue, date: last.date } : null,
    source: game.source,
    updatedAt,
    license: DATASET_LICENSE,
  };
}

/** 用开奖日期作为 zip 内文件的修改时间：相同数据 → 相同字节，避免无意义的 git 变更 */
function deterministicMtime(dateStr) {
  const m = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0));
  return new Date(Date.UTC(2020, 0, 1, 12, 0, 0));
}

function sha256(str) {
  return createHash('sha256').update(str).digest('hex');
}

// ---------------------------------------------------------------------------
// README 数据集表格生成（让期数 / 时间范围随 manifest 自动同步）
// ---------------------------------------------------------------------------
const README_TABLE_START = '<!-- DATASETS_TABLE_START -->';
const README_TABLE_END = '<!-- DATASETS_TABLE_END -->';

function datasetRuleLabel(rule) {
  const redMin = rule.redMin ?? 1;
  const blueMin = rule.blueMin ?? 1;
  if ((rule.blueCount ?? 0) > 0) {
    return `${rule.redCount} 主 + ${rule.blueCount} 辅（${redMin}–${rule.redMax} / ${blueMin}–${rule.blueMax}）`;
  }
  return `${rule.redCount} 主（${redMin}–${rule.redMax}）`;
}

function datasetTimeLabel(entry, note) {
  const first = entry.firstDraw?.date;
  const last = entry.lastDraw?.date;
  if (first && last) return `${first} → ${last}`;
  return note || '无日期';
}

function renderDatasetsTable(games, generatedAt) {
  const lines = [
    '| 玩法 | 地区 | 规则 | 期数 | 时间范围 | 下载 |',
    '| --- | --- | --- | ---: | --- | --- |',
  ];
  for (const g of games.filter((x) => x.status === 'ok')) {
    const def = GAMES.find((x) => x.id === g.id);
    const name = g.name || {};
    const nameCell = `**${name.zh ?? g.id} / ${name.en ?? g.id}**`;
    const rule = g.rule ? datasetRuleLabel(g.rule) : '-';
    const time = datasetTimeLabel(g, def?.note);
    const zipPath = g.zip || `datasets/${g.region}/${g.id}.zip`;
    lines.push(
      `| ${nameCell} | ${g.country ?? ''} | ${rule} | ${g.count ?? '-'} | ${time} | [\`${g.id}.zip\`](${zipPath}) |`,
    );
  }
  const date = String(generatedAt || '').slice(0, 10);
  lines.push('');
  lines.push(
    `> 上表由脚本根据 \`datasets/manifest.json\` 自动生成（更新于 ${date}）；数据每日更新，随时回来下载最新版本即可。`,
  );
  return lines.join('\n');
}

async function updateReadme(games, generatedAt) {
  const readmePath = path.join(ROOT, 'README.md');
  if (!existsSync(readmePath)) return;
  const content = await readFile(readmePath, 'utf8');
  const start = content.indexOf(README_TABLE_START);
  const end = content.indexOf(README_TABLE_END);
  if (start < 0 || end < 0 || end < start) {
    console.warn('⚠️  README.md 未找到数据集表格标记，跳过自动更新');
    return;
  }
  const before = content.slice(0, start + README_TABLE_START.length);
  const after = content.slice(end);
  const next = `${before}\n${renderDatasetsTable(games, generatedAt)}\n${after}`;
  if (next !== content) {
    await writeFile(readmePath, next);
    console.log('README：已同步数据集表格');
  }
}

// ---------------------------------------------------------------------------
// 主流程
// ---------------------------------------------------------------------------
function selectedGames() {
  const cli = process.argv.slice(2).filter((a) => !a.startsWith('-'));
  const env = (process.env.GAMES || '').split(',').map((s) => s.trim()).filter(Boolean);
  const ids = cli.length ? cli : env;
  if (!ids.length) return GAMES;
  const wanted = new Set(ids);
  const picked = GAMES.filter((g) => wanted.has(g.id));
  const missing = ids.filter((id) => !GAMES.some((g) => g.id === id));
  if (missing.length) console.warn(`⚠️  未知玩法已忽略: ${missing.join(', ')}`);
  return picked;
}

async function loadExistingManifest() {
  const file = path.join(OUT_DIR, 'manifest.json');
  if (!existsSync(file)) return new Map();
  try {
    const parsed = JSON.parse(await readFile(file, 'utf8'));
    const map = new Map();
    for (const entry of parsed.games || []) map.set(entry.id, entry);
    return map;
  } catch {
    return new Map();
  }
}

async function main() {
  // 仅根据现有 manifest.json 重新生成 README 表格，不抓取数据
  if (process.argv.includes('--readme-only')) {
    const manifestFile = path.join(OUT_DIR, 'manifest.json');
    if (!existsSync(manifestFile)) {
      console.warn('⚠️  未找到 datasets/manifest.json，跳过 README 更新');
      return;
    }
    const parsed = JSON.parse(await readFile(manifestFile, 'utf8'));
    await updateReadme(parsed.games || [], parsed.generatedAt);
    return;
  }

  const now = new Date().toISOString();
  const games = selectedGames();
  const existing = await loadExistingManifest();
  const fresh = new Map();

  await mkdir(OUT_DIR, { recursive: true });

  for (const game of games) {
    const label = `${game.id} (${game.nameZh})`;
    const old = existing.get(game.id);
    try {
      process.stdout.write(`→ 抓取 ${label} ... `);
      let rows = await game.fetch(game);
      rows = sortAsc(dedupeByIssue(rows.filter((r) => r && r.issue)));
      if (!rows.length) throw new Error('未解析到有效数据');

      const csv = toCsv(game, rows);
      const json = toJson(rows);
      const dataHash = sha256(csv + '\n' + json);
      // 数据未变化时沿用旧的更新时间，保证“无新开奖”的运行不产生 git 变更
      const updatedAt = old && old.status === 'ok' && old.dataHash === dataHash && old.updatedAt
        ? old.updatedAt
        : now;

      const meta = buildMeta(game, rows, updatedAt);
      const zip = createZip(
        [
          { name: 'data.csv', data: csv },
          { name: 'data.json', data: json },
          { name: 'meta.json', data: JSON.stringify(meta, null, 2) + '\n' },
        ],
        deterministicMtime(meta.lastDraw?.date),
      );

      const rel = path.join(game.region, `${game.id}.zip`);
      const abs = path.join(OUT_DIR, rel);
      await mkdir(path.dirname(abs), { recursive: true });
      await writeFile(abs, zip);

      fresh.set(game.id, {
        id: game.id,
        region: game.region,
        country: game.country,
        name: meta.name,
        rule: meta.rule,
        count: meta.count,
        firstDraw: meta.firstDraw,
        lastDraw: meta.lastDraw,
        zip: `datasets/${rel.replace(/\\/g, '/')}`,
        bytes: zip.length,
        source: game.source,
        status: 'ok',
        dataHash,
        updatedAt,
      });
      console.log(`ok  ${meta.count} 期 · ${meta.firstDraw?.date || '?'} → ${meta.lastDraw?.date || '?'} · ${(zip.length / 1024).toFixed(1)} KB`);
    } catch (err) {
      const message = (err instanceof Error ? err.message : String(err))
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 180);
      console.log(`skip  ${message}`);
      // 抓取失败时保留上一次成功的数据，避免临时故障把已入库的数据删掉
      if (old && old.status === 'ok') {
        fresh.set(game.id, old);
      } else {
        fresh.set(game.id, {
          id: game.id,
          region: game.region,
          country: game.country,
          name: { zh: game.nameZh, en: game.nameEn },
          source: game.source,
          status: 'unavailable',
          error: message,
        });
      }
    }
    await sleep(250);
  }

  // 未参与本次运行的玩法沿用旧清单（支持只更新部分玩法）
  const gamesOut = [];
  for (const game of GAMES) {
    const entry = fresh.get(game.id) || existing.get(game.id);
    if (entry) gamesOut.push(entry);
  }

  const generatedAt = gamesOut
    .map((g) => g.updatedAt)
    .filter(Boolean)
    .sort()
    .pop() || now;

  await writeFile(
    path.join(OUT_DIR, 'manifest.json'),
    JSON.stringify({ generatedAt, license: DATASET_LICENSE, games: gamesOut }, null, 2) + '\n',
  );

  await updateReadme(gamesOut, generatedAt);

  const ok = gamesOut.filter((g) => g.status === 'ok');
  const total = ok.reduce((s, g) => s + g.count, 0);
  console.log(`\n完成：${ok.length}/${gamesOut.length} 个玩法，共 ${total} 期。`);
  console.log(`清单：datasets/manifest.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
