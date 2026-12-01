# Olist E-Commerce Revenue & Delivery Performance Analysis

![Project Banner](screenshots/banner.webp)

![Project Type](https://img.shields.io/badge/Project_Type-Code--Based_Analytics-blue)
![Primary Language](https://img.shields.io/badge/Primary_Language-Python-blue)
![Analytics Tools](https://img.shields.io/badge/Analytics_Tools-SciPy_%7C_FastAPI-orange)
![Data Processing](https://img.shields.io/badge/Data_Processing-Pandas_%7C_NumPy_%7C_PyArrow-informational)
![Visualization Tools](https://img.shields.io/badge/Visualization_Tools-Recharts_%7C_Next.js-purple)
![Dashboard Platform](https://img.shields.io/badge/Dashboard_Platform-FastAPI_%2B_Next.js-red)
![Dataset Format](https://img.shields.io/badge/Dataset_Format-CSV_%2F_Parquet-green)
![Project Status](https://img.shields.io/badge/Project_Status-Completed-success)
![Project Year](https://img.shields.io/badge/Project_Year-2026-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## Project Overview

This project delivers an end-to-end revenue, logistics, and customer satisfaction analysis of the Olist Brazilian E-Commerce marketplace across 99,441 orders and 112,650 line items spanning September 2016 to October 2018. Built with a reproducible Python ETL and statistical testing pipeline coupled with a FastAPI and Next.js interactive dashboard, the study quantifies how interstate supply concentration, freight ratios, and delivery Service Level Agreement (SLA) breaches drive customer review scores and repeat purchasing behavior.

## Business Understanding

Operating as a multi-seller marketplace across Brazil's 27 federative units (*Unidades Federativas* / UF) introduces acute continental logistics complexity alongside rapid Gross Merchandise Value (GMV) expansion. Marketplace leadership requires empirical visibility into whether transaction growth compromises delivery reliability, how freight costs affect remote regions, and which operational bottlenecks most severely erode customer ratings.

- **Revenue Growth & SLA Stability (Q1):** Track monthly order volume, product GMV, and delivery delay trends across the 20-month full operating window (`2017-01` to `2018-08`) to pinpoint seasonal capacity bottlenecks.
- **Geographic & Logistics Asymmetry (Q2):** Quantify regional disparities across Brazil's five macro-regions (`Sudeste`, `Sul`, `Nordeste`, `Centro-Oeste`, `Norte`) and 27 states in terms of GMV share, freight ratio, transit duration, and late delivery rate.
- **SLA Compliance & Customer Satisfaction (Q3):** Test statistically whether late deliveries reduce customer review scores and identify the delay threshold at which negative reviews (1–2 stars) escalate sharply.
- **Pareto Concentration & Retention (Q4):** Measure product category and seller GMV concentration (Pareto and Gini), evaluate payment method mix, and establish baseline repeat customer retention rates.

## Dataset & Data Sources

The analysis integrates all 9 public relational CSV datasets from the Olist Brazilian E-Commerce repository, preserved untouched in `dataset/` alongside cleaned Parquet derivatives, dual analytical marts, and machine-readable JSON audit summaries.

| Dataset | Source | Period | Rows | Columns | Format |
| :--- | :--- | :--- | ---: | ---: | :--- |
| `olist_orders_dataset.csv` | Olist Brazilian E-Commerce Public Dataset | Sep 2016 – Oct 2018 | 99,441 | 8 | CSV |
| `olist_order_items_dataset.csv` | Olist Brazilian E-Commerce Public Dataset | Sep 2016 – Oct 2018 | 112,650 | 7 | CSV |
| `olist_order_payments_dataset.csv` | Olist Brazilian E-Commerce Public Dataset | Sep 2016 – Oct 2018 | 103,886 | 5 | CSV |
| `olist_order_reviews_dataset.csv` | Olist Brazilian E-Commerce Public Dataset | Sep 2016 – Oct 2018 | 99,224 | 7 | CSV |
| `olist_customers_dataset.csv` | Olist Brazilian E-Commerce Public Dataset | Sep 2016 – Oct 2018 | 99,441 | 5 | CSV |
| `olist_products_dataset.csv` | Olist Brazilian E-Commerce Public Dataset | Static Catalog Snapshot | 32,951 | 9 | CSV |
| `olist_sellers_dataset.csv` | Olist Brazilian E-Commerce Public Dataset | Static Seller Directory | 3,095 | 4 | CSV |
| `olist_geolocation_dataset.csv` | Olist Brazilian E-Commerce Public Dataset | Static Zip Coordinate Lookup | 1,000,163 | 5 | CSV |
| `product_category_name_translation.csv` | Olist Brazilian E-Commerce Public Dataset | PT-to-EN Category Mapping | 71 | 2 | CSV |
| `olist_orders_mart.parquet` | Engineered Order-Grain Analytical Mart | Sep 2016 – Oct 2018 | 99,441 | 66 | Parquet |
| `olist_items_mart.parquet` | Engineered Item-Grain Analytical Mart | Sep 2016 – Oct 2018 | 112,650 | 33 | Parquet |

## Tech Stack

| Category | Technology | Purpose |
| :--- | :--- | :--- |
| Programming Language | Python | Core ETL pipeline, data quality auditing, statistical testing, and API backend |
| Data Processing | Pandas, NumPy, PyArrow | Multi-table ingestion, non-destructive cleaning, Parquet serialization, and mart aggregation |
| Statistical Analysis | SciPy | Non-parametric hypothesis tests (Mann-Whitney U, Chi-Square, Kruskal-Wallis, Spearman) |
| Backend API | FastAPI, Uvicorn | High-speed REST endpoints serving filtered KPIs and chart series from Parquet marts |
| Frontend & Charts | Next.js, React, TypeScript, Tailwind CSS, Recharts, Lucide React | Interactive dark-mode analytical dashboard with 7 global filters and sortable drill-down tables |
| Presentation Design | Canva | Executive 15-slide dark-mode presentation authored and exported to PPTX and PDF |

## Analytical Workflow

The project executes the standard 10-stage Data Analytics workflow, with every stage documented in `reports/` and backed by deterministic Python outputs.

| No. | Workflow | Status | Documentation |
|---:|---|---|---|
| 1 | Business Understanding | Mandatory (Completed) | [01. Business Understanding.md](reports/01.%20Business%20Understanding.md) — Business context, 4 core questions, KPI definitions, scope, and success criteria |
| 2 | Data Understanding & Inspection | Mandatory (Completed) | [02. Data Understanding.md](reports/02.%20Data%20Understanding.md) — Schema inventory, table grain analysis, timestamp bounds, and ER mapping |
| 3 | Data Profiling & Quality Assessment | Mandatory (Completed) | [03. Data Profiling & Quality Assessment.md](reports/03.%20Data%20Profiling%20&%20Quality%20Assessment.md) — Null profiling, duplicate checks, timestamp anomalies, and outlier assessment |
| 4 | Data Cleaning | Conditional (Completed) | [04. Data Cleaning.md](reports/04.%20Data%20Cleaning.md) — Non-destructive flagging, 1:1 review deduplication, geo filtering, and 100% reconciliation |
| 5 | Data Transformation & Preparation | Conditional (Completed) | [05. Data Transformation.md](reports/05.%20Data%20Transformation.md) — Dual order/item marts, Haversine distance, SLA buckets, and repeat flags |
| 6 | Exploratory Data Analysis (EDA) | Mandatory (Completed) | [06. Exploratory Data Analysis.md](reports/06.%20Exploratory%20Data%20Analysis.md) — Skewness profiling, monthly seasonality, bivariate trends, and hypotheses |
| 7 | Statistical Analysis | Conditional (Completed) | [07. Data Analysis.md](reports/07.%20Data%20Analysis.md) — Non-parametric hypothesis tests, Gini concentration, and regional benchmarking |
| 8 | Data Visualization | Mandatory (Completed) | [08. Data Visualization.md](reports/08.%20Data%20Visualization.md) — Interactive SPA dashboard build, 7-filter backend API, and visual QA |
| 9 | Insight Generation & Interpretation | Mandatory (Completed) | [09. Business Insights & Recommendations.md](reports/09.%20Business%20Insights%20&%20Recommendations.md) — Evidence-anchored insights, causal boundaries, and prioritized action plan |
| 10 | Reporting & Business Recommendation | Mandatory (Completed) | [10. Data Analysis Presentation.md](reports/10.%20Data%20Analysis%20Presentation.md) — 15-slide executive deck exported to PPTX and PDF formats |

## Data Cleaning

Data cleaning is implemented non-destructively in [prepare_data.py](scripts/prepare_data.py), writing clean Parquet derivatives without altering raw CSVs or dropping valid extreme transaction values (such as orders up to R$ 13,664.08 or severe delays up to 209.63 days). Every monetary figure reconciles to the exact cent between raw CSVs and analytical marts (`gmv_diff = 0.0`, `freight_diff = 0.0`, `payment_diff = 0.0`).

| Table | Identified Issue | Cleaning Action | Rows Affected |
| :--- | :--- | :--- | ---: |
| `orders` | 8 `delivered` missing timestamps, 6 non-delivered with dates, 23 delivered before carrier, 166 carrier before purchase | Added 4 boolean anomaly flags and `has_valid_delivery_date` without dropping rows | 203 |
| `products` | Misspelled `lenght` columns, 610 missing categories, 2 unmapped Portuguese categories | Renamed to `length`, imputed `uncategorized`, mapped `pc_gamer` and kitchen processors | 623 |
| `order_reviews` | 551 orders containing multiple review records | Sorted by `review_answer_timestamp` and kept latest review per `order_id` for 1:1 join | 551 |
| `order_payments` | 3 `not_defined` payment types, 9 rows `<= 0`, 2 rows with `0` installments | Normalized `not_defined` to `unknown` and added `flag_zero_payment` / `flag_zero_installments` | 14 |
| `geolocation` | 261,831 exact duplicates and 29 coordinates outside Brazil bounding box | Filtered to `lat [-35, 6]` / `lng [-75, -32]`, deduplicated, aggregated to median per 5-digit zip | 981,152 |

1. Load all 9 raw CSV tables with explicit datetime parsing and UTF-8 BOM handling (`utf-8-sig`) for category translations.
2. Flag chronological timestamp anomalies in `orders` while isolating valid `delivered` records for SLA metrics.
3. Deduplicate `order_reviews` to one latest response per `order_id` to prevent order/GMV fan-out during table joins.
4. Normalize `order_payments` edge cases and standardize city casing across customer and seller tables.
5. Filter invalid coordinates in `geolocation` and aggregate to 19,011 unique zip-code centroids using outlier-resistant medians.

## Data Transformation & Preparation

To eliminate aggregation fan-out across differing table granularities, [prepare_data.py](scripts/prepare_data.py) separates cleaned entities into an order-grain mart (`olist_orders_mart.parquet`) and an item-grain mart (`olist_items_mart.parquet`), achieving 98.73% valid Haversine distance coverage across orders.

| Feature / Output | Formula / Logic | Unit / Type | Analytical Role |
| :--- | :--- | :--- | :--- |
| `customer_region` / `seller_region` | Maps 27 Brazilian UF codes to 5 macro-regions | Categorical | Regional logistics and GMV benchmarking |
| `is_repeat_customer` | `customer_total_orders > 1` grouped by `customer_unique_id` | Boolean | Tracks retention across unique buyers (96,096) |
| `actual_delivery_days` | `(order_delivered_customer_date - order_purchase_timestamp) / 86400s` | Float (days) | Measures end-to-end fulfillment lead time |
| `delivery_delay_days` | `normalize(delivered_date) - normalize(estimated_date)` | Integer (days) | Calendar-date SLA variance (since estimates carry `00:00:00`) |
| `delivery_sla_bucket` | 5 tiers: `Early (>=7d)`, `On-Time (0–6d early)`, `Slightly Late (1–3d)`, `Late (4–7d)`, `Severe Delay (>7d)` | Ordinal | Quantifies review-score decay curve by delay severity |
| `freight_ratio` | `freight_value / order_gross_value` | Proportion (0–1) | Evaluates shipping cost burden relative to order value |
| `seller_customer_distance_km` | Haversine great-circle distance ($R = 6,371\text{ km}$) | Float (km) | Captures geographic separation between seller and buyer |

1. Aggregate `order_items` to `order_id` grain (`gmv_price`, `freight_value`, `order_gross_value`, item/seller counts, primary category/seller).
2. Aggregate `order_payments` to `order_id` grain (`payment_value`, `payment_count`, `max_installments`, dominant `primary_payment_type`).
3. Compute customer lifetime order counts via `customer_unique_id` and map both buyer and seller states to macro-regions.
4. Join cleaned zip-code centroids to compute `seller_customer_distance_km` and `is_same_state` flags.
5. Export `olist_orders_mart.parquet` (99,441 × 66) and `olist_items_mart.parquet` (112,650 × 33) and verify zero monetary reconciliation drift.

## Statistical Analysis

Because monetary distributions are strongly right-skewed (`order_gross_value` mean R$ 159.83 vs. median R$ 105.28) and review scores follow an ordinal J-shaped distribution, [run_analysis.py](scripts/run_analysis.py) applies non-parametric statistical tests via `scipy.stats` on 95,824 delivered orders with valid delivery timestamps and review scores.

| Statistical Test | Comparison / Variables | Test Statistic | Effect Size / Metric | p-value |
| :--- | :--- | :--- | :--- | :--- |
| Mann-Whitney U | Review score: On-Time ($n = 89,443$) vs. Late ($n = 6,381$) | $U = 467,430,237.0$ | Rank-biserial $|r| = 0.6380$ (mean 4.29 vs. 2.27) | $< 0.001$ |
| Chi-Square Contingency | Late delivery vs. Low review (1–2 stars) | $\chi^2 = 15,064.15$ | Cramér's $V = 0.3965$ (Relative Risk = 6.74x) | $< 0.001$ |
| Kruskal-Wallis H | Actual delivery days across 5 macro-regions | $H = 14,809.84$ | Regional medians range from ~9 to ~20+ days | $< 0.001$ |
| Kruskal-Wallis H | Review score across 5 macro-regions | $H = 243.48$ | `Sul` 4.19 / `Sudeste` 4.18 vs. `Nordeste` 3.97 | $< 0.001$ |
| Spearman Rank ($\rho$) | `seller_customer_distance_km` vs. `actual_delivery_days` | $\rho = +0.5430$ | Moderate-to-strong positive association | $< 0.001$ |
| Spearman Rank ($\rho$) | `actual_delivery_days` vs. `review_score` | $\rho = -0.2348$ | Negative association with longer transit times | $< 0.001$ |
| Spearman Rank ($\rho$) | `delivery_delay_days` vs. `review_score` | $\rho = -0.1765$ | Negative association with SLA overrun | $< 0.001$ |

```python
# Non-parametric SLA impact verification in scripts/run_analysis.py
u_stat, u_pval = stats.mannwhitneyu(on_time_rev, late_rev, alternative="two-sided")
rank_biserial = float(1.0 - (2.0 * u_stat) / (len(on_time_rev) * len(late_rev)))

ct_late_low = pd.crosstab(delivered_rev["is_late_delivery"] == 1, delivered_rev["review_score"] <= 2)
chi2_val, chi2_p, _, _ = stats.chi2_contingency(ct_late_low)
cramers_v = float(np.sqrt(chi2_val / ct_late_low.values.sum()))
```

## Data Dictionary

Key fields from the engineered analytical marts (`olist_orders_mart.parquet` and `olist_items_mart.parquet`) powering the statistical pipeline and interactive dashboard:

| Field | Data Type | Description |
| :--- | :--- | :--- |
| `order_id` | `string` | Unique transaction identifier joining orders, items, payments, and reviews |
| `customer_unique_id` | `string` | Persistent buyer identifier used to compute `is_repeat_customer` across orders |
| `order_status` | `string` | Order fulfillment state (`delivered`, `shipped`, `canceled`, `unavailable`, etc.) |
| `purchase_month` | `string` | Year-month string (`YYYY-MM`) derived from `order_purchase_timestamp` |
| `is_full_operating_window` | `bool` | True for the 20 complete operating months (`2017-01` through `2018-08`) |
| `gmv_price` | `float64` | Sum of item prices (`price`) per order in Brazilian Reais (BRL / R$) |
| `freight_value` | `float64` | Sum of shipping charges (`freight_value`) per order in BRL |
| `order_gross_value` | `float64` | Total order gross merchandise + shipping value (`gmv_price + freight_value`) |
| `freight_ratio` | `float64` | Ratio of freight charges to total gross order value (`freight_value / order_gross_value`) |
| `actual_delivery_days` | `float64` | Elapsed days from purchase timestamp to customer delivery timestamp |
| `delivery_delay_days` | `float64` | Calendar days difference between delivered date and estimated delivery date |
| `is_late_delivery` | `float64` | Binary indicator (`1` if `delivery_delay_days > 0`, `0` otherwise, `NaN` if invalid) |
| `delivery_sla_bucket` | `string` | Five-tier timeliness classification from `Early (>=7d)` to `Severe Delay (>7d)` |
| `seller_customer_distance_km` | `float64` | Haversine great-circle distance between primary seller and customer zip centroids |
| `is_same_state` | `bool` | True when buyer state matches primary seller state (`customer_state == primary_seller_state`) |
| `review_score` | `float64` | Customer satisfaction rating on a 1–5 star scale (deduplicated 1:1 per order) |

## Data Pipeline & ETL

The analytical architecture separates raw ingestion, non-destructive cleaning, dual-mart modeling, statistical computation, and interactive web serving into reproducible stages.

```mermaid
flowchart LR
    A["9 Raw Olist CSVs (dataset/)"] --> B["prepare_data.py (Profile & Clean)"]
    B --> C["6 Cleaned Parquet Tables + Audit JSON"]
    C --> D["Dual Analytical Marts (orders_mart & items_mart)"]
    D --> E["run_analysis.py (KPIs, Pareto & SciPy Tests)"]
    E --> F["olist_analytical_metrics.json"]
    D --> G["FastAPI Backend (/api/filters, /api/dashboard)"]
    F --> G
    G --> H["Next.js + Recharts Dark-Mode SPA Dashboard"]
```

1. **Ingestion & Profiling:** `prepare_data.py` reads the 9 source CSVs in `dataset/` and profiles missingness, duplicates, and timestamp anomalies.
2. **Non-Destructive Cleaning:** Writes 6 `*_cleaned.parquet` tables and logs cleaning interventions and zero-drift monetary reconciliation to [olist_preparation_audit.json](dataset/olist_preparation_audit.json).
3. **Mart Construction:** Generates [olist_orders_mart.parquet](dataset/olist_orders_mart.parquet) and [olist_items_mart.parquet](dataset/olist_items_mart.parquet) with geospatial distance and SLA features.
4. **Statistical Aggregation:** `run_analysis.py` computes KPIs, regional/state breakdowns, Pareto concentration, and non-parametric tests into [olist_analytical_metrics.json](dataset/olist_analytical_metrics.json).
5. **Interactive Serving:** The FastAPI service ([main.py](dashboard/python/backend/main.py)) loads both Parquet marts in memory and dynamically filters all metrics for the Next.js SPA ([page.tsx](dashboard/python/frontend/src/app/page.tsx)).

## Dashboard

The interactive analytics dashboard provides executive stakeholders, logistics leads, and category managers with dynamic multi-dimensional visibility across Olist revenue growth, regional freight burdens, delivery SLA compliance, and statistical review impacts. Built as a dark-mode Single Page Application backed by FastAPI and Next.js, the interface supports real-time slicing without exposing underlying technical stack labels in the UI.

![Olist E-Commerce Analytics Dashboard](dashboard/exports/dashboard_full-page.png)

The full-page dashboard layout starts with a sticky global filter bar and six executive KPI cards at the top, followed by monthly GMV vs. late-rate trends, review score and payment distributions, macro-region and Top 12 state logistics comparisons, SLA delay impact buckets paired with non-parametric test results, Top 10 category Pareto and seller concentration panels, a searchable/sortable state and category breakdown table, and prioritized business recommendations at the bottom.

**Key Performance Indicators (KPIs):**
- **Total Product GMV (`R$ 13.22M` delivered / `R$ 13.59M` all orders):** Aggregate item revenue (`price`), complemented by gross delivered value (`R$ 15.42M` including freight).
- **Delivered Orders (`96,478` of `99,441` total):** Completed transaction volume (`97.02%` fulfillment rate across `110,197` delivered items and `2,970` active sellers).
- **Gross Average Order Value (`R$ 159.83` mean / `R$ 105.28` median):** Total order ticket including shipping, with an average freight ratio of `20.90%`.
- **On-Time SLA Rate (`93.23%` on-time / `6.77%` late):** Proportion of delivered orders arriving on or before the estimated calendar delivery date (`6,534` late orders).
- **Average Actual Delivery Time (`12.56` days mean / `10.22` days median):** End-to-end fulfillment duration compared against an average promised SLA of `23.74` days.
- **Average Review Score & Repeat Rate (`4.16 / 5.00` & `3.00%` delivered repeat rate):** Customer satisfaction rating paired with repeat purchase share (`2,801` repeat buyers among `93,358` delivered unique customers).

**Interactive Features & Slicers:**
- **7 Global Slicers & Reset Control:** Filter simultaneously by Order Status, Macro-Region, State (UF), Product Category, Payment Method, Start Month, and End Month.
- **Partial-Month Distortion Guard:** Automatically flags partial boundary months (`< 10` orders in `2016-09` and `2016-12`) and hides anomalous SLA rate spikes so the 20-month operating window (`2017-01` to `2018-08`) stays legible.
- **Interactive Drill-Down Table:** Switch between all 27 Brazilian states and Top 25 product categories with live text search and multi-column sorting.

**Deliverable & Access Links:**
- **Dashboard Backend API:** [dashboard/python/backend/main.py](dashboard/python/backend/main.py)
- **Dashboard Frontend SPA:** [dashboard/python/frontend/src/app/page.tsx](dashboard/python/frontend/src/app/page.tsx)
- **Full-Page Export Image:** [dashboard/exports/dashboard_full-page.png](dashboard/exports/dashboard_full-page.png)

## Data Visualizations

The analytical narrative and empirical findings are presented across 15 structured executive slides in `screenshots/`, covering business framing, data quality engineering, geographic logistics asymmetry, SLA review decay, Pareto concentration, and strategic action plans.

### Slide 01 — Cover & Executive Framing

![Slide 01 — Cover & Executive Framing](screenshots/Slide%2001.webp)

The cover slide establishes the project identity (`Olist E-Commerce Revenue & Delivery Performance Analysis`), reporting year (`2026`), and analyst attribution in a clean dark-mode layout. It anchors the executive presentation before transitioning into quantitative performance metrics and operational diagnostics.

### Slide 02 — Executive Summary

![Slide 02 — Executive Summary](screenshots/Slide%2002.webp)

This slide distills the macro scale of the marketplace (`99,441` total orders, `96,478` delivered orders, and `R$ 13.22M` delivered GMV) alongside the central strategic risk: delivery SLA breaches drive the sharpest drop in customer satisfaction. It frames three executive priorities—reducing late deliveries on high-risk corridors, managing freight ratios, and activating post-purchase customer retention.

### Slide 03 — Business Context & Problem Statement

![Slide 03 — Business Context & Problem Statement](screenshots/Slide%2003.webp)

A three-stage marketplace diagram illustrates Olist's operational model connecting geographically concentrated MSME sellers with buyers across 27 Brazilian states. It highlights the core problem statement: rapid GMV growth does not guarantee uniform service quality when long-distance shipping, freight burdens, and seller lead-time variability widen SLA failure risk.

### Slide 04 — Business Objectives & Analytical Questions

![Slide 04 — Business Objectives & Analytical Questions](screenshots/Slide%2004.webp)

Five structured objective cards define the investigation scope: GMV and order concentration, high-risk late delivery corridors, the quantitative strength of the SLA–review score relationship, category and seller Pareto dynamics, and repeat purchase signals. These five questions directly govern the Parquet mart design and statistical test suite.

### Slide 05 — Dataset Overview & Scope

![Slide 05 — Dataset Overview & Scope](screenshots/Slide%2005.webp)

The nine-tile schema map presents the relational structure of the Olist dataset spanning September 2016 to October 2018 across order, item, payment, review, customer, seller, product, geolocation, and category translation grains. Separating these grains prevents double-counting when joining multi-item, multi-payment, and multi-review orders.

### Slide 06 — Data Quality & Preparation

![Slide 06 — Data Quality & Preparation](screenshots/Slide%2006.webp)

Five sequential engineering cards summarize the non-destructive cleaning architecture: key and grain validation, controlled 1:1 review and zip deduplication, calendar-date timestamp normalization, anomaly/outlier flagging, and 100% financial reconciliation. Preserving raw anomalies via flags ensures severe late-delivery outliers and cancellations remain visible for operational analysis.

### Slide 07 — Analytical Methodology & Approach

![Slide 07 — Analytical Methodology & Approach](screenshots/Slide%2007.webp)

A ten-step methodological grid traces the analytical workflow from business framing and data auditing through dual-mart engineering, KPI definition, EDA, segmentation, non-parametric hypothesis testing, and executive synthesis. Every metric and statistical conclusion remains directly auditable against deterministic Python scripts.

### Slide 08 — Overall Performance Overview

![Slide 08 — Overall Performance Overview](screenshots/Slide%2008.webp)

Six baseline KPI cards benchmark the `96,478` delivered orders at `R$ 13.22M` product GMV and approximately `R$ 137` pure product AOV (`R$ 159.83` gross with shipping). The summary pairs national scale with three structural diagnostics: wide interstate delivery dispersion, acute review sensitivity to SLA breaches, and a low repeat purchase rate.

### Slide 09 — Geography & Logistics Asymmetry

![Slide 09 — Geography & Logistics Asymmetry](screenshots/Slide%2009.webp)

The horizontal bar chart compares volume concentration across Brazil's five macro-regions, highlighting `Sudeste`'s overwhelming dominance in both supply (`SP` accounts for `64.36%` of seller GMV) and demand (`65.41%` of buyer GMV). Because `64.03%` of orders cross state borders, the implication callout emphasizes differentiating promise dates and carrier strategies between intrastate (`7.95` days) and interstate (`15.15` days) corridors.

### Slide 10 — SLA Impact on Review Scores

![Slide 10 — SLA Impact on Review Scores](screenshots/Slide%2010.webp)

This bar chart contrasts average review scores across delivery timeliness tiers, showing resilient customer ratings (`4.31` early and `4.17` on-time) that drop precipitously once orders pass the estimated date (`3.29` at 1–3 days late and `1.70` beyond 7 days late). The callout identifies late delivery as the single strongest operational driver of low ratings (`6.74x` higher risk of 1–2 star reviews).

### Slide 11 — Category, Seller Pareto & Retention

![Slide 11 — Category, Seller Pareto & Retention](screenshots/Slide%2011.webp)

The cumulative Pareto area chart demonstrates steep marketplace concentration, where Top 10 categories capture `62.43%` of GMV and the Top 20% of sellers generate `82.29%` of revenue (Gini `0.7884`). Paired callouts underscore the need for targeted governance on high-impact categories and sellers alongside lifecycle CRM programs to lift the `3.12%` overall repeat buyer rate.

### Slide 12 — Business Insights & Implications

![Slide 12 — Business Insights & Implications](screenshots/Slide%2012.webp)

Four synthesis cards connect empirical findings to methodological rigor: strong SLA–review association, SLA as a leading operational risk indicator, explicit boundary framing that observational correlation does not prove causation, and validation via controlled A/B tests or quasi-experiments. This prevents overclaiming impact before operational pilots are measured.

### Slide 13 — Business Recommendations & Action Plan

![Slide 13 — Business Recommendations & Action Plan](screenshots/Slide%2013.webp)

Four sequenced action cards translate insights into concrete operational initiatives with target KPIs and rollout horizons: dynamic promise-date calibration (0–30 days), corridor-specific carrier routing (30–60 days), seller SLA governance (30–90 days), and post-purchase lifecycle retention campaigns (60–120 days).

### Slide 14 — Conclusion & Next Steps

![Slide 14 — Conclusion & Next Steps](screenshots/Slide%2014.webp)

A three-horizon implementation roadmap outlines immediate SLA corridor monitoring (`Now`), controlled routing and promise-date pilots (`30–60 Days`), and retention experiments (`60–120 Days`). The closing north-star principle reinforces balancing GMV expansion with consistent delivery reliability rather than chasing unmonitored order volume.

### Slide 15 — Appendix & Supporting Information

![Slide 15 — Appendix & Supporting Information](screenshots/Slide%2015.webp)

The appendix documents five methodological reference points: justification for non-parametric statistical testing, exact mathematical definitions of GMV, Gross Value, and Freight Ratio, calendar-date SLA and Late Rate conventions, the `customer_unique_id` Repeat Rate formula, and the supporting repository deliverables.

## Key Findings & Insights

- **SLA Compliance Drives Satisfaction More Than Speed:** Customers tolerate longer transit times on distant routes when expectations are met (`4.29` mean rating for on-time orders), whereas late deliveries (`6.77%` of delivered orders) trigger an immediate collapse to `2.27` stars and `62.42%` low reviews (1–2 stars).
- **São Paulo Supply Concentration Creates Interstate Penalties:** With `64.36%` of seller GMV concentrated in `SP`, `64.03%` of deliveries cross state borders, nearly doubling transit time (`15.15` vs. `7.95` days) and raising freight ratio (`22.79%` vs. `17.53%`).
- **Rio de Janeiro & Seasonal Capacity Bottlenecks:** Despite being the #2 GMV state (`13.31%`, median distance `394.3 km`), `RJ` records a `12.11%` late rate (`3.97` rating), while seasonal peaks during Black Friday (`2017-11`: `12.40%` late) and `2018-02` to `2018-03` (`14.13%` and `18.96%` late) expose severe carrier capacity fragility.
- **High Concentration & Low Repeat Retention:** Top 20% sellers drive `82.29%` of GMV, Top 10 categories capture `62.43%` of GMV (`office_furniture` scores lowest among Top 20 at `3.52`), and only `3.12%` of all `96,096` unique customers place a repeat order despite `56,748` five-star delivered orders.

| Finding | Evidence / Metric | Interpretation |
| :--- | :--- | :--- |
| SLA Breach Rating Collapse | On-time `4.29` vs. Late `2.27` (`|r| = 0.6380`, $p < 0.001$); `6.74x` low-review relative risk | Meeting promised calendar dates protects marketplace reputation more effectively than raw shipping speed alone |
| Cross-State Logistics Drag | Cross-state `15.15d` (`8.05%` late, `22.79%` freight) vs. Same-state `7.95d` (`4.50%` late, `17.53%` freight) | `SP`-heavy seller centralization imposes structural time and shipping-cost penalties on `Nordeste` (`26.33%` freight) and `Norte` (`28.34%` freight) |
| Rio de Janeiro & Q1 Bottleneck | `RJ` `12.11%` late rate; `2018-03` peak `18.96%` late (`3.81` rating) | Corridor-specific last-mile friction and peak-season congestion require route-level buffers and carrier diversification |
| Revenue Pareto & Retention Gap | Top 20% sellers = `82.29%` GMV (Gini `0.7884`); Repeat rate = `3.12%` overall (`3.00%` delivered) | Growth relies heavily on one-time acquisition; converting satisfied 5-star buyers offers high-leverage retention upside |

## Reporting & Business Recommendations

Empirical evidence confirms that Olist's primary customer experience vulnerability lies in uncalibrated delivery promises on interstate corridors and seasonal volume spikes rather than pure transit distance. Operational interventions should prioritize expectation alignment, regional fulfillment decentralization, and lifecycle retention:

1. **Decentralize Fulfillment & Regional Seller Onboarding (High Priority, 3–6 Months):** Launch local seller acquisition incentives and regional consolidation hubs in `RJ`, `MG`, `BA`, and `PE` for Top 10 categories (`health_beauty`, `bed_bath_table`, `watches_gifts`) to increase same-state share and reduce `RJ` late rates (`12.11%`) toward `< 6%`.
2. **Calibrate Dynamic Promise Dates & Seasonal Early Warnings (High Priority, 1–3 Months):** Embed corridor-specific SLA buffers for high-risk routes (`RJ`, `AL`, `MA`) and Q4/Q1 demand peaks, paired with proactive buyer notifications before day-0 SLA breach to prevent the `62.42%` low-review cliff.
3. **Audit Packaging & Freight Subsidies in `office_furniture` (Medium Priority, 1–2 Months):** Review low-rated sellers and bulk packaging standards in `office_furniture` (`3.52` mean rating) alongside partial freight subsidies for remote regions where shipping exceeds `26%` of order value.
4. **Launch Post-Purchase Retention for 5-Star Buyers (Medium Priority, 1–3 Months):** Deploy time-bound second-order vouchers triggered after on-time 5-star deliveries in repeat-friendly categories (`health_beauty`, `pet_shop`, `housewares`) to lift the `3.12%` repeat customer baseline.

## Analysis Presentation

The executive presentation summarizes all 10 analytical stages, statistical tests, and prioritized operational recommendations across 15 dark-mode slides designed in Canva and exported to both PowerPoint and PDF deliverables.

- **Deck Scope:** Covers project framing, 9-table dataset scope, non-destructive quality engineering, national baseline KPIs, regional logistics asymmetry, SLA rating impact, Pareto concentration, causal claim boundaries, and a 120-day action roadmap.
- **PowerPoint Deliverable:** [Olist E-Commerce Revenue & Delivery Performance Analysis.pptx](presentation/Olist%20E-Commerce%20Revenue%20&%20Delivery%20Performance%20Analysis.pptx)
- **PDF Deliverable:** [Olist E-Commerce Revenue & Delivery Performance Analysis.pdf](presentation/Olist%20E-Commerce%20Revenue%20&%20Delivery%20Performance%20Analysis.pdf)

## Reproducibility & Execution

All data cleaning, dual-mart generation, statistical tests, and interactive dashboard views can be reproduced locally from the repository scripts and web application sources. Note that `dataset/olist_geolocation_dataset.csv` is excluded from Git tracking due to GitHub file size limits; place the raw CSV in `dataset/` to re-run `prepare_data.py` from scratch, or run `run_analysis.py` and the dashboard directly against the committed Parquet marts.

1. **Install Python dependencies:**
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   pip install -r scripts/requirements.txt
   ```
2. **Rebuild cleaned Parquet tables and analytical marts (requires raw CSVs in `dataset/`):**
   ```bash
   python scripts/prepare_data.py
   ```
3. **Recompute all KPIs, Pareto metrics, and SciPy statistical tests:**
   ```bash
   python scripts/run_analysis.py
   ```
4. **Start the FastAPI analytical backend:**
   ```bash
   uvicorn dashboard.python.backend.main:app --host 127.0.0.1 --port 8000 --reload
   ```
5. **Start the Next.js interactive dashboard frontend (in a separate terminal):**
   ```bash
   cd dashboard/python/frontend
   npm install
   npm run dev
   ```

## Contributing

Contributions to extend the analytical models, add carrier-level cost simulations, or enhance dashboard visualizations are welcome through the standard pull-request workflow:

1. Fork the repository.
2. Create a feature branch for your change.
3. Implement your updates in the relevant script, report, or dashboard module.
4. Validate pipeline outputs and monetary reconciliation (`prepare_data.py` / `run_analysis.py`) or build checks (`npm run build`).
5. Commit and push your branch to your fork.
6. Open a pull request with a clear explanation of the analytical or visual improvement.

## License

This project is licensed under the MIT License.
See the [LICENSE](LICENSE) file for details.

## Author & Contact

**Yohanes Dimas Pratama**

- GitHub: [github.com/weztcy](https://github.com/weztcy)
- Portfolio: [yohanesdimas.com](https://yohanesdimas.com)
- LinkedIn: [linkedin.com/in/yohanes-dimas](https://www.linkedin.com/in/yohanes-dimas)
