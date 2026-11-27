"""
Exploratory Data Analysis & Statistical Analysis Pipeline (Stages 6–7)
for Olist E-Commerce Revenue & Delivery Performance Analysis.

Reads the cleaned analytical marts from `dataset/` and computes KPIs,
monthly trends, regional & state performance, product category Pareto,
seller concentration, payment behavior, delivery SLA impact on review scores,
and non-parametric hypothesis tests. Saves structured outputs to
`dataset/olist_analytical_metrics.json`.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from scipy import stats

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATASET_DIR = PROJECT_ROOT / "dataset"


def describe_series(s: pd.Series) -> dict[str, float]:
    """Compute robust summary statistics for a numeric series."""
    clean = s.dropna()
    return {
        "count": int(len(clean)),
        "mean": round(float(clean.mean()), 4),
        "std": round(float(clean.std()), 4),
        "min": round(float(clean.min()), 4),
        "p25": round(float(clean.quantile(0.25)), 4),
        "median": round(float(clean.median()), 4),
        "p75": round(float(clean.quantile(0.75)), 4),
        "p90": round(float(clean.quantile(0.90)), 4),
        "p95": round(float(clean.quantile(0.95)), 4),
        "max": round(float(clean.max()), 4),
        "iqr": round(float(clean.quantile(0.75) - clean.quantile(0.25)), 4),
    }


def compute_gini(values: np.ndarray) -> float:
    """Calculate Gini coefficient for concentration/Pareto analysis."""
    arr = np.sort(np.asarray(values, dtype=float))
    arr = arr[arr >= 0]
    if len(arr) == 0 or arr.sum() == 0:
        return 0.0
    n = len(arr)
    idx = np.arange(1, n + 1)
    return float((2.0 * np.sum(idx * arr) / (n * np.sum(arr))) - (n + 1.0) / n)


def main() -> None:
    orders = pd.read_parquet(DATASET_DIR / "olist_orders_mart.parquet")
    items = pd.read_parquet(DATASET_DIR / "olist_items_mart.parquet")

    delivered = orders[orders["order_status"] == "delivered"].copy()
    delivered_valid = delivered[delivered["has_valid_delivery_date"]].copy()
    delivered_rev = delivered_valid[delivered_valid["review_score"].notna()].copy()

    # 1. Core KPIs
    unique_cust_all = int(orders["customer_unique_id"].nunique())
    repeat_cust_all = int((orders.groupby("customer_unique_id")["order_id"].count() > 1).sum())
    unique_cust_del = int(delivered["customer_unique_id"].nunique())
    repeat_cust_del = int((delivered.groupby("customer_unique_id")["order_id"].count() > 1).sum())

    late_mask = delivered_valid["is_late_delivery"] == 1
    kpis = {
        "total_orders_all": int(len(orders)),
        "total_orders_delivered": int(len(delivered)),
        "delivered_rate_pct": round(float(len(delivered) / len(orders) * 100), 2),
        "canceled_unavailable_orders": int(orders["order_status"].isin(["canceled", "unavailable"]).sum()),
        "total_gmv_all_brl": round(float(orders["gmv_price"].sum()), 2),
        "total_gmv_delivered_brl": round(float(delivered["gmv_price"].sum()), 2),
        "total_freight_delivered_brl": round(float(delivered["freight_value"].sum()), 2),
        "total_gross_delivered_brl": round(float(delivered["order_gross_value"].sum()), 2),
        "total_payment_all_brl": round(float(orders["payment_value"].sum()), 2),
        "aov_gmv_delivered_brl": round(float(delivered["gmv_price"].mean()), 2),
        "aov_gross_delivered_brl": round(float(delivered["order_gross_value"].mean()), 2),
        "median_gross_delivered_brl": round(float(delivered["order_gross_value"].median()), 2),
        "avg_freight_ratio_pct": round(float(delivered["freight_ratio"].mean() * 100), 2),
        "unique_customers_all": unique_cust_all,
        "repeat_customers_all": repeat_cust_all,
        "repeat_rate_all_pct": round(float(repeat_cust_all / unique_cust_all * 100), 2),
        "unique_customers_delivered": unique_cust_del,
        "repeat_customers_delivered": repeat_cust_del,
        "repeat_rate_delivered_pct": round(float(repeat_cust_del / unique_cust_del * 100), 2),
        "active_sellers_delivered": int(items[items["order_status"] == "delivered"]["seller_id"].nunique()),
        "avg_review_score_all": round(float(orders["review_score"].mean()), 3),
        "avg_review_score_delivered": round(float(delivered["review_score"].mean()), 3),
        "low_review_share_delivered_pct": round(float((delivered_rev["review_score"] <= 2).mean() * 100), 2),
        "on_time_delivery_rate_pct": round(float((~late_mask).mean() * 100), 2),
        "late_delivery_rate_pct": round(float(late_mask.mean() * 100), 2),
        "late_delivery_count": int(late_mask.sum()),
        "avg_actual_delivery_days": round(float(delivered_valid["actual_delivery_days"].mean()), 2),
        "median_actual_delivery_days": round(float(delivered_valid["actual_delivery_days"].median()), 2),
        "avg_estimated_delivery_days": round(float(delivered_valid["estimated_delivery_days"].mean()), 2),
        "avg_delay_days_when_late": round(float(delivered_valid.loc[late_mask, "delivery_delay_days"].mean()), 2),
        "median_distance_km": round(float(delivered_valid["seller_customer_distance_km"].median()), 2),
    }

    # 2. Univariate distributions
    distributions = {
        "order_gross_value_delivered": describe_series(delivered["order_gross_value"]),
        "gmv_price_delivered": describe_series(delivered["gmv_price"]),
        "freight_value_delivered": describe_series(delivered["freight_value"]),
        "freight_ratio_delivered": describe_series(delivered["freight_ratio"]),
        "actual_delivery_days": describe_series(delivered_valid["actual_delivery_days"]),
        "delivery_delay_days": describe_series(delivered_valid["delivery_delay_days"]),
        "seller_customer_distance_km": describe_series(delivered_valid["seller_customer_distance_km"]),
        "review_score_counts_delivered": {
            str(int(k)): int(v) for k, v in delivered_rev["review_score"].value_counts().sort_index().items()
        },
    }

    # 3. Monthly trend (all months + 20-month operating window flag)
    monthly = (
        delivered.groupby("purchase_month", as_index=False)
        .agg(
            orders_count=("order_id", "count"),
            gmv_brl=("gmv_price", "sum"),
            freight_brl=("freight_value", "sum"),
            gross_brl=("order_gross_value", "sum"),
            aov_gross_brl=("order_gross_value", "mean"),
            avg_review_score=("review_score", "mean"),
            avg_delivery_days=("actual_delivery_days", "mean"),
            late_rate_pct=("is_late_delivery", lambda s: float(s.dropna().mean() * 100) if len(s.dropna()) else np.nan),
            is_full_window=("is_full_operating_window", "first"),
        )
        .sort_values("purchase_month")
    )
    monthly["mom_gmv_growth_pct"] = monthly["gmv_brl"].pct_change() * 100.0
    monthly_records = monthly.round(2).replace({np.nan: None}).to_dict(orient="records")

    # 4. State & Region comparative performance (delivered)
    state_perf = (
        delivered.groupby(["customer_state", "customer_region"], as_index=False)
        .agg(
            orders_count=("order_id", "count"),
            gmv_brl=("gmv_price", "sum"),
            freight_brl=("freight_value", "sum"),
            gross_brl=("order_gross_value", "sum"),
            aov_gross_brl=("order_gross_value", "mean"),
            avg_freight_ratio_pct=("freight_ratio", lambda s: float(s.mean() * 100)),
            avg_delivery_days=("actual_delivery_days", "mean"),
            median_delivery_days=("actual_delivery_days", "median"),
            late_rate_pct=("is_late_delivery", lambda s: float(s.dropna().mean() * 100)),
            avg_review_score=("review_score", "mean"),
            median_distance_km=("seller_customer_distance_km", "median"),
            same_state_pct=("is_same_state", lambda s: float(s.mean() * 100)),
        )
        .sort_values("gmv_brl", ascending=False)
    )
    state_perf["gmv_share_pct"] = state_perf["gmv_brl"] / state_perf["gmv_brl"].sum() * 100.0

    region_perf = (
        delivered.groupby("customer_region", as_index=False)
        .agg(
            orders_count=("order_id", "count"),
            gmv_brl=("gmv_price", "sum"),
            freight_brl=("freight_value", "sum"),
            avg_freight_ratio_pct=("freight_ratio", lambda s: float(s.mean() * 100)),
            avg_delivery_days=("actual_delivery_days", "mean"),
            late_rate_pct=("is_late_delivery", lambda s: float(s.dropna().mean() * 100)),
            avg_review_score=("review_score", "mean"),
            median_distance_km=("seller_customer_distance_km", "median"),
        )
        .sort_values("gmv_brl", ascending=False)
    )
    region_perf["gmv_share_pct"] = region_perf["gmv_brl"] / region_perf["gmv_brl"].sum() * 100.0

    # 5. Category performance & Pareto (item-level delivered)
    items_del = items[items["order_status"] == "delivered"].copy()
    cat_perf = (
        items_del.groupby("product_category_english", as_index=False)
        .agg(
            items_sold=("order_item_id", "count"),
            orders_count=("order_id", "nunique"),
            gmv_brl=("price", "sum"),
            freight_brl=("freight_value", "sum"),
            avg_price_brl=("price", "mean"),
            avg_freight_ratio_pct=("freight_ratio", lambda s: float(s.mean() * 100)),
            avg_review_score=("review_score", "mean"),
            late_rate_pct=("is_late_delivery", lambda s: float(s.dropna().mean() * 100)),
        )
        .sort_values("gmv_brl", ascending=False)
    )
    cat_perf["gmv_share_pct"] = cat_perf["gmv_brl"] / cat_perf["gmv_brl"].sum() * 100.0
    cat_perf["cum_gmv_share_pct"] = cat_perf["gmv_share_pct"].cumsum()
    cat_top10_share = float(cat_perf.head(10)["gmv_share_pct"].sum())
    cat_gini = compute_gini(cat_perf["gmv_brl"].values)

    # 6. Seller concentration & performance (delivered)
    seller_perf = (
        items_del.groupby(["seller_id", "seller_state", "seller_region"], as_index=False)
        .agg(
            items_sold=("order_item_id", "count"),
            orders_count=("order_id", "nunique"),
            gmv_brl=("price", "sum"),
            avg_review_score=("review_score", "mean"),
            late_rate_pct=("is_late_delivery", lambda s: float(s.dropna().mean() * 100)),
        )
        .sort_values("gmv_brl", ascending=False)
    )
    seller_gini = compute_gini(seller_perf["gmv_brl"].values)
    top_20_pct_n = max(1, int(np.ceil(len(seller_perf) * 0.20)))
    seller_top20_share = float(seller_perf.head(top_20_pct_n)["gmv_brl"].sum() / seller_perf["gmv_brl"].sum() * 100.0)
    seller_by_state = (
        seller_perf.groupby("seller_state", as_index=False)
        .agg(sellers_count=("seller_id", "count"), gmv_brl=("gmv_brl", "sum"))
        .sort_values("gmv_brl", ascending=False)
    )
    seller_by_state["gmv_share_pct"] = seller_by_state["gmv_brl"] / seller_by_state["gmv_brl"].sum() * 100.0

    # 7. Payment structure
    pay_perf = (
        delivered.groupby("primary_payment_type", as_index=False)
        .agg(
            orders_count=("order_id", "count"),
            gmv_brl=("gmv_price", "sum"),
            payment_brl=("payment_value", "sum"),
            aov_gross_brl=("order_gross_value", "mean"),
            avg_installments=("max_installments", "mean"),
            avg_review_score=("review_score", "mean"),
        )
        .sort_values("orders_count", ascending=False)
    )
    pay_perf["order_share_pct"] = pay_perf["orders_count"] / pay_perf["orders_count"].sum() * 100.0

    # 8. SLA Bucket -> Review Score breakdown
    sla_order = [
        "Early (>=7d)",
        "On-Time (0–6d early)",
        "Slightly Late (1–3d)",
        "Late (4–7d)",
        "Severe Delay (>7d)",
    ]
    sla_perf = (
        delivered_rev.groupby("delivery_sla_bucket", as_index=False)
        .agg(
            orders_count=("order_id", "count"),
            avg_review_score=("review_score", "mean"),
            low_review_pct=("review_score", lambda s: float((s <= 2).mean() * 100)),
            five_star_pct=("review_score", lambda s: float((s == 5).mean() * 100)),
            avg_delivery_days=("actual_delivery_days", "mean"),
        )
    )
    sla_perf["order_share_pct"] = sla_perf["orders_count"] / sla_perf["orders_count"].sum() * 100.0
    sla_perf["sort_key"] = sla_perf["delivery_sla_bucket"].map({k: i for i, k in enumerate(sla_order)})
    sla_perf = sla_perf.sort_values("sort_key").drop(columns=["sort_key"])

    # 9. Statistical Hypothesis Tests (Stage 7)
    on_time_rev = delivered_rev.loc[delivered_rev["is_late_delivery"] == 0, "review_score"]
    late_rev = delivered_rev.loc[delivered_rev["is_late_delivery"] == 1, "review_score"]
    u_stat, u_pval = stats.mannwhitneyu(on_time_rev, late_rev, alternative="two-sided")
    n1, n2 = len(on_time_rev), len(late_rev)
    rank_biserial = float(1.0 - (2.0 * u_stat) / (n1 * n2))  # or (2*U)/(n1*n2)-1; report positive magnitude clearly

    # Chi-square: late delivery vs low review (<=2 stars)
    ct_late_low = pd.crosstab(delivered_rev["is_late_delivery"] == 1, delivered_rev["review_score"] <= 2)
    chi2_val, chi2_p, _, _ = stats.chi2_contingency(ct_late_low)
    cramers_v = float(np.sqrt(chi2_val / ct_late_low.values.sum()))

    # Spearman correlations
    corr_df = delivered_rev[
        ["review_score", "actual_delivery_days", "delivery_delay_days", "freight_ratio", "order_gross_value", "seller_customer_distance_km"]
    ].dropna()
    spearman_delay = stats.spearmanr(corr_df["delivery_delay_days"], corr_df["review_score"])
    spearman_actual = stats.spearmanr(corr_df["actual_delivery_days"], corr_df["review_score"])
    spearman_freight = stats.spearmanr(corr_df["freight_ratio"], corr_df["review_score"])
    spearman_dist_days = stats.spearmanr(corr_df["seller_customer_distance_km"], corr_df["actual_delivery_days"])

    # Kruskal-Wallis across 5 macro-regions on delivery days and review score
    reg_groups_days = [g["actual_delivery_days"].dropna().values for _, g in delivered_valid.groupby("customer_region")]
    kw_days_stat, kw_days_p = stats.kruskal(*reg_groups_days)
    reg_groups_rev = [g["review_score"].dropna().values for _, g in delivered_rev.groupby("customer_region")]
    kw_rev_stat, kw_rev_p = stats.kruskal(*reg_groups_rev)

    # Same-state vs cross-state delivery performance
    same_state_df = delivered_valid[delivered_valid["is_same_state"] == True]
    cross_state_df = delivered_valid[delivered_valid["is_same_state"] == False]

    statistical_tests = {
        "mann_whitney_ontime_vs_late_review": {
            "n_ontime": int(n1),
            "n_late": int(n2),
            "ontime_mean_review": round(float(on_time_rev.mean()), 3),
            "late_mean_review": round(float(late_rev.mean()), 3),
            "ontime_median_review": float(on_time_rev.median()),
            "late_median_review": float(late_rev.median()),
            "u_statistic": float(u_stat),
            "p_value": float(u_pval),
            "abs_rank_biserial_r": round(abs(rank_biserial), 4),
        },
        "chi_square_late_vs_low_review": {
            "ontime_low_review_pct": round(float((on_time_rev <= 2).mean() * 100), 2),
            "late_low_review_pct": round(float((late_rev <= 2).mean() * 100), 2),
            "relative_risk_ratio": round(float((late_rev <= 2).mean() / (on_time_rev <= 2).mean()), 2),
            "chi2_statistic": round(float(chi2_val), 2),
            "p_value": float(chi2_p),
            "cramers_v": round(cramers_v, 4),
        },
        "spearman_correlations": {
            "delay_days_vs_review_score": {"rho": round(float(spearman_delay.statistic), 4), "p_value": float(spearman_delay.pvalue)},
            "actual_delivery_days_vs_review_score": {"rho": round(float(spearman_actual.statistic), 4), "p_value": float(spearman_actual.pvalue)},
            "freight_ratio_vs_review_score": {"rho": round(float(spearman_freight.statistic), 4), "p_value": float(spearman_freight.pvalue)},
            "distance_km_vs_delivery_days": {"rho": round(float(spearman_dist_days.statistic), 4), "p_value": float(spearman_dist_days.pvalue)},
        },
        "kruskal_wallis_regions": {
            "delivery_days_H": round(float(kw_days_stat), 2),
            "delivery_days_p": float(kw_days_p),
            "review_score_H": round(float(kw_rev_stat), 2),
            "review_score_p": float(kw_rev_p),
        },
        "same_vs_cross_state_logistics": {
            "same_state_share_pct": round(float(len(same_state_df) / len(delivered_valid) * 100), 2),
            "same_state_avg_days": round(float(same_state_df["actual_delivery_days"].mean()), 2),
            "cross_state_avg_days": round(float(cross_state_df["actual_delivery_days"].mean()), 2),
            "same_state_late_pct": round(float(same_state_df["is_late_delivery"].mean() * 100), 2),
            "cross_state_late_pct": round(float(cross_state_df["is_late_delivery"].mean() * 100), 2),
            "same_state_avg_freight_ratio_pct": round(float(same_state_df["freight_ratio"].mean() * 100), 2),
            "cross_state_avg_freight_ratio_pct": round(float(cross_state_df["freight_ratio"].mean() * 100), 2),
        },
    }

    output = {
        "kpis": kpis,
        "distributions": distributions,
        "monthly_trend": monthly_records,
        "state_performance": state_perf.round(2).to_dict(orient="records"),
        "region_performance": region_perf.round(2).to_dict(orient="records"),
        "category_performance_top20": cat_perf.head(20).round(2).to_dict(orient="records"),
        "concentration": {
            "total_categories": int(len(cat_perf)),
            "top10_categories_gmv_share_pct": round(cat_top10_share, 2),
            "category_gini": round(cat_gini, 4),
            "total_sellers": int(len(seller_perf)),
            "top20pct_sellers_gmv_share_pct": round(seller_top20_share, 2),
            "seller_gini": round(seller_gini, 4),
            "seller_by_state_top10": seller_by_state.head(10).round(2).to_dict(orient="records"),
        },
        "payment_performance": pay_perf.round(2).to_dict(orient="records"),
        "sla_bucket_performance": sla_perf.round(2).to_dict(orient="records"),
        "statistical_tests": statistical_tests,
    }

    with open(DATASET_DIR / "olist_analytical_metrics.json", "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2, ensure_ascii=False)

    print("Analysis complete. Key KPIs:")
    print(json.dumps(kpis, indent=2))
    print("\nStatistical tests:")
    print(json.dumps(statistical_tests, indent=2))


if __name__ == "__main__":
    main()
