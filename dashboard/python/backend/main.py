"""
Analytical API service serving Olist E-Commerce Revenue & Delivery Performance
metrics from the cleaned and transformed parquet marts in `dataset/`.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

PROJECT_ROOT = Path(__file__).resolve().parents[3]
DATASET_DIR = PROJECT_ROOT / "dataset"

app = FastAPI(
    title="Olist E-Commerce Analytical Service",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load marts once at startup for fast interactive filtering
ORDERS_MART: pd.DataFrame = pd.read_parquet(DATASET_DIR / "olist_orders_mart.parquet")
ITEMS_MART: pd.DataFrame = pd.read_parquet(DATASET_DIR / "olist_items_mart.parquet")
with open(DATASET_DIR / "olist_analytical_metrics.json", "r", encoding="utf-8") as fh:
    BASELINE_METRICS: dict[str, Any] = json.load(fh)

SLA_ORDER = [
    "Early (>=7d)",
    "On-Time (0–6d early)",
    "Slightly Late (1–3d)",
    "Late (4–7d)",
    "Severe Delay (>7d)",
]

SLA_LABELS_ID = {
    "Early (>=7d)": "Lebih Awal (≥7h)",
    "On-Time (0–6d early)": "Tepat Waktu (0–6h)",
    "Slightly Late (1–3d)": "Terlambat 1–3h",
    "Late (4–7d)": "Terlambat 4–7h",
    "Severe Delay (>7d)": "Terlambat >7h",
}

PAYMENT_LABELS_ID = {
    "credit_card": "Kartu Kredit",
    "boleto": "Boleto Bancário",
    "voucher": "Voucher",
    "debit_card": "Kartu Debit",
    "unknown": "Lainnya",
}


def _safe_float(val: Any, digits: int = 2) -> float | None:
    if val is None or (isinstance(val, float) and np.isnan(val)):
        return None
    try:
        f = float(val)
        if np.isnan(f) or np.isinf(f):
            return None
        return round(f, digits)
    except (TypeError, ValueError):
        return None


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/filters")
def get_filters() -> dict[str, Any]:
    months = sorted(ORDERS_MART["purchase_month"].dropna().unique().tolist())
    regions = sorted(ORDERS_MART["customer_region"].dropna().unique().tolist())
    states = sorted(ORDERS_MART["customer_state"].dropna().unique().tolist())
    top_cats = (
        ITEMS_MART.groupby("product_category_english")["price"]
        .sum()
        .sort_values(ascending=False)
        .head(35)
        .index.tolist()
    )
    payment_types = [
        p for p in ORDERS_MART["primary_payment_type"].dropna().unique().tolist() if p != "unknown"
    ]
    statuses = ORDERS_MART["order_status"].value_counts().index.tolist()
    return {
        "months": months,
        "regions": regions,
        "states": states,
        "categories": top_cats,
        "payment_types": payment_types,
        "order_statuses": statuses,
    }


@app.get("/api/dashboard")
def get_dashboard(
    region: str = Query("ALL"),
    state: str = Query("ALL"),
    category: str = Query("ALL"),
    payment_type: str = Query("ALL"),
    order_status: str = Query("delivered"),
    start_month: str = Query("2016-09"),
    end_month: str = Query("2018-10"),
) -> dict[str, Any]:
    if start_month > end_month:
        raise HTTPException(status_code=400, detail="Bulan awal tidak boleh melebihi bulan akhir.")

    ord_df = ORDERS_MART
    itm_df = ITEMS_MART

    mask_ord = (ord_df["purchase_month"] >= start_month) & (ord_df["purchase_month"] <= end_month)
    mask_itm = (itm_df["purchase_month"] >= start_month) & (itm_df["purchase_month"] <= end_month)

    if order_status != "ALL":
        mask_ord = mask_ord & (ord_df["order_status"] == order_status)
        mask_itm = mask_itm & (itm_df["order_status"] == order_status)
    if region != "ALL":
        mask_ord = mask_ord & (ord_df["customer_region"] == region)
        mask_itm = mask_itm & (itm_df["customer_region"] == region)
    if state != "ALL":
        mask_ord = mask_ord & (ord_df["customer_state"] == state)
        mask_itm = mask_itm & (itm_df["customer_state"] == state)
    if payment_type != "ALL":
        mask_ord = mask_ord & (ord_df["primary_payment_type"] == payment_type)
        valid_order_ids = ord_df.loc[mask_ord, "order_id"]
        mask_itm = mask_itm & itm_df["order_id"].isin(valid_order_ids)
    if category != "ALL":
        mask_itm = mask_itm & (itm_df["product_category_english"] == category)
        cat_order_ids = itm_df.loc[mask_itm, "order_id"].unique()
        mask_ord = mask_ord & ord_df["order_id"].isin(cat_order_ids)

    f_ord = ord_df.loc[mask_ord].copy()
    f_itm = itm_df.loc[mask_itm].copy()

    if len(f_ord) == 0:
        return {
            "empty": True,
            "kpis": {},
            "monthly_trend": [],
            "region_performance": [],
            "state_performance": [],
            "sla_performance": [],
            "category_performance": [],
            "payment_performance": [],
            "review_distribution": [],
            "same_vs_cross_state": {},
            "concentration": BASELINE_METRICS["concentration"],
            "statistical_tests": BASELINE_METRICS["statistical_tests"],
            "distributions": BASELINE_METRICS["distributions"],
        }

    # Delivered subset within current filter for SLA/delivery calculations
    del_valid = f_ord[f_ord["has_valid_delivery_date"]]
    del_rev = del_valid[del_valid["review_score"].notna()]

    unique_cust = int(f_ord["customer_unique_id"].nunique())
    repeat_cust = int((f_ord.groupby("customer_unique_id")["order_id"].count() > 1).sum())
    late_series = del_valid["is_late_delivery"].dropna()

    # When category filter is active, show item-level GMV/freight for that category cleanly, else order-level
    if category != "ALL":
        total_gmv = float(f_itm["price"].sum())
        total_freight = float(f_itm["freight_value"].sum())
    else:
        total_gmv = float(f_ord["gmv_price"].fillna(0).sum())
        total_freight = float(f_ord["freight_value"].fillna(0).sum())
    total_gross = total_gmv + total_freight

    kpis = {
        "total_orders": int(len(f_ord)),
        "delivered_orders": int((f_ord["order_status"] == "delivered").sum()),
        "total_items": int(len(f_itm)),
        "total_gmv_brl": round(total_gmv, 2),
        "total_freight_brl": round(total_freight, 2),
        "total_gross_brl": round(total_gross, 2),
        "aov_gross_brl": _safe_float(total_gross / len(f_ord), 2),
        "median_gross_brl": _safe_float(f_ord["order_gross_value"].median(), 2),
        "avg_freight_ratio_pct": _safe_float(f_ord["freight_ratio"].mean() * 100.0, 2),
        "unique_customers": unique_cust,
        "repeat_customers": repeat_cust,
        "repeat_rate_pct": _safe_float((repeat_cust / unique_cust * 100.0) if unique_cust else 0.0, 2),
        "active_sellers": int(f_itm["seller_id"].nunique()),
        "avg_review_score": _safe_float(f_ord["review_score"].mean(), 2),
        "low_review_pct": _safe_float((f_ord["review_score"].dropna() <= 2).mean() * 100.0, 2)
        if f_ord["review_score"].notna().any()
        else None,
        "on_time_rate_pct": _safe_float((late_series == 0).mean() * 100.0, 2) if len(late_series) else None,
        "late_rate_pct": _safe_float((late_series == 1).mean() * 100.0, 2) if len(late_series) else None,
        "late_count": int((late_series == 1).sum()) if len(late_series) else 0,
        "avg_delivery_days": _safe_float(del_valid["actual_delivery_days"].mean(), 2) if len(del_valid) else None,
        "median_delivery_days": _safe_float(del_valid["actual_delivery_days"].median(), 2) if len(del_valid) else None,
        "avg_estimated_days": _safe_float(del_valid["estimated_delivery_days"].mean(), 2) if len(del_valid) else None,
    }

    # Monthly trend
    monthly_df = (
        f_ord.groupby("purchase_month", as_index=False)
        .agg(
            orders_count=("order_id", "count"),
            gmv_brl=("gmv_price", "sum"),
            freight_brl=("freight_value", "sum"),
            gross_brl=("order_gross_value", "sum"),
            avg_review_score=("review_score", "mean"),
            avg_delivery_days=("actual_delivery_days", "mean"),
            late_rate_pct=("is_late_delivery", lambda s: float(s.dropna().mean() * 100.0) if len(s.dropna()) else np.nan),
            is_full_window=("is_full_operating_window", "first"),
        )
        .sort_values("purchase_month")
    )
    monthly_trend = [
        {
            "month": row["purchase_month"],
            "orders_count": int(row["orders_count"]),
            "gmv_brl": _safe_float(row["gmv_brl"], 2) or 0.0,
            "gross_brl": _safe_float(row["gross_brl"], 2) or 0.0,
            "avg_review_score": _safe_float(row["avg_review_score"], 2),
            "avg_delivery_days": _safe_float(row["avg_delivery_days"], 2),
            "late_rate_pct": _safe_float(row["late_rate_pct"], 2) if int(row["orders_count"]) >= 10 else None,
            "is_full_window": bool(row["is_full_window"]),
        }
        for _, row in monthly_df.iterrows()
    ]

    # Region performance
    reg_df = (
        f_ord.groupby("customer_region", as_index=False)
        .agg(
            orders_count=("order_id", "count"),
            gmv_brl=("gmv_price", "sum"),
            avg_freight_ratio_pct=("freight_ratio", lambda s: float(s.dropna().mean() * 100.0) if len(s.dropna()) else np.nan),
            avg_delivery_days=("actual_delivery_days", "mean"),
            late_rate_pct=("is_late_delivery", lambda s: float(s.dropna().mean() * 100.0) if len(s.dropna()) else np.nan),
            avg_review_score=("review_score", "mean"),
            median_distance_km=("seller_customer_distance_km", "median"),
        )
        .sort_values("gmv_brl", ascending=False)
    )
    reg_total_gmv = reg_df["gmv_brl"].sum() or 1.0
    region_performance = [
        {
            "region": row["customer_region"],
            "orders_count": int(row["orders_count"]),
            "gmv_brl": _safe_float(row["gmv_brl"], 2) or 0.0,
            "gmv_share_pct": _safe_float(row["gmv_brl"] / reg_total_gmv * 100.0, 2) or 0.0,
            "avg_freight_ratio_pct": _safe_float(row["avg_freight_ratio_pct"], 2),
            "avg_delivery_days": _safe_float(row["avg_delivery_days"], 2),
            "late_rate_pct": _safe_float(row["late_rate_pct"], 2),
            "avg_review_score": _safe_float(row["avg_review_score"], 2),
            "median_distance_km": _safe_float(row["median_distance_km"], 1),
        }
        for _, row in reg_df.iterrows()
    ]

    # State performance (all states in filter)
    st_df = (
        f_ord.groupby(["customer_state", "customer_region"], as_index=False)
        .agg(
            orders_count=("order_id", "count"),
            gmv_brl=("gmv_price", "sum"),
            gross_brl=("order_gross_value", "sum"),
            aov_gross_brl=("order_gross_value", "mean"),
            avg_freight_ratio_pct=("freight_ratio", lambda s: float(s.dropna().mean() * 100.0) if len(s.dropna()) else np.nan),
            avg_delivery_days=("actual_delivery_days", "mean"),
            late_rate_pct=("is_late_delivery", lambda s: float(s.dropna().mean() * 100.0) if len(s.dropna()) else np.nan),
            avg_review_score=("review_score", "mean"),
            median_distance_km=("seller_customer_distance_km", "median"),
            same_state_pct=("is_same_state", lambda s: float(s.dropna().mean() * 100.0) if len(s.dropna()) else np.nan),
        )
        .sort_values("gmv_brl", ascending=False)
    )
    st_total_gmv = st_df["gmv_brl"].sum() or 1.0
    state_performance = [
        {
            "state": row["customer_state"],
            "region": row["customer_region"],
            "orders_count": int(row["orders_count"]),
            "gmv_brl": _safe_float(row["gmv_brl"], 2) or 0.0,
            "gmv_share_pct": _safe_float(row["gmv_brl"] / st_total_gmv * 100.0, 2) or 0.0,
            "aov_gross_brl": _safe_float(row["aov_gross_brl"], 2),
            "avg_freight_ratio_pct": _safe_float(row["avg_freight_ratio_pct"], 2),
            "avg_delivery_days": _safe_float(row["avg_delivery_days"], 2),
            "late_rate_pct": _safe_float(row["late_rate_pct"], 2),
            "avg_review_score": _safe_float(row["avg_review_score"], 2),
            "median_distance_km": _safe_float(row["median_distance_km"], 1),
            "same_state_pct": _safe_float(row["same_state_pct"], 1),
        }
        for _, row in st_df.iterrows()
    ]

    # SLA bucket performance
    sla_df = (
        del_rev.groupby("delivery_sla_bucket", as_index=False)
        .agg(
            orders_count=("order_id", "count"),
            avg_review_score=("review_score", "mean"),
            low_review_pct=("review_score", lambda s: float((s <= 2).mean() * 100.0)),
            five_star_pct=("review_score", lambda s: float((s == 5).mean() * 100.0)),
            avg_delivery_days=("actual_delivery_days", "mean"),
        )
    )
    sla_total = sla_df["orders_count"].sum() or 1
    sla_map = {row["delivery_sla_bucket"]: row for _, row in sla_df.iterrows()}
    sla_performance = []
    for bucket in SLA_ORDER:
        if bucket in sla_map:
            r = sla_map[bucket]
            sla_performance.append({
                "bucket": bucket,
                "label": SLA_LABELS_ID[bucket],
                "orders_count": int(r["orders_count"]),
                "order_share_pct": _safe_float(r["orders_count"] / sla_total * 100.0, 2),
                "avg_review_score": _safe_float(r["avg_review_score"], 2),
                "low_review_pct": _safe_float(r["low_review_pct"], 2),
                "five_star_pct": _safe_float(r["five_star_pct"], 2),
                "avg_delivery_days": _safe_float(r["avg_delivery_days"], 2),
            })

    # Category Pareto (top 20 from filtered items)
    cat_df = (
        f_itm.groupby("product_category_english", as_index=False)
        .agg(
            items_sold=("order_item_id", "count"),
            orders_count=("order_id", "nunique"),
            gmv_brl=("price", "sum"),
            avg_price_brl=("price", "mean"),
            avg_freight_ratio_pct=("freight_ratio", lambda s: float(s.dropna().mean() * 100.0) if len(s.dropna()) else np.nan),
            avg_review_score=("review_score", "mean"),
            late_rate_pct=("is_late_delivery", lambda s: float(s.dropna().mean() * 100.0) if len(s.dropna()) else np.nan),
        )
        .sort_values("gmv_brl", ascending=False)
    )
    cat_total_gmv = cat_df["gmv_brl"].sum() or 1.0
    cat_df["gmv_share_pct"] = cat_df["gmv_brl"] / cat_total_gmv * 100.0
    cat_df["cum_gmv_share_pct"] = cat_df["gmv_share_pct"].cumsum()
    category_performance = [
        {
            "category": row["product_category_english"],
            "items_sold": int(row["items_sold"]),
            "orders_count": int(row["orders_count"]),
            "gmv_brl": _safe_float(row["gmv_brl"], 2) or 0.0,
            "gmv_share_pct": _safe_float(row["gmv_share_pct"], 2) or 0.0,
            "cum_gmv_share_pct": _safe_float(row["cum_gmv_share_pct"], 2) or 0.0,
            "avg_price_brl": _safe_float(row["avg_price_brl"], 2),
            "avg_freight_ratio_pct": _safe_float(row["avg_freight_ratio_pct"], 2),
            "avg_review_score": _safe_float(row["avg_review_score"], 2),
            "late_rate_pct": _safe_float(row["late_rate_pct"], 2),
        }
        for _, row in cat_df.head(25).iterrows()
    ]

    # Payment breakdown
    pay_df = (
        f_ord.groupby("primary_payment_type", as_index=False)
        .agg(
            orders_count=("order_id", "count"),
            gmv_brl=("gmv_price", "sum"),
            aov_gross_brl=("order_gross_value", "mean"),
            avg_installments=("max_installments", "mean"),
        )
        .sort_values("orders_count", ascending=False)
    )
    pay_total = pay_df["orders_count"].sum() or 1
    payment_performance = [
        {
            "payment_type": row["primary_payment_type"],
            "label": PAYMENT_LABELS_ID.get(row["primary_payment_type"], row["primary_payment_type"]),
            "orders_count": int(row["orders_count"]),
            "order_share_pct": _safe_float(row["orders_count"] / pay_total * 100.0, 2) or 0.0,
            "gmv_brl": _safe_float(row["gmv_brl"], 2) or 0.0,
            "aov_gross_brl": _safe_float(row["aov_gross_brl"], 2),
            "avg_installments": _safe_float(row["avg_installments"], 2),
        }
        for _, row in pay_df.iterrows()
        if row["primary_payment_type"] != "unknown"
    ]

    # Review score distribution
    rev_counts = f_ord["review_score"].dropna().astype(int).value_counts().sort_index()
    rev_total = int(rev_counts.sum()) or 1
    review_distribution = [
        {
            "score": int(score),
            "label": f"{int(score)} Bintang",
            "count": int(cnt),
            "share_pct": round(float(cnt / rev_total * 100.0), 2),
        }
        for score, cnt in rev_counts.items()
    ]

    # Same-state vs cross-state summary
    same_df = del_valid[del_valid["is_same_state"] == True]
    cross_df = del_valid[del_valid["is_same_state"] == False]
    same_vs_cross = {
        "same_state_share_pct": _safe_float((len(same_df) / len(del_valid) * 100.0) if len(del_valid) else None, 2),
        "same_state_avg_days": _safe_float(same_df["actual_delivery_days"].mean(), 2) if len(same_df) else None,
        "cross_state_avg_days": _safe_float(cross_df["actual_delivery_days"].mean(), 2) if len(cross_df) else None,
        "same_state_late_pct": _safe_float(same_df["is_late_delivery"].mean() * 100.0, 2) if len(same_df) else None,
        "cross_state_late_pct": _safe_float(cross_df["is_late_delivery"].mean() * 100.0, 2) if len(cross_df) else None,
        "same_state_freight_ratio_pct": _safe_float(same_df["freight_ratio"].mean() * 100.0, 2) if len(same_df) else None,
        "cross_state_freight_ratio_pct": _safe_float(cross_df["freight_ratio"].mean() * 100.0, 2) if len(cross_df) else None,
    }

    return {
        "empty": False,
        "kpis": kpis,
        "monthly_trend": monthly_trend,
        "region_performance": region_performance,
        "state_performance": state_performance,
        "sla_performance": sla_performance,
        "category_performance": category_performance,
        "payment_performance": payment_performance,
        "review_distribution": review_distribution,
        "same_vs_cross_state": same_vs_cross,
        "concentration": BASELINE_METRICS["concentration"],
        "statistical_tests": BASELINE_METRICS["statistical_tests"],
        "distributions": BASELINE_METRICS["distributions"],
    }
