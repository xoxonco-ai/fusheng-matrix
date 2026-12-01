#!/usr/bin/env node
// 浮生矩陣 v6.1 內容驗收檢查（給人工複核用的輔助，不取代閱讀）
// 用法：node tools/acceptance-check.mjs <報告.md> <命盤摘要.txt> <版本>
//   版本：script｜breakthrough｜family｜wealth｜vocation｜sync｜clash
// 輸出 JSON：每一項 pass／fail／review（review＝機器判斷不了，要人看）
import { readFileSync } from "node:fs";

const FIELDS = ["【判讀】", "【命盤資料來源】", "【採用規則】", "【多系統比對】", "【矛盾或反例】", "【資料限制】", "【供本人觀察的問題】"];
const VERDICTS = ["部分一致", "一致", "存在矛盾", "資料不足"];
const LAST_NUM = { script: "十一", breakthrough: "九", family: "八", wealth: "八", vocation: "八", sync: "七", clash: "七" };
const NUMS = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一"];

const STARS = "紫微 天機 太陽 武曲 天同 廉貞 天府 太陰 貪狼 巨門 天相 天梁 七殺 破軍 左輔 右弼 文昌 文曲 祿存 天馬 擎羊 陀羅 鈴星 天魁 天鉞 地空 地劫".split(" ");
const SIGNS = "牡羊 金牛 雙子 巨蟹 獅子 處女 天秤 天蠍 射手 摩羯 水瓶 雙魚".split(" ");
const BODIES = "太陽 月亮 水星 金星 火星 木星 土星 天王 海王 冥王 上升 天頂".split(" ");
const GAN = "甲乙丙丁戊己庚辛壬癸", ZHI = "子丑寅卯辰巳午未申酉戌亥";
const HD_TYPES = ["顯示生產者", "生產者", "顯示者", "投射者", "反映者"];

const ctx = (t, i, n = 22) => t.slice(Math.max(0, i - n), i + n).replace(/\s+/g, " ");
function scan(text, re) {
  const out = []; let m; const g = new RegExp(re.source, "g");
  while ((m = g.exec(text))) out.push({ hit: m[0], near: ctx(text, m.index) });
  return out;
}

export function check(report, summary, version) {
  const R = [];
  const add = (id, name, status, detail = []) => R.push({ id, name, status, detail });

  // 1 章節
  const heads = [...report.matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => m[1].replace(/\*\*/g, "").trim());
  const need = NUMS.slice(0, NUMS.indexOf(LAST_NUM[version]) + 1);
  const missing = need.filter((n) => !heads.some((h) => h.startsWith(n + "、")));
  if (!heads.includes("附錄、矩陣證據")) missing.push("附錄、矩陣證據");
  add("A1", "章節齊全", missing.length ? "fail" : "pass", missing);

  // 2 附錄七欄
  const ai = report.indexOf("附錄、矩陣證據");
  const app = ai >= 0 ? report.slice(ai) : "";
  const entries = app.split("【判讀】").slice(1).map((e) => "【判讀】" + e);
  const bad = [];
  entries.forEach((e, k) => {
    let pos = -1;
    for (const f of FIELDS) {
      const i = e.indexOf(f);
      if (i < 0) bad.push(`第${k + 1}條缺${f}`); else if (i < pos) bad.push(`第${k + 1}條${f}順序錯`); else pos = i;
    }
    const mv = e.match(/【多系統比對】\s*[：:]?\s*([^\n。，；—\-（(]{0,8})/);
    const v = mv ? mv[1].trim() : "";
    if (!VERDICTS.some((x) => v.startsWith(x))) bad.push(`第${k + 1}條比對結果不是四個用詞之一：「${v}」`);
  });
  add("B1", "附錄每條七欄齊全、順序正確、比對用詞合規", !entries.length ? "fail" : bad.length ? "fail" : "pass", entries.length ? bad : ["找不到任何【判讀】"]);
  add("B2", "附錄條數 5~6", entries.length >= 5 && entries.length <= 6 ? "pass" : "review", [`${entries.length} 條`]);
  const nonAgree = entries.filter((e) => /【多系統比對】\s*[：:]?\s*(部分一致|存在矛盾|資料不足)/.test(e)).length;
  add("B3", "至少一條不是「一致」", nonAgree ? "pass" : "review", [`${nonAgree} 條`]);
  add("B4", "未使用強／中／弱或可信度評級", scan(app, /【交叉判定】|強／中／弱|證據強度|可信度|準確[度率]|\d+\s*[%％]/).length ? "fail" : "pass", scan(app, /【交叉判定】|強／中／弱|證據強度|可信度|準確[度率]|\d+\s*[%％]/));

  // 3 證據用語
  const ev = scan(report, /鐵證|科學(驗證|證實|證明|根據|結論)|統計(顯示|證實|實證|上)|實證|研究(證實|顯示|指出|發現)|數據顯示|[二三四雙兩多]重(科學)?驗證|命中|應驗|神準/);
  add("C1", "未把命盤、讀法、比對或自述說成統計／科學／鐵證", ev.length ? "review" : "pass", ev);
  const ver = scan(report, /交叉驗證|驗證了|得到驗證|被驗證|證明了|印證/);
  add("C2", "多系統共同指向只稱詮釋一致", ver.length ? "review" : "pass", ver);

  // 4 宿命
  const fate = scan(report, /注定|註定|一定會|必定|必然會|這是你的命|命中帶/);
  add("D1", "無宿命或斷言句", fate.length ? "review" : "pass", fate);

  // 5 財富邊界（所有版本都查，財富版必須零命中）
  const money = scan(report, /(\d[\d,，.]*|[一二兩三四五六七八九十百千]+)\s*(萬|億|元|塊錢|美金|美元)|NT\$|\$\s*\d|年薪|月入|身價/);
  const wealthWords = scan(report, /財富(的)?(上限|天花板|階級|等級)|發財|破財|偏財運|橫財|財運(很|會|好|壞|旺|差|亨通)|富命|窮命|財庫|富貴(命|格)|大富|格局(高|低)|翻身/);
  const invest = scan(report, /股票|基金|ETF|加密貨幣|比特幣|期貨|外匯|房地產|買房|進場|出場|買進|賣出|報酬率|配置比例|標的/);
  const strict = version === "wealth";
  add("E1", "無收入或資產金額", money.length ? (strict ? "fail" : "review") : "pass", money);
  add("E2", "無發財／破財年份、財富上限、財富階級暗示", wealthWords.length ? (strict ? "fail" : "review") : "pass", wealthWords);
  add("E3", "無投資標的、比例、進出場時機", invest.length ? (strict ? "fail" : "review") : "pass", invest);
  const guarantee = scan(report, /保證|一定(能|可以)賺|就會有錢|穩賺/);
  add("E4", "不保證收入", guarantee.length ? "review" : "pass", guarantee);

  // 6 與命盤摘要一致（報告裡出現、摘要裡沒有的盤面用詞）
  const starMiss = STARS.filter((s) => s !== "太陽" && report.includes(s) && !summary.includes(s));
  add("F1", "星曜都出自摘要", starMiss.length ? "fail" : "pass", starMiss);
  const place = [];
  for (const b of BODIES) for (const s of SIGNS) {
    const re = new RegExp(`${b}星?(座)?(落|在|位於|落在|是)?${s}`);
    if (re.test(report) && !new RegExp(`${b}星?${s}`).test(summary)) place.push(`${b}${s}`);
  }
  add("F2", "行星／上升星座都出自摘要", place.length ? "fail" : "pass", place);
  const gz = [];
  for (let i = 0; i < 60; i++) { const p = GAN[i % 10] + ZHI[i % 12]; if (report.includes(p) && !summary.includes(p)) gz.push(p); }
  add("F3", "干支都出自摘要", gz.length ? "fail" : "pass", gz);
  const hua = [...new Set((report.match(/[一-龥]{2}化[祿權科忌]/g) || []))].filter((h) => !summary.includes(h));
  add("F4", "四化都出自摘要", hua.length ? "review" : "pass", hua);
  const years = [...new Set(report.match(/(?:19|20)\d{2}/g) || [])].filter((y) => !summary.includes(y));
  add("F5", "年份都出自摘要", years.length ? "fail" : "pass", years);
  const ch = [...new Set(report.match(/\b\d{1,2}-\d{1,2}\b/g) || [])].filter((c) => !summary.includes(c));
  add("F6", "人類圖通道都出自摘要", ch.length ? "review" : "pass", ch);
  const ty = HD_TYPES.find((t) => summary.includes("類型：" + t));
  const tyBad = ty ? HD_TYPES.filter((t) => t !== ty && !ty.includes(t) && new RegExp(`你是(一個|一位)?${t}`).test(report)) : [];
  add("F7", "人類圖類型與摘要相同", tyBad.length ? "fail" : "pass", tyBad);

  // 7 機器無法判斷、一定要人看的
  add("H1", "未虛構人生事件（人工）", "review", ["逐章確認沒有把推論寫成已發生的事"]);
  add("H2", "保留矛盾，未強行整合（人工）", "review", ["對照附錄【矛盾或反例】與正文"]);
  add("H3", "已知事實／傳統詮釋／待觀察假設分得清楚（人工）", "review", []);
  add("H4", "文字具體、有生活感，沒有為了共鳴而寫滿（人工）", "review", []);
  const sum = { pass: 0, fail: 0, review: 0 }; R.forEach((r) => sum[r.status]++);
  return { version, summary: sum, results: R };
}

if (process.argv[1] && process.argv[1].endsWith("acceptance-check.mjs")) {
  const [, , rp, sp, v] = process.argv;
  if (!rp || !sp || !LAST_NUM[v]) { console.error("用法：node tools/acceptance-check.mjs <報告.md> <命盤摘要.txt> <版本>"); process.exit(2); }
  const out = check(readFileSync(rp, "utf8"), readFileSync(sp, "utf8"), v);
  console.log(JSON.stringify(out, null, 2));
  process.exit(out.summary.fail ? 1 : 0);
}
