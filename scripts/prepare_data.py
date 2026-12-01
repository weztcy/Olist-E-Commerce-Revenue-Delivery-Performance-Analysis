"""
Data Profiling, Cleaning, and Transformation Pipeline (Stages 2–5)
for Olist E-Commerce Revenue & Delivery Performance Analysis.

Reads the 9 raw CSV files from `dataset/` without modifying them, performs
profiling & quality assessment, applies documented cleaning rules, builds
cleaned parquet tables plus order-grain and item-grain analytical marts,
and exports machine-readable audit metrics to `dataset/olist_preparation_audit.json`.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATASET_DIR = PROJECT_ROOT / "dataset"

BRAZIL_LAT_MIN, BRAZIL_LAT_MAX = -35.0, 6.0
BRAZIL_LNG_MIN, BRAZIL_LNG_MAX = -75.0, -32.0

BRAZIL_REGIONS: dict[str, str] = {
    "SP": "Sudeste", "RJ": "Sudeste", "MG": "Sudeste", "ES": "Sudeste",
    "PR": "Sul", "SC": "Sul", "RS": "Sul",
    "BA": "Nordeste", "PE": "Nordeste", "CE": "Nordeste", "MA": "Nordeste",
    "PB": "Nordeste", "RN": "Nordeste", "AL": "Nordeste", "PI": "Nordeste", "SE": "Nordeste",
    "DF": "Centro-Oeste", "GO": "Centro-Oeste", "MT": "Centro-Oeste", "MS": "Centro-Oeste",
    "PA": "Norte", "AM": "Norte", "RO": "Norte", "TO": "Norte", "AC": "Norte", "AP": "Norte", "RR": "Norte",
}

EXTRA_CATEGORY_TRANSLATIONS: dict[str, str] = {
    "pc_gamer": "pc_gamer",
    "portateis_cozinha_e_preparadores_de_alimentos": "small_appliances_kitchen_food_processors",
}


def haversine_km(lat1: pd.Series, lon1: pd.Series, lat2: pd.Series, lon2: pd.Series) -> pd.Series:
    """Calculate great-circle distance in kilometers between two lat/lon series."""
    r = 6371.0
    lat1_r, lon1_r = np.radians(lat1), np.radians(lon1)
    lat2_r, lon2_r = np.radians(lat2), np.radians(lon2)
    dlat = lat2_r - lat1_r
    dlon = lon2_r - lon1_r
    a = np.sin(dlat / 2.0) ** 2 + np.cos(lat1_r) * np.cos(lat2_r) * np.sin(dlon / 2.0) ** 2
    return 2.0 * r * np.arcsin(np.sqrt(np.clip(a, 0.0, 1.0)))


def load_raw_tables() -> dict[str, pd.DataFrame]:
    """Load all 9 raw Olist CSV datasets preserving original values."""
    orders = pd.read_csv(
        DATASET_DIR / "olist_orders_dataset.csv",
        parse_dates=[
            "order_purchase_timestamp",
            "order_approved_at",
            "order_delivered_carrier_date",
            "order_delivered_customer_date",
            "order_estimated_delivery_date",
        ],
    )
    items = pd.read_csv(
        DATASET_DIR / "olist_order_items_dataset.csv",
        parse_dates=["shipping_limit_date"],
    )
    payments = pd.read_csv(DATASET_DIR / "olist_order_payments_dataset.csv")
    reviews = pd.read_csv(
        DATASET_DIR / "olist_order_reviews_dataset.csv",
        parse_dates=["review_creation_date", "review_answer_timestamp"],
    )
    customers = pd.read_csv(DATASET_DIR / "olist_customers_dataset.csv")
    products = pd.read_csv(DATASET_DIR / "olist_products_dataset.csv")
    sellers = pd.read_csv(DATASET_DIR / "olist_sellers_dataset.csv")
    geo = pd.read_csv(DATASET_DIR / "olist_geolocation_dataset.csv")
    translation = pd.read_csv(DATASET_DIR / "product_category_name_translation.csv", encoding="utf-8-sig")
    return {
        "orders": orders,
        "items": items,
        "payments": payments,
        "reviews": reviews,
        "customers": customers,
        "products": products,
        "sellers": sellers,
        "geo": geo,
        "translation": translation,
    }


def profile_raw_tables(raw: dict[str, pd.DataFrame]) -> dict[str, Any]:
    """Generate comprehensive profiling and quality metrics before cleaning."""
    table_stats: dict[str, Any] = {}
    for name, df in raw.items():
        nulls = {col: int(cnt) for col, cnt in df.isna().sum().items() if cnt > 0}
        table_stats[name] = {
            "rows": int(len(df)),
            "cols": int(df.shape[1]),
            "columns": list(df.columns),
            "exact_duplicates": int(df.duplicated().sum()),
            "null_counts": nulls,
        }

    orders = raw["orders"]
    items = raw["items"]
    payments = raw["payments"]
    reviews = raw["reviews"]
    products = raw["products"]
    geo = raw["geo"]
    translation = raw["translation"]

    unmapped_cats = sorted(
        list(set(products["product_category_name"].dropna()) - set(translation["product_category_name"]))
    )

    quality_checks = {
        "orders_unique_order_id": int(orders["order_id"].nunique()),
        "orders_unique_customer_id": int(orders["customer_id"].nunique()),
        "customers_unique_customer_unique_id": int(raw["customers"]["customer_unique_id"].nunique()),
        "orders_without_items": int((~orders["order_id"].isin(items["order_id"])).sum()),
        "orders_without_payments": int((~orders["order_id"].isin(payments["order_id"])).sum()),
        "orders_without_reviews": int((~orders["order_id"].isin(reviews["order_id"])).sum()),
        "reviews_duplicate_order_id_rows": int(len(reviews) - reviews["order_id"].nunique()),
        "reviews_duplicate_review_id_rows": int(len(reviews) - reviews["review_id"].nunique()),
        "orders_delivered_missing_date": int(
            ((orders["order_status"] == "delivered") & orders["order_delivered_customer_date"].isna()).sum()
        ),
        "orders_nondelivered_with_date": int(
            ((orders["order_status"] != "delivered") & orders["order_delivered_customer_date"].notna()).sum()
        ),
        "orders_carrier_before_approved": int(
            (orders["order_delivered_carrier_date"] < orders["order_approved_at"]).sum()
        ),
        "orders_carrier_before_purchase": int(
            (orders["order_delivered_carrier_date"] < orders["order_purchase_timestamp"]).sum()
        ),
        "orders_delivered_before_carrier": int(
            (orders["order_delivered_customer_date"] < orders["order_delivered_carrier_date"]).sum()
        ),
        "orders_delivered_before_purchase": int(
            (orders["order_delivered_customer_date"] < orders["order_purchase_timestamp"]).sum()
        ),
        "payments_zero_or_negative_value": int((payments["payment_value"] <= 0).sum()),
        "payments_zero_installments": int((payments["payment_installments"] == 0).sum()),
        "payments_not_defined_type": int((payments["payment_type"] == "not_defined").sum()),
        "items_zero_freight": int((items["freight_value"] == 0).sum()),
        "items_nonpositive_price": int((items["price"] <= 0).sum()),
        "products_missing_category": int(products["product_category_name"].isna().sum()),
        "products_zero_weight_g": int((products["product_weight_g"] == 0).sum()),
        "unmapped_product_categories": unmapped_cats,
        "geo_exact_duplicates": int(geo.duplicated().sum()),
        "geo_outside_brazil_bbox": int(
            (
                (geo["geolocation_lat"] < BRAZIL_LAT_MIN)
                | (geo["geolocation_lat"] > BRAZIL_LAT_MAX)
                | (geo["geolocation_lng"] < BRAZIL_LNG_MIN)
                | (geo["geolocation_lng"] > BRAZIL_LNG_MAX)
            ).sum()
        ),
        "order_status_distribution": {str(k): int(v) for k, v in orders["order_status"].value_counts().items()},
        "purchase_date_min": str(orders["order_purchase_timestamp"].min()),
        "purchase_date_max": str(orders["order_purchase_timestamp"].max()),
    }

    return {"tables": table_stats, "quality_checks": quality_checks}


def clean_tables(raw: dict[str, pd.DataFrame]) -> tuple[dict[str, pd.DataFrame], dict[str, Any]]:
    """Apply transparent, non-destructive cleaning rules and track affected row counts."""
    cleaning_log: list[dict[str, Any]] = []

    # 1. Orders cleaning (preserve all 99,441 rows, add quality flags for anomalies)
    orders = raw["orders"].copy()
    orders["is_delivered"] = orders["order_status"] == "delivered"
    orders["has_valid_delivery_date"] = (
        orders["is_delivered"]
        & orders["order_delivered_customer_date"].notna()
        & (orders["order_delivered_customer_date"] >= orders["order_purchase_timestamp"])
    )
    orders["flag_delivered_missing_date"] = orders["is_delivered"] & orders["order_delivered_customer_date"].isna()
    orders["flag_nondelivered_with_date"] = (~orders["is_delivered"]) & orders["order_delivered_customer_date"].notna()
    orders["flag_delivered_before_carrier"] = (
        orders["order_delivered_customer_date"].notna()
        & orders["order_delivered_carrier_date"].notna()
        & (orders["order_delivered_customer_date"] < orders["order_delivered_carrier_date"])
    )
    orders["flag_carrier_before_purchase"] = (
        orders["order_delivered_carrier_date"].notna()
        & (orders["order_delivered_carrier_date"] < orders["order_purchase_timestamp"])
    )
    cleaning_log.append({
        "table": "orders",
        "action": "Flag timestamp anomalies without dropping orders",
        "affected_rows": int(
            (
                orders["flag_delivered_missing_date"]
                | orders["flag_nondelivered_with_date"]
                | orders["flag_delivered_before_carrier"]
                | orders["flag_carrier_before_purchase"]
            ).sum()
        ),
        "rationale": "Mempertahankan seluruh 99.441 pesanan agar metrik GMV dan status pembatalan tetap akurat, sambil menandai inkonsistensi logistik agar kalkulasi SLA hanya menggunakan pesanan terkirim yang memiliki tanggal valid.",
    })

    # 2. Products & category translation cleaning
    products = raw["products"].copy()
    products = products.rename(columns={
        "product_name_lenght": "product_name_length",
        "product_description_lenght": "product_description_length",
    })
    trans = raw["translation"].copy()
    trans_map = dict(zip(trans["product_category_name"], trans["product_category_name_english"]))
    trans_map.update(EXTRA_CATEGORY_TRANSLATIONS)

    missing_cat_cnt = int(products["product_category_name"].isna().sum())
    products["product_category_name"] = products["product_category_name"].fillna("uncategorized")
    products["product_category_english"] = (
        products["product_category_name"]
        .map(trans_map)
        .fillna(products["product_category_name"])
    )
    products.loc[products["product_category_name"] == "uncategorized", "product_category_english"] = "uncategorized"
    products["flag_missing_category_meta"] = products["product_name_length"].isna()
    products["flag_zero_or_missing_weight"] = products["product_weight_g"].isna() | (products["product_weight_g"] <= 0)
    cleaning_log.append({
        "table": "products",
        "action": "Standardize typo column names, fill missing categories as 'uncategorized', map 2 missing Portuguese categories",
        "affected_rows": missing_cat_cnt + int((raw["products"]["product_category_name"].isin(EXTRA_CATEGORY_TRANSLATIONS)).sum()),
        "rationale": "Memperbaiki typo 'lenght' menjadi 'length', menjaga 610 produk tanpa kategori tetap terhitung sebagai 'uncategorized', dan menerjemahkan 'pc_gamer' serta 'portateis_cozinha_e_preparadores_de_alimentos'.",
    })

    # 3. Reviews deduplication at order_id grain (keep latest review_answer_timestamp / review_creation_date)
    reviews_raw = raw["reviews"].copy()
    reviews_dedup = (
        reviews_raw.sort_values(["review_answer_timestamp", "review_creation_date", "review_id"])
        .drop_duplicates(subset=["order_id"], keep="last")
        .reset_index(drop=True)
    )
    cleaning_log.append({
        "table": "order_reviews",
        "action": "Deduplicate multiple reviews per order_id keeping latest response",
        "affected_rows": int(len(reviews_raw) - len(reviews_dedup)),
        "rationale": "551 pesanan memiliki lebih dari satu review; agregasi ke grain order_id mengambil review terbaru agar join ke tabel pesanan bersifat 1:1 dan tidak menggandakan nilai GMV.",
    })

    # 4. Payments cleaning
    payments = raw["payments"].copy()
    zero_pay_cnt = int((payments["payment_value"] <= 0).sum())
    not_def_cnt = int((payments["payment_type"] == "not_defined").sum())
    zero_inst_cnt = int((payments["payment_installments"] == 0).sum())
    payments["flag_zero_payment"] = payments["payment_value"] <= 0
    payments["flag_zero_installments"] = payments["payment_installments"] == 0
    payments.loc[payments["payment_type"] == "not_defined", "payment_type"] = "unknown"
    cleaning_log.append({
        "table": "order_payments",
        "action": "Normalize 'not_defined' payment_type to 'unknown' and flag zero-value/zero-installment rows",
        "affected_rows": zero_pay_cnt + not_def_cnt + zero_inst_cnt,
        "rationale": "Baris bernilai 0 dan cicilan 0 biasanya berasal dari voucher atau pembatalan parsial; dipertahankan dengan flag agar total rekonsiliasi pembayaran tetap utuh.",
    })

    # 5. Geolocation cleaning: filter Brazil bounding box + aggregate to zip_code_prefix median lat/lng
    geo_raw = raw["geo"].copy()
    in_bbox = (
        (geo_raw["geolocation_lat"].between(BRAZIL_LAT_MIN, BRAZIL_LAT_MAX))
        & (geo_raw["geolocation_lng"].between(BRAZIL_LNG_MIN, BRAZIL_LNG_MAX))
    )
    outside_cnt = int((~in_bbox).sum())
    geo_valid = geo_raw[in_bbox].drop_duplicates()
    geo_zip = (
        geo_valid.groupby("geolocation_zip_code_prefix", as_index=False)
        .agg(
            zip_lat=("geolocation_lat", "median"),
            zip_lng=("geolocation_lng", "median"),
            zip_city=("geolocation_city", lambda s: s.mode().iloc[0] if not s.mode().empty else s.iloc[0]),
            zip_state=("geolocation_state", lambda s: s.mode().iloc[0] if not s.mode().empty else s.iloc[0]),
            geo_point_count=("geolocation_lat", "count"),
        )
    )
    cleaning_log.append({
        "table": "geolocation",
        "action": "Remove coordinates outside Brazil bounding box, drop exact duplicates, aggregate to zip_code_prefix median",
        "affected_rows": int(len(geo_raw) - len(geo_zip)),
        "rationale": f"Menghapus {outside_cnt} koordinat di luar Brasil dan 261.831 duplikat persis, lalu mengagregasi 1.000.163 baris menjadi {len(geo_zip):,} kode pos unik menggunakan median lat/lng yang tahan outlier.",
    })

    # 6. Order items & customers & sellers (trim strings, add region)
    items = raw["items"].copy()
    items["item_total_value"] = items["price"] + items["freight_value"]
    items["freight_ratio"] = np.where(items["item_total_value"] > 0, items["freight_value"] / items["item_total_value"], np.nan)

    customers = raw["customers"].copy()
    customers["customer_city_clean"] = customers["customer_city"].str.strip().str.title()
    customers["customer_region"] = customers["customer_state"].map(BRAZIL_REGIONS).fillna("Lainnya")

    sellers = raw["sellers"].copy()
    sellers["seller_city_clean"] = sellers["seller_city"].str.strip().str.title()
    sellers["seller_region"] = sellers["seller_state"].map(BRAZIL_REGIONS).fillna("Lainnya")

    cleaned = {
        "orders": orders,
        "items": items,
        "payments": payments,
        "reviews": reviews_dedup,
        "customers": customers,
        "products": products,
        "sellers": sellers,
        "geo_zip": geo_zip,
    }
    return cleaned, {"cleaning_log": cleaning_log}


def build_analytical_marts(cleaned: dict[str, pd.DataFrame]) -> tuple[pd.DataFrame, pd.DataFrame]:
    """Construct transformed order-grain and item-grain analytical marts."""
    orders = cleaned["orders"].copy()
    items = cleaned["items"].copy()
    payments = cleaned["payments"].copy()
    reviews = cleaned["reviews"].copy()
    customers = cleaned["customers"].copy()
    products = cleaned["products"].copy()
    sellers = cleaned["sellers"].copy()
    geo_zip = cleaned["geo_zip"].copy()

    # Customer order count & repeat customer flag on customer_unique_id
    orders_cust = orders.merge(customers, on="customer_id", how="left")
    cust_freq = (
        orders_cust.groupby("customer_unique_id", as_index=False)["order_id"]
        .count()
        .rename(columns={"order_id": "customer_total_orders"})
    )
    orders_cust = orders_cust.merge(cust_freq, on="customer_unique_id", how="left")
    orders_cust["is_repeat_customer"] = orders_cust["customer_total_orders"] > 1

    # Order sequence per customer_unique_id
    orders_cust = orders_cust.sort_values(["customer_unique_id", "order_purchase_timestamp", "order_id"])
    orders_cust["customer_order_seq"] = orders_cust.groupby("customer_unique_id").cumcount() + 1

    # Aggregate items to order grain
    items_enriched = (
        items.merge(
            products[["product_id", "product_category_name", "product_category_english", "product_weight_g", "product_photos_qty"]],
            on="product_id",
            how="left",
        )
        .merge(
            sellers[["seller_id", "seller_zip_code_prefix", "seller_city_clean", "seller_state", "seller_region"]],
            on="seller_id",
            how="left",
        )
    )
    items_agg = (
        items_enriched.groupby("order_id", as_index=False)
        .agg(
            item_count=("order_item_id", "count"),
            unique_product_count=("product_id", "nunique"),
            unique_seller_count=("seller_id", "nunique"),
            gmv_price=("price", "sum"),
            freight_value=("freight_value", "sum"),
            order_gross_value=("item_total_value", "sum"),
            primary_category_english=("product_category_english", "first"),
            primary_seller_id=("seller_id", "first"),
            primary_seller_state=("seller_state", "first"),
            primary_seller_region=("seller_region", "first"),
            primary_seller_zip=("seller_zip_code_prefix", "first"),
            total_weight_g=("product_weight_g", "sum"),
        )
    )

    # Aggregate payments to order grain
    payments_sorted = payments.sort_values(["order_id", "payment_value", "payment_sequential"], ascending=[True, False, True])
    payments_agg = (
        payments_sorted.groupby("order_id", as_index=False)
        .agg(
            payment_value=("payment_value", "sum"),
            payment_count=("payment_sequential", "count"),
            primary_payment_type=("payment_type", "first"),
            max_installments=("payment_installments", "max"),
        )
    )

    # Assemble order-grain mart
    orders_mart = (
        orders_cust.merge(items_agg, on="order_id", how="left")
        .merge(payments_agg, on="order_id", how="left")
        .merge(
            reviews[["order_id", "review_id", "review_score", "review_comment_title", "review_comment_message", "review_creation_date"]],
            on="order_id",
            how="left",
        )
    )
    orders_mart["has_review_comment"] = orders_mart["review_comment_message"].notna()

    # Merge customer & primary seller geolocation for Haversine distance
    orders_mart = orders_mart.merge(
        geo_zip[["geolocation_zip_code_prefix", "zip_lat", "zip_lng"]].rename(
            columns={"geolocation_zip_code_prefix": "customer_zip_code_prefix", "zip_lat": "cust_lat", "zip_lng": "cust_lng"}
        ),
        on="customer_zip_code_prefix",
        how="left",
    )
    orders_mart = orders_mart.merge(
        geo_zip[["geolocation_zip_code_prefix", "zip_lat", "zip_lng"]].rename(
            columns={"geolocation_zip_code_prefix": "primary_seller_zip", "zip_lat": "seller_lat", "zip_lng": "seller_lng"}
        ),
        on="primary_seller_zip",
        how="left",
    )
    orders_mart["seller_customer_distance_km"] = haversine_km(
        orders_mart["seller_lat"],
        orders_mart["seller_lng"],
        orders_mart["cust_lat"],
        orders_mart["cust_lng"],
    )
    orders_mart["is_same_state"] = orders_mart["customer_state"] == orders_mart["primary_seller_state"]

    # Time features & Delivery SLA features
    orders_mart["purchase_year"] = orders_mart["order_purchase_timestamp"].dt.year
    orders_mart["purchase_month"] = orders_mart["order_purchase_timestamp"].dt.to_period("M").astype(str)
    orders_mart["purchase_dayofweek"] = orders_mart["order_purchase_timestamp"].dt.day_name()
    orders_mart["purchase_hour"] = orders_mart["order_purchase_timestamp"].dt.hour
    orders_mart["is_full_operating_window"] = orders_mart["purchase_month"].between("2017-01", "2018-08")

    valid_del = orders_mart["has_valid_delivery_date"]
    orders_mart["approval_hours"] = (
        (orders_mart["order_approved_at"] - orders_mart["order_purchase_timestamp"]).dt.total_seconds() / 3600.0
    )
    orders_mart["actual_delivery_days"] = np.where(
        valid_del,
        (orders_mart["order_delivered_customer_date"] - orders_mart["order_purchase_timestamp"]).dt.total_seconds() / 86400.0,
        np.nan,
    )
    orders_mart["carrier_handover_days"] = np.where(
        valid_del & orders_mart["order_delivered_carrier_date"].notna(),
        (orders_mart["order_delivered_carrier_date"] - orders_mart["order_purchase_timestamp"]).dt.total_seconds() / 86400.0,
        np.nan,
    )
    orders_mart["transit_days"] = np.where(
        valid_del & orders_mart["order_delivered_carrier_date"].notna() & (~orders_mart["flag_delivered_before_carrier"]),
        (orders_mart["order_delivered_customer_date"] - orders_mart["order_delivered_carrier_date"]).dt.total_seconds() / 86400.0,
        np.nan,
    )
    orders_mart["estimated_delivery_days"] = (
        (orders_mart["order_estimated_delivery_date"] - orders_mart["order_purchase_timestamp"]).dt.total_seconds() / 86400.0
    )
    # Calendar-day delay because estimated_delivery_date is midnight 00:00:00
    orders_mart["delivery_delay_days"] = np.where(
        valid_del,
        (
            orders_mart["order_delivered_customer_date"].dt.normalize()
            - orders_mart["order_estimated_delivery_date"].dt.normalize()
        ).dt.days,
        np.nan,
    )
    orders_mart["is_late_delivery"] = np.where(
        valid_del,
        orders_mart["delivery_delay_days"] > 0,
        np.nan,
    )
    orders_mart["delivery_sla_bucket"] = np.select(
        [
            ~valid_del,
            orders_mart["delivery_delay_days"] <= -7,
            orders_mart["delivery_delay_days"].between(-6, 0),
            orders_mart["delivery_delay_days"].between(1, 3),
            orders_mart["delivery_delay_days"].between(4, 7),
            orders_mart["delivery_delay_days"] > 7,
        ],
        [
            "Not Delivered / Invalid",
            "Early (>=7d)",
            "On-Time (0–6d early)",
            "Slightly Late (1–3d)",
            "Late (4–7d)",
            "Severe Delay (>7d)",
        ],
        default="Not Delivered / Invalid",
    )
    orders_mart["freight_ratio"] = np.where(
        orders_mart["order_gross_value"] > 0,
        orders_mart["freight_value"] / orders_mart["order_gross_value"],
        np.nan,
    )
    orders_mart["is_low_review"] = np.where(
        orders_mart["review_score"].notna(),
        orders_mart["review_score"] <= 2,
        np.nan,
    )

    # Item-grain mart for category & seller drill-down
    items_mart = items_enriched.merge(
        orders_mart[
            [
                "order_id",
                "order_status",
                "is_delivered",
                "has_valid_delivery_date",
                "order_purchase_timestamp",
                "purchase_year",
                "purchase_month",
                "is_full_operating_window",
                "customer_unique_id",
                "customer_state",
                "customer_region",
                "review_score",
                "actual_delivery_days",
                "delivery_delay_days",
                "is_late_delivery",
                "delivery_sla_bucket",
            ]
        ],
        on="order_id",
        how="left",
    )
    items_mart["is_same_state"] = items_mart["customer_state"] == items_mart["seller_state"]

    return orders_mart, items_mart


def main() -> None:
    print("Loading raw CSV files from dataset/...")
    raw = load_raw_tables()
    profiling = profile_raw_tables(raw)

    print("Cleaning tables...")
    cleaned, clean_meta = clean_tables(raw)

    print("Building analytical marts...")
    orders_mart, items_mart = build_analytical_marts(cleaned)

    # Save cleaned & transformed parquet derivatives
    cleaned["orders"].to_parquet(DATASET_DIR / "olist_orders_cleaned.parquet", index=False)
    cleaned["items"].to_parquet(DATASET_DIR / "olist_order_items_cleaned.parquet", index=False)
    cleaned["payments"].to_parquet(DATASET_DIR / "olist_order_payments_cleaned.parquet", index=False)
    cleaned["reviews"].to_parquet(DATASET_DIR / "olist_order_reviews_cleaned.parquet", index=False)
    cleaned["products"].to_parquet(DATASET_DIR / "olist_products_cleaned.parquet", index=False)
    cleaned["geo_zip"].to_parquet(DATASET_DIR / "olist_geolocation_zip_cleaned.parquet", index=False)
    orders_mart.to_parquet(DATASET_DIR / "olist_orders_mart.parquet", index=False)
    items_mart.to_parquet(DATASET_DIR / "olist_items_mart.parquet", index=False)

    # Reconciliation checks against raw CSVs
    raw_gmv = float(raw["items"]["price"].sum())
    raw_freight = float(raw["items"]["freight_value"].sum())
    raw_pay = float(raw["payments"]["payment_value"].sum())
    mart_gmv = float(orders_mart["gmv_price"].sum())
    mart_freight = float(orders_mart["freight_value"].sum())
    mart_pay = float(orders_mart["payment_value"].sum())

    reconciliation = {
        "raw_orders_count": int(len(raw["orders"])),
        "mart_orders_count": int(len(orders_mart)),
        "raw_items_count": int(len(raw["items"])),
        "mart_items_count": int(len(items_mart)),
        "raw_gmv_price": round(raw_gmv, 2),
        "mart_gmv_price": round(mart_gmv, 2),
        "gmv_diff": round(abs(raw_gmv - mart_gmv), 6),
        "raw_freight_value": round(raw_freight, 2),
        "mart_freight_value": round(mart_freight, 2),
        "freight_diff": round(abs(raw_freight - mart_freight), 6),
        "raw_payment_value": round(raw_pay, 2),
        "mart_payment_value": round(mart_pay, 2),
        "payment_diff": round(abs(raw_pay - mart_pay), 6),
    }

    audit = {
        "profiling": profiling,
        "cleaning": clean_meta,
        "marts": {
            "orders_mart_shape": list(orders_mart.shape),
            "items_mart_shape": list(items_mart.shape),
            "valid_distance_coverage_pct": round(float(orders_mart["seller_customer_distance_km"].notna().mean() * 100), 2),
        },
        "reconciliation": reconciliation,
    }
    with open(DATASET_DIR / "olist_preparation_audit.json", "w", encoding="utf-8") as f:
        json.dump(audit, f, indent=2, ensure_ascii=False)

    print("Preparation complete. Reconciliation:")
    print(json.dumps(reconciliation, indent=2))


if __name__ == "__main__":
    main()
