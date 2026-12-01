# Portfolio Project Data — Olist E-Commerce Revenue & Delivery Performance Analysis

- **Category:** `data-analysis` (`Data Analytics`)
- **Accent Color:** `emerald`
- **Target Assets Folder:** `public/images/projects/olist_e_commerce_revenue/`
- **Required Local Images:** `banner.webp`, `slide01.webp` .. `slide15.webp`

## TypeScript Data (`ProjectCaseStudy`)

```typescript
{
  "id": "olist-e-commerce-revenue-delivery-performance-analysis",
  "code": "PRO-111 // DA-32",
  "title": "Olist E-Commerce Revenue & Delivery Performance Analysis",
  "category": "data-analysis",
  "categoryLabel": "Data Analytics",
  "year": "2026",
  "status": "Completed",
  "accentColor": "emerald",
  "repoUrl": "https://github.com/weztcy/Olist-E-Commerce-Revenue-Delivery-Performance-Analysis",
  "license": "MIT License",
  "banner": "/images/projects/olist_e_commerce_revenue/banner.webp",
  "summary": "End-to-end analysis of 99,441 Olist orders exposing SLA breach rating drops, interstate logistics gaps, and seller Pareto concentration.",
  "projectDescription": "Comprehensive Python and interactive BI analysis of 99,441 Olist Brazilian E-Commerce orders (2016–2018), reconciling R$ 13.59M GMV across dual Parquet marts, testing SLA impact via non-parametric SciPy models, and delivering a FastAPI plus Next.js dashboard.",
  "architectureSummary": "9 Raw Olist CSVs -> Non-Destructive Cleaning -> Dual Order & Item Parquet Marts -> SciPy Statistical Pipeline -> FastAPI & Next.js Dashboard",
  "techStack": [
    "Python",
    "Pandas",
    "NumPy",
    "SciPy",
    "PyArrow",
    "Parquet",
    "FastAPI",
    "Uvicorn",
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "Recharts",
    "Canva"
  ],
  "telemetryMatrix": {
    "projectType": "Code-Based Data Analytics & BI Dashboard",
    "targetPlatform": "Python, FastAPI & Next.js Web Dashboard",
    "primaryDomain": "Brazilian E-Commerce & Logistics SLA",
    "architecturePipeline": "9 CSVs to Dual Parquet Marts & API",
    "testingAndAudit": "100% Monetary Reconciliation Verified",
    "projectStatus": "Completed",
    "projectYear": "2026"
  },
  "dataAnalyticsProjectInfo": {
    "projectType": "Code-Based Analytics & Interactive BI Dashboard",
    "developmentStatus": "Completed",
    "analysisYear": "2026",
    "dataDomain": "Brazilian E-Commerce & Marketplace Logistics",
    "projectCategory": "Data Analytics"
  },
  "dataAnalyticsBusinessContext": "Olist connects MSME sellers to buyers across 27 Brazilian states, creating continental logistics complexity alongside rapid GMV expansion. Leadership needed auditable evidence on how interstate shipping, freight costs, seasonal spikes, and delivery SLA breaches drive customer review scores and repeat purchasing.",
  "dataAnalyticsAnalyticalObjectives": [
    {
      "title": "Monthly GMV & Seasonal SLA Stability",
      "description": "Measure monthly order volume, GMV growth, and late delivery spikes across the 20-month full operating window (Jan 2017 – Aug 2018).",
      "targetMetric": "Monthly GMV (BRL) & Late Rate %"
    },
    {
      "title": "Geographic & Interstate Logistics Asymmetry",
      "description": "Quantify disparities across Brazil's 5 macro-regions and 27 states in GMV share, freight cost burden, transit duration, and SLA breaches.",
      "targetMetric": "Freight Ratio %, Avg Delivery Days & Same-State %"
    },
    {
      "title": "SLA Compliance Impact on Review Scores",
      "description": "Test statistically whether late deliveries degrade customer ratings and identify the delay threshold where 1–2 star reviews surge.",
      "targetMetric": "Avg Review Score & Low-Review Relative Risk"
    },
    {
      "title": "Pareto Concentration & Repeat Retention",
      "description": "Evaluate GMV concentration across 74 product categories and 2,970 active sellers alongside payment mix and unique customer repeat rate.",
      "targetMetric": "Gini Coefficient, Top Share % & Repeat Rate %"
    }
  ],
  "dataAnalyticsDatasetOverview": {
    "dataSource": "Olist Brazilian E-Commerce Public Dataset (9 Relational CSV Tables)",
    "dataPeriod": "Sep 2016 – Oct 2018 (Full Window: Jan 2017 – Aug 2018)",
    "recordsCount": "99,441 Orders / 112,650 Items / 1,000,163 Geo Rows",
    "variablesCount": "66 Order Mart Columns / 33 Item Mart Columns",
    "description": "Relational marketplace dataset spanning orders, line items, payments, customer reviews, customers, sellers, products, zip-code geolocation coordinates, and Portuguese-to-English category translations, engineered into grain-safe Parquet analytical marts."
  },
  "dataAnalyticsDataPreparation": [
    {
      "step": "01",
      "title": "Non-Destructive Order Timestamp Flagging",
      "description": "Preserved all 99,441 orders and extreme monetary/delay outliers while adding boolean anomaly flags across 203 inconsistent timestamp rows and isolating 96,470 valid delivered dates for SLA metrics.",
      "badge": "Quality Flagging"
    },
    {
      "step": "02",
      "title": "1:1 Review & Zip Geolocation Deduplication",
      "description": "Deduplicated 551 multi-review orders to latest response timestamps, removed 261,831 exact geo duplicates and 29 out-of-Brazil coordinates, and aggregated 1,000,163 rows to 19,011 median zip centroids.",
      "badge": "Grain Safety"
    },
    {
      "step": "03",
      "title": "Product Metadata Standardization",
      "description": "Fixed source column typos, retained 610 uncategorized products under an explicit uncategorized label, and mapped 2 untranslated Portuguese categories to prevent join data loss.",
      "badge": "Schema Hygiene"
    },
    {
      "step": "04",
      "title": "Dual Mart & Geospatial Feature Engineering",
      "description": "Built separate order-grain (99,441 x 66) and item-grain (112,650 x 33) Parquet marts with Haversine distance (98.73% coverage), calendar-date SLA buckets, freight ratio, and repeat buyer flags.",
      "badge": "Dual Marts"
    },
    {
      "step": "05",
      "title": "Zero-Drift Monetary Reconciliation",
      "description": "Verified exact raw-to-mart parity across GMV (R$ 13,591,643.70), freight (R$ 2,251,909.54), and payments (R$ 16,008,872.12) with 0.00 BRL discrepancy.",
      "badge": "Audit Verified"
    }
  ],
  "analyticalMethodology": {
    "summary": "Due to heavily right-skewed order values and bimodal J-shaped review scores, the pipeline pairs dual order-item Parquet marts with non-parametric SciPy tests (Mann-Whitney U, Chi-Square, Kruskal-Wallis, Spearman) and Gini concentration metrics across 95,824 valid delivered orders.",
    "methods": [
      {
        "name": "Mann-Whitney U Hypothesis Test",
        "description": "Compared review score distributions between on-time (n = 89,443) and late (n = 6,381) delivered orders with rank-biserial effect size (|r| = 0.6380, p < 0.001).",
        "badge": "Non-Parametric"
      },
      {
        "name": "Chi-Square & Relative Risk Analysis",
        "description": "Evaluated association between late delivery and 1–2 star reviews (chi2 = 15,064.15, Cramer's V = 0.3965), quantifying a 6.74x higher low-review risk.",
        "badge": "Contingency Test"
      },
      {
        "name": "Kruskal-Wallis & Spearman Rank Correlation",
        "description": "Tested regional variance in delivery duration (H = 14,809.84) and review scores (H = 243.48) across 5 macro-regions alongside distance-to-duration correlation (rho = +0.5430).",
        "badge": "Regional Variance"
      },
      {
        "name": "Pareto & Gini Concentration Modeling",
        "description": "Measured revenue inequality across 74 categories (Gini = 0.7152; Top 10 = 62.43% GMV) and 2,970 active sellers (Gini = 0.7884; Top 20% = 82.29% GMV).",
        "badge": "Pareto Gini"
      }
    ]
  },
  "analysisWorkflow": {
    "summary": "Ten-stage deterministic analytics pipeline bridging raw relational ingestion, non-destructive quality auditing, statistical validation, interactive dashboard delivery, and executive presentation.",
    "steps": [
      {
        "stepNumber": "01",
        "phase": "Framing",
        "title": "Business Understanding & KPI Design",
        "description": "Defined 4 core business questions and dual monetary KPIs (product GMV vs. gross order value) across 27 Brazilian states."
      },
      {
        "stepNumber": "02",
        "phase": "Inspection",
        "title": "Relational Schema & Grain Audit",
        "description": "Mapped 9 CSV datasets across order, item, payment, review, and geolocation grains to isolate fan-out risks."
      },
      {
        "stepNumber": "03",
        "phase": "Profiling",
        "title": "Quantitative Quality Profiling",
        "description": "Detected 261,831 geo duplicates, 551 multi-review orders, 203 timestamp anomalies, and right-skewed distributions."
      },
      {
        "stepNumber": "04",
        "phase": "Cleaning",
        "title": "Non-Destructive Parquet Cleaning",
        "description": "Applied flag-preserving cleaning rules and centroid aggregation with 100% raw-to-clean monetary reconciliation."
      },
      {
        "stepNumber": "05",
        "phase": "Engineering",
        "title": "Dual Analytical Mart Construction",
        "description": "Generated order-grain and item-grain Parquet marts enriched with Haversine distance, SLA buckets, and repeat flags."
      },
      {
        "stepNumber": "06",
        "phase": "Exploration",
        "title": "Univariate & Seasonal EDA",
        "description": "Analyzed monthly GMV expansion through Black Friday Nov 2017 and isolated Feb–Mar 2018 delivery capacity bottlenecks."
      },
      {
        "stepNumber": "07",
        "phase": "Statistics",
        "title": "Non-Parametric Hypothesis Testing",
        "description": "Executed Mann-Whitney U, Chi-Square, Kruskal-Wallis, Spearman, and Gini concentration calculations in Python."
      },
      {
        "stepNumber": "08",
        "phase": "Visualization",
        "title": "Interactive FastAPI & Next.js Dashboard",
        "description": "Engineered a 7-filter dark-mode analytical dashboard with Recharts visuals and sortable state/category tables."
      },
      {
        "stepNumber": "09",
        "phase": "Synthesis",
        "title": "Insights & Causal Boundary Framing",
        "description": "Translated statistical findings into 4 prioritized operational recommendations while separating correlation from causation."
      },
      {
        "stepNumber": "10",
        "phase": "Presentation",
        "title": "Executive Deck & PDF/PPTX Delivery",
        "description": "Authored and exported a 15-slide executive presentation in Canva alongside reproducible Markdown workflow reports."
      }
    ]
  },
  "dataAnalyticsPresentationSlides": [
    {
      "slideNumber": 1,
      "title": "Cover & Executive Framing",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide01.webp"
    },
    {
      "slideNumber": 2,
      "title": "Executive Summary & Strategic Priorities",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide02.webp"
    },
    {
      "slideNumber": 3,
      "title": "Business Context & Problem Statement",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide03.webp"
    },
    {
      "slideNumber": 4,
      "title": "Business Objectives & Analytical Questions",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide04.webp"
    },
    {
      "slideNumber": 5,
      "title": "Dataset Overview & 9-Table Scope",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide05.webp"
    },
    {
      "slideNumber": 6,
      "title": "Data Quality & Non-Destructive Preparation",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide06.webp"
    },
    {
      "slideNumber": 7,
      "title": "10-Stage Analytical Methodology & Approach",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide07.webp"
    },
    {
      "slideNumber": 8,
      "title": "Overall National Performance Baseline",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide08.webp"
    },
    {
      "slideNumber": 9,
      "title": "Geography & Interstate Logistics Asymmetry",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide09.webp"
    },
    {
      "slideNumber": 10,
      "title": "SLA Breach Impact on Customer Review Scores",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide10.webp"
    },
    {
      "slideNumber": 11,
      "title": "Category & Seller Pareto and Repeat Retention",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide11.webp"
    },
    {
      "slideNumber": 12,
      "title": "Business Insights & Causal Claim Boundaries",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide12.webp"
    },
    {
      "slideNumber": 13,
      "title": "Prioritized Recommendations & Action Plan",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide13.webp"
    },
    {
      "slideNumber": 14,
      "title": "Conclusion & 120-Day Implementation Roadmap",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide14.webp"
    },
    {
      "slideNumber": 15,
      "title": "Appendix & Metric Definitions",
      "imageUrl": "/images/projects/olist_e_commerce_revenue/slide15.webp"
    }
  ],
  "dataAnalyticsKeyFindings": [
    {
      "metricValue": "6.74x",
      "metricLabel": "Low-Review Risk on Late Orders",
      "title": "SLA Breaches Trigger Severe Rating Collapse",
      "description": "On-time orders (93.23%) average 4.29 stars with only 9.27% low reviews (1–2 stars), whereas late orders (6.77%) plunge to 2.27 stars and 62.42% low reviews (Mann-Whitney |r| = 0.6380, p < 0.001).",
      "impactTag": "Customer Satisfaction"
    },
    {
      "metricValue": "64.03%",
      "metricLabel": "Interstate Order Share",
      "title": "Sao Paulo Supply Centralization Doubles Transit Time",
      "description": "With 64.36% of seller GMV in SP, interstate deliveries take 15.15 days (8.05% late, 22.79% freight ratio) versus 7.95 days (4.50% late, 17.53% freight) for intrastate orders.",
      "impactTag": "Logistics Asymmetry"
    },
    {
      "metricValue": "18.96%",
      "metricLabel": "Peak Monthly Late Rate",
      "title": "Rio de Janeiro & Seasonal Capacity Bottlenecks",
      "description": "RJ (#2 GMV at 13.31%) suffers a 12.11% late rate despite a 394.3 km median distance, while network-wide late rates spiked during Nov 2017 Black Friday (12.40%) and Mar 2018 (18.96%).",
      "impactTag": "Corridor Risk"
    },
    {
      "metricValue": "82.29%",
      "metricLabel": "Top 20% Seller GMV Share",
      "title": "Steep Pareto Concentration & Low Repeat Retention",
      "description": "Top 20% of 2,970 active sellers drive 82.29% of GMV (Gini 0.7884) and Top 10 categories capture 62.43%, while only 3.12% of 96,096 unique buyers place repeat orders.",
      "impactTag": "Marketplace Growth"
    }
  ],
  "recommendationsAndConclusion": {
    "recommendations": [
      {
        "title": "Decentralize Regional Fulfillment Hubs",
        "action": "Launch seller onboarding incentives and regional consolidation hubs in RJ, MG, BA, and PE for Top 10 categories to raise same-state fulfillment and cut RJ late rates from 12.11% toward under 6%.",
        "priority": "HIGH"
      },
      {
        "title": "Calibrate Dynamic Promise Dates & Peak Alerts",
        "action": "Add route-level SLA buffers on high-risk corridors (RJ, AL, MA) and Q4/Q1 seasonal peaks alongside proactive buyer delay notifications prior to day-0 SLA expiration.",
        "priority": "HIGH"
      },
      {
        "title": "Audit Office Furniture Packaging & Freight Subsidies",
        "action": "Audit low-scoring sellers and bulky packaging standards in office furniture (3.52 rating) while testing targeted freight subsidies in Nordeste and Norte where shipping exceeds 26% of gross value.",
        "priority": "MEDIUM"
      },
      {
        "title": "Activate 5-Star Post-Purchase Retention Loops",
        "action": "Deploy time-bound second-purchase incentives triggered after on-time 5-star deliveries in repeat-friendly categories such as health beauty, pet shop, and housewares to lift the 3.12% repeat rate.",
        "priority": "STRATEGIC"
      }
    ],
    "conclusion": "Olist's customer satisfaction risk stems primarily from uncalibrated SLA promises on interstate routes and seasonal spikes rather than transit distance alone. Aligning dynamic promise dates, decentralizing fulfillment beyond Sao Paulo, and activating 5-star buyer retention directly protect marketplace reputation."
  },
  "dataAnalyticsSupportingFiles": [
    {
      "name": "scripts/prepare_data.py",
      "format": "PY"
    },
    {
      "name": "scripts/run_analysis.py",
      "format": "PY"
    },
    {
      "name": "dataset/olist_orders_mart.parquet",
      "format": "PARQUET"
    },
    {
      "name": "dataset/olist_items_mart.parquet",
      "format": "PARQUET"
    },
    {
      "name": "dataset/olist_analytical_metrics.json",
      "format": "JSON"
    },
    {
      "name": "dashboard/python/backend/main.py",
      "format": "PY"
    },
    {
      "name": "dashboard/python/frontend/src/app/page.tsx",
      "format": "TSX"
    },
    {
      "name": "presentation/Olist E-Commerce Revenue & Delivery Performance Analysis.pptx",
      "format": "PPTX"
    },
    {
      "name": "presentation/Olist E-Commerce Revenue & Delivery Performance Analysis.pdf",
      "format": "PDF"
    }
  ]
}
```
