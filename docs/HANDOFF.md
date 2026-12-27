# dk-postnord-size 接手紀錄

## 基本資訊與狀態總覽

- **顯示名稱**：DK Parcel Rate (PostNord & DAO)（中文：丹麥國內包裹重量運費）
- **分類與地區**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="DK"`（Denmark domestic parcels）
- **目前版本**：`v001 · Beta`（`version.js`: `const RELEASE = 'v001';`）
- **語系範圍**：Beta 期雙語 `['da', 'en']`（`da` 為主、`en` 為次與回退語系；`#language` 收進「？」彈窗頂端，R127）。正式版摘除 `Beta` 前須補齊全 18 語 UI。
- **發布狀態**：**已完成硬防線、評審團 2.1（94/100）與本機 `git commit`，待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。

## 品質驗證與評審團 2.1 紀錄

- **預覽與版本**：`node tools/prepare-preview.mjs` → `Preview v001`（`offline.html` 同步且含完整 `LICENSE` 與精確白名單 `#moreApps` / `#feedback`）。
- **自動化單測**：`node --test tools/verify.mjs` → **20/20 通過**（含 `LAW_META`、`Date.UTC()` 跨年度逾期檢查、整數 øre 25% moms 零尾差拆算、尺寸自動排序、PostNord `>120 cm` `+95 DKK` 邊界、DAO Home 5kg/55cm/120cm 上限、DAO Brev 2026 ≤250g 規則、18 語 `directory-names.json` 校驗與 `PRESETS` 鍵名防呆）。
- **靜態規範掃描**：`node ../webapp-kit/tools/stability-lint.mjs . --strict` → **0 error(s), 0 warn(s)**。
- **無頭煙霧測試**：`node ../webapp-kit/tools/stability-smoke.mjs .` → **8/8 關全綠**。
- **雙端實機量測**：
  - 桌機 `1280×800`：`scrollWidth = 1280`（零溢位）、`shRatio = 1.00`（一屏收盡）、`<header> = 44px`。
  - 手機 `390×844`：`scrollWidth = 390`（零溢位）、`<header> = 44px`（單行 `≤ 56px`）、輸入分頁 `shRatio = 1.11`、結果分頁 `shRatio = 1.22`。
- **獨立唯讀「評審團 2.1」最終評分**：**94 / 100（零 P0 / 零 P1）**
  - 第 1 輪（84 分）揪出並立即修復：`PRESETS.long` 與 `data-preset="long"` 鍵名錯配（P0）、英文版預設重量逗號 `1,8`（P1）、手機頂列折行與結果分頁重複摘要條（P2）。
  - 第 2 輪複驗獲 **94 / 100（零 P0 / P1）**，並順手完成剩餘 3 項 P2 微打磨（量尺動態小數精度、`#toast` 改置底免暫遮頁首、英文 `+95 DKK fee` 單位一致）。

## 公開清單 18 語系一句話自然簡介草稿（R040）

| 語系 | 一句話自然簡介（含適用地區 Denmark / 丹麥） |
| --- | --- |
| `en` | Compare Denmark domestic parcel rates, weight tiers (1–20 kg), and size limits for PostNord, DAO, and GLS. |
| `zh-TW` | 即時比對丹麥國內 PostNord、DAO 與 GLS 包裹重量級距、長寬高＋圍長限制與超長附加費。 |
| `zh-CN` | 即时比对丹麦国内 PostNord、DAO 与 GLS 包裹重量档位、长宽高＋围长限制与超长附加费。 |
| `ja` | デンマーク国内のPostNord・DAO・GLSの小包料金と重量・サイズ上限を即座に比較。 |
| `ko` | 덴마크 국내 PostNord·DAO·GLS 택배 무게 구간과 크기 제한을 즉시 비교합니다. |
| `es` | Compara tarifas nacionales en Dinamarca, tramos de peso y límites de tamaño para PostNord, DAO y GLS. |
| `pt` | Compare tarifas nacionais na Dinamarca, faixas de peso e limites de tamanho da PostNord, DAO e GLS. |
| `fr` | Comparez les tarifs colis au Danemark, les tranches de poids et limites de taille PostNord, DAO et GLS. |
| `de` | Vergleiche dänische Inlandspaket-Preise, Gewichtsstufen und Größengrenzen für PostNord, DAO und GLS. |
| `it` | Confronta tariffe nazionali in Danimarca, fasce di peso e limiti di formato per PostNord, DAO e GLS. |
| `ru` | Сравнение тарифов по Дании, весовых категорий и габаритов посылок PostNord, DAO и GLS. |
| `tr` | Danimarka içi PostNord, DAO ve GLS kargo ücretlerini, ağırlık ve boyut sınırlarını karşılaştırın. |
| `ar` | قارن أسعار الطرود المحلية في الدنمارك وفئات الوزن وحدود المقاس لدى PostNord و DAO و GLS. |
| `hi` | डेनमार्क के घरेलू PostNord, DAO और GLS पार्सल शुल्क, वज़न और आकार सीमा की तुरंत तुलना करें। |
| `bn` | ডেনমার্কের অভ্যন্তরীণ PostNord, DAO ও GLS পার্সেল রেট, ওজন এবং মাপের সীমা তুলনা করুন। |
| `id` | Bandingkan tarif paket domestik Denmark, batas berat, dan ukuran PostNord, DAO, serta GLS. |
| `vi` | So sánh giá gửi bưu kiện nội địa Đan Mạch theo cân nặng và kích thước của PostNord, DAO và GLS. |
| `th` | เปรียบเทียบค่าส่งพัสดุในประเทศเดนมาร์ก ตามช่วงน้ำหนักและขนาดของ PostNord, DAO และ GLS |

## 法規／費率盤點摘要

- `LAW_META`：`region: 'DK'`, `taxYear: '2025-2026'`, `effectiveFrom: '2025-01-01'`, `reviewDue: '2027-01-01'`。
- 涵蓋規則：PostNord Postpakke Collect / Home（0–20 kg、最小 15×10×1.5 cm、>120 cm 加收 +95 DKK 體積費、上限 150 cm / L+omkreds 300 cm）、DAO daoSHOP（≤10 kg, 80 cm, 240 cm）與 daoHOME（≤5 kg, 55 cm, 120 cm）、DAO Brev（≤250 g 且 ≤33×23×1 cm）、GLS PakkeShop / Hjemmelevering（≤20 kg, 200 cm, 300 cm）。

## 待辦與轉正式版條件

1. 由「**GH 發布員**」執行單線建倉、推送 `main`、啟用 GitHub Pages、驗證線上與投遞 `directory-queue`。
2. 未來摘除 `Beta` 轉正式版前：依最新年度檢核 `LAW_META` 費率、補齊 18 語介面文案並完成 `PERSONA-QA.md` 黑盒驗貨。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T20:13:25.618Z
- **GitHub 儲存庫**：https://github.com/peterkuo/dk-postnord-size（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/dk-postnord-size/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs dk-postnord-size --sync --queue` 投遞至 `webApps` 待合批收錄。
