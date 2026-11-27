export interface FilterOptions {
  months: string[];
  regions: string[];
  states: string[];
  categories: string[];
  payment_types: string[];
  order_statuses: string[];
}

export interface DashboardKPIs {
  total_orders: number;
  delivered_orders: number;
  total_items: number;
  total_gmv_brl: number;
  total_freight_brl: number;
  total_gross_brl: number;
  aov_gross_brl: number | null;
  median_gross_brl: number | null;
  avg_freight_ratio_pct: number | null;
  unique_customers: number;
  repeat_customers: number;
  repeat_rate_pct: number | null;
  active_sellers: number;
  avg_review_score: number | null;
  low_review_pct: number | null;
  on_time_rate_pct: number | null;
  late_rate_pct: number | null;
  late_count: number;
  avg_delivery_days: number | null;
  median_delivery_days: number | null;
  avg_estimated_days: number | null;
}

export interface MonthlyPoint {
  month: string;
  orders_count: number;
  gmv_brl: number;
  gross_brl: number;
  avg_review_score: number | null;
  avg_delivery_days: number | null;
  late_rate_pct: number | null;
  is_full_window: boolean;
}

export interface RegionPoint {
  region: string;
  orders_count: number;
  gmv_brl: number;
  gmv_share_pct: number;
  avg_freight_ratio_pct: number | null;
  avg_delivery_days: number | null;
  late_rate_pct: number | null;
  avg_review_score: number | null;
  median_distance_km: number | null;
}

export interface StatePoint {
  state: string;
  region: string;
  orders_count: number;
  gmv_brl: number;
  gmv_share_pct: number;
  aov_gross_brl: number | null;
  avg_freight_ratio_pct: number | null;
  avg_delivery_days: number | null;
  late_rate_pct: number | null;
  avg_review_score: number | null;
  median_distance_km: number | null;
  same_state_pct: number | null;
}

export interface SLABucketPoint {
  bucket: string;
  label: string;
  orders_count: number;
  order_share_pct: number | null;
  avg_review_score: number | null;
  low_review_pct: number | null;
  five_star_pct: number | null;
  avg_delivery_days: number | null;
}

export interface CategoryPoint {
  category: string;
  items_sold: number;
  orders_count: number;
  gmv_brl: number;
  gmv_share_pct: number;
  cum_gmv_share_pct: number;
  avg_price_brl: number | null;
  avg_freight_ratio_pct: number | null;
  avg_review_score: number | null;
  late_rate_pct: number | null;
}

export interface PaymentPoint {
  payment_type: string;
  label: string;
  orders_count: number;
  order_share_pct: number;
  gmv_brl: number;
  aov_gross_brl: number | null;
  avg_installments: number | null;
}

export interface ReviewDistPoint {
  score: number;
  label: string;
  count: number;
  share_pct: number;
}

export interface SameVsCrossState {
  same_state_share_pct: number | null;
  same_state_avg_days: number | null;
  cross_state_avg_days: number | null;
  same_state_late_pct: number | null;
  cross_state_late_pct: number | null;
  same_state_freight_ratio_pct: number | null;
  cross_state_freight_ratio_pct: number | null;
}

export interface DashboardResponse {
  empty: boolean;
  kpis: DashboardKPIs;
  monthly_trend: MonthlyPoint[];
  region_performance: RegionPoint[];
  state_performance: StatePoint[];
  sla_performance: SLABucketPoint[];
  category_performance: CategoryPoint[];
  payment_performance: PaymentPoint[];
  review_distribution: ReviewDistPoint[];
  same_vs_cross_state: SameVsCrossState;
  concentration: {
    total_categories: number;
    top10_categories_gmv_share_pct: number;
    category_gini: number;
    total_sellers: number;
    top20pct_sellers_gmv_share_pct: number;
    seller_gini: number;
    seller_by_state_top10: {
      seller_state: string;
      sellers_count: number;
      gmv_brl: number;
      gmv_share_pct: number;
    }[];
  };
  statistical_tests: {
    mann_whitney_ontime_vs_late_review: {
      n_ontime: number;
      n_late: number;
      ontime_mean_review: number;
      late_mean_review: number;
      ontime_median_review: number;
      late_median_review: number;
      abs_rank_biserial_r: number;
    };
    chi_square_late_vs_low_review: {
      ontime_low_review_pct: number;
      late_low_review_pct: number;
      relative_risk_ratio: number;
      chi2_statistic: number;
      cramers_v: number;
    };
    spearman_correlations: {
      delay_days_vs_review_score: { rho: number };
      actual_delivery_days_vs_review_score: { rho: number };
      freight_ratio_vs_review_score: { rho: number };
      distance_km_vs_delivery_days: { rho: number };
    };
    kruskal_wallis_regions: {
      delivery_days_H: number;
      review_score_H: number;
    };
  };
  distributions: {
    order_gross_value_delivered: Record<string, number>;
    actual_delivery_days: Record<string, number>;
    freight_ratio_delivered: Record<string, number>;
  };
}
