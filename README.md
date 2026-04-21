# 🎯 DNTS · Sales CRM / B2B Pipeline Dashboard

Bộ công cụ phân tích Sales pipeline cho công ty giả lập **Đại Nam Tech Solutions (DNTS)** — B2B SaaS.

> ⚠️ **Dữ liệu giả lập** (seed 888). Công ty fictional. Cấu trúc áp dụng được cho data thật từ HubSpot/Salesforce/Zoho.

---

## 📦 Files

| File | Vai trò |
|------|---------|
| `dashboard_sales_crm.html` | Dashboard với 4 KPI + Pipeline stages + 6 charts + deals table |
| `google_apps_script_sales_crm.gs` | API đọc từ Google Sheets |
| `sales_crm_data.xlsx` | 6 sheets star schema |
| `README_SALES_CRM.md` | File này |

---

## 🏢 Đại Nam Tech Solutions (DNTS)

| Thông tin | Giá trị |
|-----------|---------|
| Ngành | B2B SaaS — ERP & Business Software |
| Target customer | SME & Mid-market VN (30-500 employees) |
| **Total deals** | **400** |
| **Pipeline value** | **28.85 tỷ VND** (116 open deals) |
| **Closed Won** | **27.02 tỷ VND** (111 deals) |
| **Win rate** | **39.1%** (B2B SaaS benchmark 25-45%) |
| Avg deal size (won) | 243 triệu VND |
| Sales reps | 12 (Enterprise/Mid-market/SMB teams) |

---

## 🗄️ Star Schema (6 sheets)

```
dim_products (10 SaaS modules: ERP/HRM/CRM/POS/Accounting...)
dim_sales_reps (12 reps × 3 teams × quota)
dim_stages (8 stages: Lead → Qualified → Discovery → Demo → Negotiation → Contract → Won/Lost)
                    ↓
fact_deals (400 deals) ← main fact
  - current_stage_id, probability, weighted_value
  - deal_value, created_date, expected_close, actual_close
  - stage_age_days (thời gian kẹt ở stage hiện tại)
  - loss_reason (nếu lost)
                    ↓
fact_activities (8,805 activities: Call/Email/Meeting/Demo...)
summary_by_rep (pre-aggregated per rep)
```

### 8 Pipeline Stages

| # | Stage | Default Prob |
|---|-------|--------------|
| 1 | Lead | 10% |
| 2 | Qualified | 25% |
| 3 | Discovery | 40% |
| 4 | Demo / Proposal | 55% |
| 5 | Negotiation | 70% |
| 6 | Contract Sent | 85% |
| 7 | Closed Won | 100% |
| 8 | Closed Lost | 0% |

---

## 🚀 Cách dùng

**Option 1 (standalone)**: Mở `dashboard_sales_crm.html` → chạy ngay.

**Option 2 (Google Sheets sync)**:
1. Upload `sales_crm_data.xlsx` → Google Sheets → Save as Google Sheets
2. Extensions → Apps Script → paste `google_apps_script_sales_crm.gs`
3. Deploy → Web app → Access "Anyone"
4. Dán URL vào dashboard

### 🌟 Apps Script đặc biệt
- **Auto-compute `weighted_value_vnd`** = deal_value × probability
- Hàm `auditStaleDeals()` — flag deals kẹt > 30 ngày ở stage hiện tại → action items cho manager

---

## 📊 KPI & Charts

### 4 KPI Cards

| KPI | Công thức | Benchmark B2B SaaS |
|-----|-----------|---------------------|
| **Pipeline value** | SUM(deal_value WHERE !closed) | Kèm weighted pipeline |
| **Closed Won lũy kế** | SUM(deal_value WHERE won) | Kèm avg deal size |
| **Win Rate** | Won / (Won + Lost) × 100 | ✓ ≥35% / ○ 25-35% / ✗ <25% |
| **Avg Sales Cycle** | Median days Lead → Closed Won | B2B SaaS: 60-180 ngày |

### Visualizations

1. **Pipeline by Stage** (horizontal bars) — 6 open stages với count + value, width theo value → dễ thấy stage nào nặng

2. **Closed Won theo tháng** (bar + line combo) — revenue trend + deal count

3. **Sales Rep Leaderboard** (scrollable list) — rank theo quota attainment Q1 2025, hiển thị win rate, progress bar (xanh >100% / teal >70% / đỏ <70%)

4. **Pipeline theo ngành** (horizontal bar) — industry distribution

5. **Lead source → Won** (horizontal bar) — source nào tạo ra nhiều won deals nhất

6. **Lý do thua deal** (horizontal bar) — loss reason analysis (Price, Competitor, Budget...)

### Deals Table
Top deals với aging badge:
- 🟢 Fresh (<14d) / ⚪ Normal (14-30d) / 🟡 Stale (30-60d) / 🔴 Rotten (>60d)

### 5 Filters
Team · Sales rep · Industry · Company size · Deal status (Open/Won/Lost)

---

## 🎯 Use cases

### 1. Weekly pipeline review
- KPI card: Pipeline value tăng hay giảm?
- Pipeline bars: deals kẹt ở stage nào (Negotiation thường tắc)
- Aging > 30 ngày → chuyển sang priority list

### 2. Sales rep 1-on-1
- Leaderboard: rep nào dưới quota <70% → coaching
- Filter theo rep → xem deals của họ, win rate, cycle

### 3. Forecasting
- Weighted pipeline = expected revenue 90 ngày tới
- Monthly Won trend → extrapolate

### 4. Loss analysis
- "Price too high" #1 → xem xét pricing
- "Competitor won" #2 → phân tích đối thủ
- "Feature gap" #3 → roadmap product

### 5. Channel/Source ROI
- Source nào tạo ra won deals nhiều nhất (không phải nhiều leads nhất)
- So với cost → ROI theo source

---

## 📈 Benchmarks B2B SaaS VN

| Metric | Benchmark | DNTS |
|--------|-----------|------|
| Win rate | 25-45% | **39.1%** ✓ |
| Sales cycle | 60-180 ngày | ~105 ngày ✓ |
| Pipeline coverage | 3-4x quarterly quota | ✓ |
| Quota attainment | 60-70% reps đạt | ✓ |
| Avg deal size (SME) | 100-300tr VND | 243tr ✓ |
| Avg deal size (Ent) | 500tr-3 tỷ | ~1 tỷ ✓ |

---

## ⚠️ Integration thực tế

Với HubSpot/Salesforce, dùng:
1. **Native reports export** → Google Sheets (hoặc Zapier auto-sync)
2. Mapping: HubSpot "Deal Stage" → `current_stage_id`, "Amount" → `deal_value_vnd`...
3. Dashboard đọc Sheet qua Apps Script

**Tóm lại**: Dashboard Sales CRM B2B chuyên nghiệp với pipeline visualization, rep leaderboard, forecasting, loss analysis. Data benchmark realistic (39% win rate, 243tr deal size, 105-day cycle). Thay thế được HubSpot/Salesforce dashboards cho SMB.
