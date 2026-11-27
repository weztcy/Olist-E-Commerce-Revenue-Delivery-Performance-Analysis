"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  BarChart3,
  Box,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  Filter,
  Globe2,
  Layers,
  Lightbulb,
  MapPin,
  PackageCheck,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Table2,
  TrendingUp,
} from "lucide-react";
import {
  CategoryParetoChart,
  MonthlyTrendChart,
  RegionComparisonChart,
  ReviewDistributionChart,
  SlaImpactChart,
  TopStatesChart,
} from "../components/DashboardCharts";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_LABELS,
  formatBRL,
  formatCategoryLabel,
  formatCompactBRL,
  formatDec,
  formatInt,
  formatPct,
} from "../lib/formatters";
import type { DashboardResponse, FilterOptions } from "../types/dashboard";

const NAV_ITEMS = [
  { id: "ringkasan", label: "Ringkasan Eksekutif", icon: Activity },
  { id: "tren", label: "Tren & Ulasan", icon: TrendingUp },
  { id: "wilayah", label: "Geografi & Logistik", icon: Globe2 },
  { id: "sla", label: "Dampak SLA & Statistik", icon: Clock },
  { id: "kategori", label: "Kategori & Penjual", icon: Layers },
  { id: "tabel", label: "Tabel Rincian", icon: Table2 },
  { id: "insight", label: "Insight & Rekomendasi", icon: Lightbulb },
];

export default function DashboardPage() {
  const [filtersMeta, setFiltersMeta] = useState<FilterOptions | null>(null);
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [region, setRegion] = useState<string>("ALL");
  const [stateCode, setStateCode] = useState<string>("ALL");
  const [category, setCategory] = useState<string>("ALL");
  const [paymentType, setPaymentType] = useState<string>("ALL");
  const [orderStatus, setOrderStatus] = useState<string>("delivered");
  const [startMonth, setStartMonth] = useState<string>("2016-09");
  const [endMonth, setEndMonth] = useState<string>("2018-10");

  const [activeNav, setActiveNav] = useState<string>("ringkasan");
  const [tableTab, setTableTab] = useState<"state" | "category">("state");
  const [tableSearch, setTableSearch] = useState<string>("");
  const [sortField, setSortField] = useState<string>("gmv_brl");
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/filters")
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat opsi filter.");
        return res.json();
      })
      .then((json: FilterOptions) => setFiltersMeta(json))
      .catch(() => {
        // Fallback silently; dashboard request handles error state
      });
  }, []);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        region,
        state: stateCode,
        category,
        payment_type: paymentType,
        order_status: orderStatus,
        start_month: startMonth,
        end_month: endMonth,
      });
      const res = await fetch(`/api/dashboard?${params.toString()}`);
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.detail || "Gagal memuat data kinerja dashboard.");
      }
      const json: DashboardResponse = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat memuat data.");
    } finally {
      setLoading(false);
    }
  }, [region, stateCode, category, paymentType, orderStatus, startMonth, endMonth]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const resetFilters = () => {
    setRegion("ALL");
    setStateCode("ALL");
    setCategory("ALL");
    setPaymentType("ALL");
    setOrderStatus("delivered");
    setStartMonth("2016-09");
    setEndMonth("2018-10");
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const sortedStates = useMemo(() => {
    if (!data?.state_performance) return [];
    const q = tableSearch.trim().toLowerCase();
    const filtered = data.state_performance.filter(
      (s) =>
        s.state.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q)
    );
    return [...filtered].sort((a, b) => {
      const av = Number((a as unknown as Record<string, unknown>)[sortField] ?? 0);
      const bv = Number((b as unknown as Record<string, unknown>)[sortField] ?? 0);
      return sortAsc ? av - bv : bv - av;
    });
  }, [data, tableSearch, sortField, sortAsc]);

  const sortedCategories = useMemo(() => {
    if (!data?.category_performance) return [];
    const q = tableSearch.trim().toLowerCase();
    const filtered = data.category_performance.filter((c) =>
      formatCategoryLabel(c.category).toLowerCase().includes(q)
    );
    return [...filtered].sort((a, b) => {
      const av = Number((a as unknown as Record<string, unknown>)[sortField] ?? 0);
      const bv = Number((b as unknown as Record<string, unknown>)[sortField] ?? 0);
      return sortAsc ? av - bv : bv - av;
    });
  }, [data, tableSearch, sortField, sortAsc]);

  const kpis = data?.kpis;
  const tests = data?.statistical_tests;
  const sameCross = data?.same_vs_cross_state;
  const readyFlag = !loading && !error && data !== null ? "true" : "false";

  return (
    <div
      data-dashboard-ready={readyFlag}
      className="flex min-h-screen w-full items-stretch bg-[#070B14] text-slate-100"
    >
      {/* Full-height sidebar column */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-800/80 bg-[#0A101D]">
        <div className="sticky top-0 flex h-screen flex-col justify-between p-5">
          <div>
            <div className="flex items-center gap-3 pb-5 border-b border-slate-800/80">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                  Olist Brasil
                </p>
                <p className="text-sm font-semibold text-slate-100">
                  Analitik E-Commerce
                </p>
              </div>
            </div>

            <nav className="mt-5 space-y-1">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Navigasi Bagian
              </p>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setActiveNav(item.id)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                      active
                        ? "bg-cyan-500/15 text-cyan-300 font-medium border border-cyan-500/30"
                        : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#0F172A]/80 p-3.5 text-xs space-y-2">
            <p className="font-semibold text-slate-200 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Konteks Sumber Data
            </p>
            <div className="space-y-1 text-slate-400">
              <p>
                Periode penuh:{" "}
                <span className="text-slate-200 font-medium">Sep 2016 – Okt 2018</span>
              </p>
              <p>
                Operasional stabil:{" "}
                <span className="text-slate-200 font-medium">Jan 2017 – Agu 2018</span>
              </p>
              <p>
                Total transaksi:{" "}
                <span className="text-slate-200 font-medium">99.441 Pesanan</span>
              </p>
              <p>
                Satuan nilai:{" "}
                <span className="text-slate-200 font-medium">BRL (R$)</span>
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <main className="min-w-0 flex-1 px-5 py-6 lg:px-8 lg:py-7 space-y-7">
        {/* Header & Global Filters */}
        <section id="ringkasan" className="space-y-5 scroll-mt-6">
          <header className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between border-b border-slate-800/80 pb-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-medium text-cyan-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Executive Performance Overview
                </span>
                <span className="rounded-full border border-slate-700 bg-slate-800/70 px-2.5 py-0.5 text-slate-300">
                  Periode: {startMonth} s.d. {endMonth}
                </span>
                <span className="rounded-full border border-slate-700 bg-slate-800/70 px-2.5 py-0.5 text-slate-300">
                  Sumber: Dataset Transaksi Olist Brasil
                </span>
              </div>
              <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-white">
                Olist E-Commerce Revenue &amp; Delivery Performance Analysis
              </h1>
              <p className="text-sm text-slate-400 max-w-4xl">
                Evaluasi komprehensif pertumbuhan GMV, struktur biaya pengiriman antarnegara bagian, ketepatan SLA logistik, dan dampaknya terhadap skor ulasan serta retensi pelanggan.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-cyan-400" />
                Reset Filter
              </button>
            </div>
          </header>

          {/* Global Filters */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0D1422] p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Filter className="h-3.5 w-3.5 text-cyan-400" />
              Filter Interaktif Segmen &amp; Periode
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Status Pesanan</label>
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#080D18] px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="ALL">Semua Status</option>
                  {(filtersMeta?.order_statuses ?? ["delivered"]).map((st) => (
                    <option key={st} value={st}>
                      {ORDER_STATUS_LABELS[st] || st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Makro-Region</label>
                <select
                  value={region}
                  onChange={(e) => {
                    setRegion(e.target.value);
                    setStateCode("ALL");
                  }}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#080D18] px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="ALL">Semua Region</option>
                  {(filtersMeta?.regions ?? []).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Negara Bagian (UF)</label>
                <select
                  value={stateCode}
                  onChange={(e) => setStateCode(e.target.value)}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#080D18] px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="ALL">Semua State</option>
                  {(filtersMeta?.states ?? []).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Kategori Produk</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#080D18] px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="ALL">Semua Kategori</option>
                  {(filtersMeta?.categories ?? []).map((c) => (
                    <option key={c} value={c}>
                      {formatCategoryLabel(c)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Metode Pembayaran</label>
                <select
                  value={paymentType}
                  onChange={(e) => setPaymentType(e.target.value)}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#080D18] px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="ALL">Semua Metode</option>
                  {(filtersMeta?.payment_types ?? []).map((p) => (
                    <option key={p} value={p}>
                      {PAYMENT_LABELS[p] || p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Dari Bulan</label>
                <select
                  value={startMonth}
                  onChange={(e) => setStartMonth(e.target.value)}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#080D18] px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                >
                  {(filtersMeta?.months ?? ["2016-09"]).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Sampai Bulan</label>
                <select
                  value={endMonth}
                  onChange={(e) => setEndMonth(e.target.value)}
                  className="w-full rounded-lg border border-slate-700/80 bg-[#080D18] px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                >
                  {(filtersMeta?.months ?? ["2018-10"]).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-sm text-rose-200">
                <AlertTriangle className="h-4 w-4 text-rose-400" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={fetchDashboard}
                className="rounded-lg bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/30 cursor-pointer"
              >
                Muat Ulang
              </button>
            </div>
          )}

          {data?.empty && !loading && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-200">
              Tidak ada transaksi yang cocok dengan kombinasi filter saat ini. Silakan klik <strong>Reset Filter</strong> untuk kembali ke cakupan penuh.
            </div>
          )}

          {/* 6 Executive KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">
            <div className="rounded-2xl border border-slate-800/90 bg-[#0D1422] p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Total GMV Produk</span>
                <DollarSign className="h-4 w-4 text-cyan-400" />
              </div>
              <p className="text-2xl font-bold text-white tabular-nums">
                {loading ? "..." : formatCompactBRL(kpis?.total_gmv_brl)}
              </p>
              <p className="text-[11px] text-slate-400 tabular-nums">
                Gross + Ongkir: {formatCompactBRL(kpis?.total_gross_brl)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800/90 bg-[#0D1422] p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Total Pesanan</span>
                <ShoppingBag className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="text-2xl font-bold text-white tabular-nums">
                {loading ? "..." : formatInt(kpis?.total_orders)}
              </p>
              <p className="text-[11px] text-slate-400 tabular-nums">
                {formatInt(kpis?.total_items)} item • {formatInt(kpis?.active_sellers)} penjual
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800/90 bg-[#0D1422] p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>AOV Gross / Pesanan</span>
                <Box className="h-4 w-4 text-indigo-400" />
              </div>
              <p className="text-2xl font-bold text-white tabular-nums">
                {loading ? "..." : formatBRL(kpis?.aov_gross_brl)}
              </p>
              <p className="text-[11px] text-slate-400 tabular-nums">
                Median: {formatBRL(kpis?.median_gross_brl)} • Ongkir {formatPct(kpis?.avg_freight_ratio_pct, 1)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800/90 bg-[#0D1422] p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Ketepatan SLA</span>
                <PackageCheck className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="text-2xl font-bold text-emerald-400 tabular-nums">
                {loading ? "..." : formatPct(kpis?.on_time_rate_pct)}
              </p>
              <p className="text-[11px] text-rose-300/90 tabular-nums">
                Terlambat: {formatPct(kpis?.late_rate_pct)} ({formatInt(kpis?.late_count)})
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800/90 bg-[#0D1422] p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Rata-rata Waktu Kirim</span>
                <Clock className="h-4 w-4 text-amber-400" />
              </div>
              <p className="text-2xl font-bold text-white tabular-nums">
                {loading ? "..." : `${formatDec(kpis?.avg_delivery_days, 2)} hari`}
              </p>
              <p className="text-[11px] text-slate-400 tabular-nums">
                Median {formatDec(kpis?.median_delivery_days, 1)}h vs Estimasi {formatDec(kpis?.avg_estimated_days, 1)}h
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800/90 bg-[#0D1422] p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Skor Ulasan &amp; Repeat</span>
                <Star className="h-4 w-4 text-amber-400" />
              </div>
              <p className="text-2xl font-bold text-white tabular-nums">
                {loading ? "..." : `${formatDec(kpis?.avg_review_score, 2)} / 5,00`}
              </p>
              <p className="text-[11px] text-slate-400 tabular-nums">
                Repeat Rate: {formatPct(kpis?.repeat_rate_pct)} ({formatInt(kpis?.repeat_customers)} plg)
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: Monthly Trend + Review & Payment Mix */}
        <section id="tren" className="grid grid-cols-1 xl:grid-cols-12 gap-5 scroll-mt-6">
          <div className="xl:col-span-8 rounded-2xl border border-slate-800/90 bg-[#0D1422] p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Tren GMV Bulanan &amp; Tingkat Keterlambatan Pengiriman
                </h2>
                <p className="text-xs text-slate-400">
                  Lonjakan Black Friday Nov 2017 (7.289 pesanan, terlambat 12,40%) dan puncak gangguan logistik Feb–Mar 2018 (hingga 18,96%). Batang abu-abu menandakan bulan parsial.
                </p>
              </div>
              <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                Fokus Tren: Jan 2017 – Agu 2018
              </span>
            </div>
            {data && !data.empty && <MonthlyTrendChart data={data.monthly_trend} />}
          </div>

          <div className="xl:col-span-4 rounded-2xl border border-slate-800/90 bg-[#0D1422] p-5 flex flex-col justify-between space-y-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Distribusi Skor Ulasan &amp; Pembayaran
              </h2>
              <p className="text-xs text-slate-400">
                Porsi ulasan 1★–5★ serta kontribusi metode pembayaran utama.
              </p>
            </div>
            {data && !data.empty && <ReviewDistributionChart data={data.review_distribution} />}
            <div className="border-t border-slate-800 pt-3 space-y-2">
              <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-cyan-400" />
                Komposisi Metode Pembayaran
              </p>
              <div className="grid grid-cols-2 gap-2">
                {data?.payment_performance.map((p) => (
                  <div
                    key={p.payment_type}
                    className="rounded-lg border border-slate-800 bg-[#080D18] px-2.5 py-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-200 truncate">{p.label}</span>
                      <span className="font-mono text-cyan-300 tabular-nums">
                        {formatPct(p.order_share_pct, 1)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                      AOV {formatBRL(p.aov_gross_brl, 0)} • {formatDec(p.avg_installments, 1)}x cicilan
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Geography & Logistics */}
        <section id="wilayah" className="space-y-5 scroll-mt-6">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-5 rounded-2xl border border-slate-800/90 bg-[#0D1422] p-5 space-y-3">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Perbandingan Kinerja Makro-Region
                </h2>
                <p className="text-xs text-slate-400">
                  Sudeste menyerap 65,4% GMV dengan waktu kirim 10,8 hari, sedangkan Nordeste &amp; Norte menanggung waktu kirim 20,0–22,6 hari dan rasio ongkir 26–28%.
                </p>
              </div>
              {data && !data.empty && <RegionComparisonChart data={data.region_performance} />}
            </div>

            <div className="xl:col-span-7 rounded-2xl border border-slate-800/90 bg-[#0D1422] p-5 space-y-3">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Top 12 Negara Bagian: Volume GMV vs Tingkat Keterlambatan
                </h2>
                <p className="text-xs text-slate-400">
                  SP mendominasi 38,3% GMV dengan keterlambatan rendah (4,49%). Sebaliknya, RJ (#2 GMV) mengalami 12,11% keterlambatan dan beberapa state Nordeste melampaui 13–21%.
                </p>
              </div>
              {data && !data.empty && <TopStatesChart data={data.state_performance} />}
            </div>
          </div>

          {/* Same-State vs Cross-State Callout */}
          {sameCross && (
            <div className="rounded-2xl border border-slate-800/90 bg-[#0D1422] p-5">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-cyan-400" />
                    Asimetri Logistik: Pengiriman Dalam Negara Bagian vs Lintas Negara Bagian
                  </h3>
                  <p className="text-xs text-slate-400">
                    Karena 64,36% GMV penjual berasal dari SP, mayoritas pesanan ({formatPct(100 - (sameCross.same_state_share_pct ?? 0), 1)}) dikirim lintas negara bagian dengan waktu tempuh hampir 2x lebih lama.
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs">
                    <p className="text-emerald-300 font-medium">Dalam State ({formatPct(sameCross.same_state_share_pct, 1)})</p>
                    <p className="text-base font-bold text-white tabular-nums mt-0.5">
                      {formatDec(sameCross.same_state_avg_days, 2)} hari
                    </p>
                    <p className="text-[11px] text-slate-300 tabular-nums">
                      Terlambat {formatPct(sameCross.same_state_late_pct)} • Ongkir {formatPct(sameCross.same_state_freight_ratio_pct, 1)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs">
                    <p className="text-amber-300 font-medium">Lintas State ({formatPct(100 - (sameCross.same_state_share_pct ?? 0), 1)})</p>
                    <p className="text-base font-bold text-white tabular-nums mt-0.5">
                      {formatDec(sameCross.cross_state_avg_days, 2)} hari
                    </p>
                    <p className="text-[11px] text-slate-300 tabular-nums">
                      Terlambat {formatPct(sameCross.cross_state_late_pct)} • Ongkir {formatPct(sameCross.cross_state_freight_ratio_pct, 1)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-[#080D18] px-3.5 py-2.5 text-xs">
                    <p className="text-slate-400">Korelasi Jarak ↔ Hari Kirim</p>
                    <p className="text-base font-bold text-cyan-300 tabular-nums mt-0.5">
                      ρ = +{formatDec(tests?.spearman_correlations.distance_km_vs_delivery_days.rho, 3)}
                    </p>
                    <p className="text-[11px] text-slate-400">Spearman (p &lt; 0,001)</p>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-[#080D18] px-3.5 py-2.5 text-xs">
                    <p className="text-slate-400">Uji Kruskal-Wallis Wilayah</p>
                    <p className="text-base font-bold text-white tabular-nums mt-0.5">
                      H = {formatInt(tests?.kruskal_wallis_regions.delivery_days_H)}
                    </p>
                    <p className="text-[11px] text-slate-400">Beda signifikan (p &lt; 0,001)</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Section 4: SLA Impact & Statistical Proof */}
        <section id="sla" className="grid grid-cols-1 xl:grid-cols-12 gap-5 scroll-mt-6">
          <div className="xl:col-span-7 rounded-2xl border border-slate-800/90 bg-[#0D1422] p-5 space-y-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                Dampak Bucket SLA Pengiriman terhadap Skor Ulasan &amp; Risiko Ulasan Buruk
              </h2>
              <p className="text-xs text-slate-400">
                Begitu pengiriman melewati estimasi SLA (&gt;0 hari), rata-rata skor ulasan anjlok tajam dari 4,17 menjadi 3,29 (1–3 hari) hingga 1,70 (&gt;7 hari terlambat).
              </p>
            </div>
            {data && !data.empty && <SlaImpactChart data={data.sla_performance} />}
          </div>

          <div className="xl:col-span-5 rounded-2xl border border-slate-800/90 bg-[#0D1422] p-5 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Bukti Uji Statistik Non-Parametrik (Basis Penuh Terkirim)
              </h2>
              <p className="text-xs text-slate-400">
                Pengujian perbedaan distribusi skor ulasan menggunakan uji non-parametrik karena skor bersifat ordinal (1–5) dan miring ke kanan.
              </p>
            </div>
            {tests && (
              <div className="space-y-3 text-xs">
                <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-cyan-300">Uji Mann-Whitney U (Tepat Waktu vs Terlambat)</span>
                    <span className="font-mono text-emerald-400">p &lt; 0,001</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    Pesanan tepat waktu (n={formatInt(tests.mann_whitney_ontime_vs_late_review.n_ontime)}) mencatat rata-rata skor{" "}
                    <strong className="text-white">{formatDec(tests.mann_whitney_ontime_vs_late_review.ontime_mean_review, 2)}</strong> (median 5,0), jauh di atas pesanan terlambat (n={formatInt(tests.mann_whitney_ontime_vs_late_review.n_late)}) sebesar{" "}
                    <strong className="text-rose-400">{formatDec(tests.mann_whitney_ontime_vs_late_review.late_mean_review, 2)}</strong> (median 1,0) dengan efek besar |r| = {formatDec(tests.mann_whitney_ontime_vs_late_review.abs_rank_biserial_r, 3)}.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-rose-300">Uji Chi-Square (Risiko Ulasan 1–2 Bintang)</span>
                    <span className="font-mono text-emerald-400">Cramér&apos;s V = {formatDec(tests.chi_square_late_vs_low_review.cramers_v, 3)}</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    Proporsi ulasan rendah (1–2★) melonjak dari{" "}
                    <strong className="text-white">{formatPct(tests.chi_square_late_vs_low_review.ontime_low_review_pct)}</strong> saat tepat waktu menjadi{" "}
                    <strong className="text-rose-400">{formatPct(tests.chi_square_late_vs_low_review.late_low_review_pct)}</strong> saat terlambat (risiko relatif{" "}
                    <strong className="text-amber-300">{formatDec(tests.chi_square_late_vs_low_review.relative_risk_ratio, 2)}x</strong> lebih tinggi; χ² = {formatInt(tests.chi_square_late_vs_low_review.chi2_statistic)}).
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-amber-300">Korelasi Peringkat Spearman</span>
                    <span className="font-mono text-emerald-400">Semua p &lt; 0,001</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1 tabular-nums">
                    <div>
                      <p className="text-slate-400 text-[11px]">Hari Kirim ↔ Ulasan</p>
                      <p className="font-mono font-semibold text-white">{formatDec(tests.spearman_correlations.actual_delivery_days_vs_review_score.rho, 3)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[11px]">Delay SLA ↔ Ulasan</p>
                      <p className="font-mono font-semibold text-white">{formatDec(tests.spearman_correlations.delay_days_vs_review_score.rho, 3)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[11px]">Rasio Ongkir ↔ Ulasan</p>
                      <p className="font-mono font-semibold text-white">{formatDec(tests.spearman_correlations.freight_ratio_vs_review_score.rho, 3)}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Section 5: Category Pareto & Seller Concentration */}
        <section id="kategori" className="grid grid-cols-1 xl:grid-cols-12 gap-5 scroll-mt-6">
          <div className="xl:col-span-7 rounded-2xl border border-slate-800/90 bg-[#0D1422] p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Pareto Top 10 Kategori Produk (GMV &amp; Kumulatif)
                </h2>
                <p className="text-xs text-slate-400">
                  Top 10 dari {data?.concentration.total_categories ?? 74} kategori menyumbang {formatPct(data?.concentration.top10_categories_gmv_share_pct)} GMV (Gini {formatDec(data?.concentration.category_gini, 3)}). Perhatikan Health &amp; Beauty (#1) dan Office Furniture (skor terendah 3,52★).
                </p>
              </div>
            </div>
            {data && !data.empty && <CategoryParetoChart data={data.category_performance} />}
          </div>

          <div className="xl:col-span-5 rounded-2xl border border-slate-800/90 bg-[#0D1422] p-5 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Konsentrasi Penjual &amp; Distribusi Nilai Transaksi
              </h2>
              <p className="text-xs text-slate-400">
                Pasokan marketplace sangat terkonsentrasi pada segmen penjual teratas dan wilayah São Paulo.
              </p>
            </div>

            {data && (
              <div className="space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3">
                    <p className="text-slate-400">Top 20% Penjual (Pareto)</p>
                    <p className="text-xl font-bold text-indigo-300 tabular-nums mt-0.5">
                      {formatPct(data.concentration.top20pct_sellers_gmv_share_pct)} GMV
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Dari {formatInt(data.concentration.total_sellers)} penjual aktif (Gini {formatDec(data.concentration.seller_gini, 3)})
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3">
                    <p className="text-slate-400">Konsentrasi Penjual SP</p>
                    <p className="text-xl font-bold text-cyan-300 tabular-nums mt-0.5">
                      {formatPct(data.concentration.seller_by_state_top10[0]?.gmv_share_pct)} GMV
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {formatInt(data.concentration.seller_by_state_top10[0]?.sellers_count)} penjual berlokasi di São Paulo
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3.5 space-y-2">
                  <p className="font-semibold text-slate-200">
                    Top 5 Negara Bagian Asal Penjual (Pasokan GMV)
                  </p>
                  <div className="space-y-1.5">
                    {data.concentration.seller_by_state_top10.slice(0, 5).map((s) => (
                      <div key={s.seller_state} className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-300 font-medium">
                            {s.seller_state} ({formatInt(s.sellers_count)} penjual)
                          </span>
                          <span className="font-mono text-slate-200 tabular-nums">
                            {formatCompactBRL(s.gmv_brl)} ({formatPct(s.gmv_share_pct, 1)})
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-cyan-400"
                            style={{ width: `${Math.min(100, s.gmv_share_pct)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3.5 space-y-1.5">
                  <p className="font-semibold text-slate-200">
                    Sebaran Nilai Pesanan Gross (P25 / Median / P75 / P95)
                  </p>
                  <div className="grid grid-cols-4 gap-2 pt-1 tabular-nums">
                    <div>
                      <p className="text-slate-400 text-[11px]">P25</p>
                      <p className="font-mono text-slate-200">{formatBRL(data.distributions.order_gross_value_delivered.p25, 0)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[11px]">Median</p>
                      <p className="font-mono text-emerald-300 font-semibold">{formatBRL(data.distributions.order_gross_value_delivered.median, 0)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[11px]">P75</p>
                      <p className="font-mono text-slate-200">{formatBRL(data.distributions.order_gross_value_delivered.p75, 0)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[11px]">P95</p>
                      <p className="font-mono text-amber-300">{formatBRL(data.distributions.order_gross_value_delivered.p95, 0)}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Section 6: Interactive Detail Table */}
        <section id="tabel" className="rounded-2xl border border-slate-800/90 bg-[#0D1422] p-5 space-y-4 scroll-mt-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                Tabel Rincian Kinerja Negara Bagian &amp; Kategori Produk
              </h2>
              <p className="text-xs text-slate-400">
                Klik header kolom untuk mengurutkan atau gunakan pencarian untuk menelusuri segmen tertentu.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex rounded-lg border border-slate-700 bg-[#080D18] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setTableTab("state");
                    setSortField("gmv_brl");
                  }}
                  className={`rounded-md px-3 py-1 font-medium cursor-pointer transition-colors ${
                    tableTab === "state"
                      ? "bg-cyan-500/20 text-cyan-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Negara Bagian ({data?.state_performance.length ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTableTab("category");
                    setSortField("gmv_brl");
                  }}
                  className={`rounded-md px-3 py-1 font-medium cursor-pointer transition-colors ${
                    tableTab === "category"
                      ? "bg-cyan-500/20 text-cyan-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Top 25 Kategori
                </button>
              </div>
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  placeholder={tableTab === "state" ? "Cari UF / region..." : "Cari kategori..."}
                  className="rounded-lg border border-slate-700/80 bg-[#080D18] pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            {tableTab === "state" ? (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#080D18] text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">State / Region</th>
                    <th className="px-3.5 py-2.5 font-semibold text-right cursor-pointer hover:text-white" onClick={() => handleSort("orders_count")}>
                      <span className="inline-flex items-center gap-1">Pesanan <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold text-right cursor-pointer hover:text-white" onClick={() => handleSort("gmv_brl")}>
                      <span className="inline-flex items-center gap-1">GMV (R$) <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold text-right">Porsi GMV</th>
                    <th className="px-3.5 py-2.5 font-semibold text-right cursor-pointer hover:text-white" onClick={() => handleSort("avg_freight_ratio_pct")}>
                      <span className="inline-flex items-center gap-1">Rasio Ongkir <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold text-right cursor-pointer hover:text-white" onClick={() => handleSort("avg_delivery_days")}>
                      <span className="inline-flex items-center gap-1">Hari Kirim <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold text-right cursor-pointer hover:text-white" onClick={() => handleSort("late_rate_pct")}>
                      <span className="inline-flex items-center gap-1">Terlambat <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold text-right cursor-pointer hover:text-white" onClick={() => handleSort("avg_review_score")}>
                      <span className="inline-flex items-center gap-1">Skor Ulasan <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 tabular-nums">
                  {sortedStates.slice(0, 12).map((row) => (
                    <tr key={row.state} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-3.5 py-2 font-medium text-white">
                        {row.state}{" "}
                        <span className="text-[11px] font-normal text-slate-400">({row.region})</span>
                      </td>
                      <td className="px-3.5 py-2 text-right text-slate-200">{formatInt(row.orders_count)}</td>
                      <td className="px-3.5 py-2 text-right font-mono text-slate-100">{formatBRL(row.gmv_brl)}</td>
                      <td className="px-3.5 py-2 text-right text-slate-300">{formatPct(row.gmv_share_pct)}</td>
                      <td className="px-3.5 py-2 text-right text-slate-300">{formatPct(row.avg_freight_ratio_pct)}</td>
                      <td className="px-3.5 py-2 text-right text-slate-200">{formatDec(row.avg_delivery_days, 1)} hr</td>
                      <td className={`px-3.5 py-2 text-right font-semibold ${(row.late_rate_pct ?? 0) >= 10 ? "text-rose-400" : "text-emerald-400"}`}>
                        {formatPct(row.late_rate_pct)}
                      </td>
                      <td className="px-3.5 py-2 text-right font-semibold text-amber-300">{formatDec(row.avg_review_score, 2)} ★</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-[#080D18] text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">Kategori Produk</th>
                    <th className="px-3.5 py-2.5 font-semibold text-right cursor-pointer hover:text-white" onClick={() => handleSort("items_sold")}>
                      <span className="inline-flex items-center gap-1">Item Terjual <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold text-right cursor-pointer hover:text-white" onClick={() => handleSort("gmv_brl")}>
                      <span className="inline-flex items-center gap-1">GMV (R$) <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold text-right">Porsi GMV</th>
                    <th className="px-3.5 py-2.5 font-semibold text-right">Harga Rata-rata</th>
                    <th className="px-3.5 py-2.5 font-semibold text-right cursor-pointer hover:text-white" onClick={() => handleSort("avg_freight_ratio_pct")}>
                      <span className="inline-flex items-center gap-1">Rasio Ongkir <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold text-right cursor-pointer hover:text-white" onClick={() => handleSort("late_rate_pct")}>
                      <span className="inline-flex items-center gap-1">Terlambat <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="px-3.5 py-2.5 font-semibold text-right cursor-pointer hover:text-white" onClick={() => handleSort("avg_review_score")}>
                      <span className="inline-flex items-center gap-1">Skor Ulasan <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 tabular-nums">
                  {sortedCategories.slice(0, 12).map((row) => (
                    <tr key={row.category} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-3.5 py-2 font-medium text-white">{formatCategoryLabel(row.category)}</td>
                      <td className="px-3.5 py-2 text-right text-slate-200">{formatInt(row.items_sold)}</td>
                      <td className="px-3.5 py-2 text-right font-mono text-slate-100">{formatBRL(row.gmv_brl)}</td>
                      <td className="px-3.5 py-2 text-right text-slate-300">{formatPct(row.gmv_share_pct)}</td>
                      <td className="px-3.5 py-2 text-right text-slate-200">{formatBRL(row.avg_price_brl)}</td>
                      <td className="px-3.5 py-2 text-right text-slate-300">{formatPct(row.avg_freight_ratio_pct)}</td>
                      <td className={`px-3.5 py-2 text-right font-semibold ${(row.late_rate_pct ?? 0) >= 7.5 ? "text-rose-400" : "text-emerald-400"}`}>
                        {formatPct(row.late_rate_pct)}
                      </td>
                      <td className={`px-3.5 py-2 text-right font-semibold ${(row.avg_review_score ?? 5) < 3.8 ? "text-rose-400" : "text-amber-300"}`}>
                        {formatDec(row.avg_review_score, 2)} ★
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Section 7: Insights, Recommendations & Limitations */}
        <section id="insight" className="space-y-5 scroll-mt-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-slate-800/90 bg-[#0D1422] p-5 space-y-3.5">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-400" />
                Temuan Utama Berbasis Bukti
              </h2>
              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3">
                  <p className="font-semibold text-cyan-300">1. Keterlambatan SLA Memicu Risiko Ulasan Buruk 6,74x Lipat</p>
                  <p className="mt-1 leading-relaxed">
                    Pesanan tepat waktu (93,23%) memperoleh skor rata-rata 4,29★ dengan hanya 9,27% ulasan 1–2★, sedangkan pesanan terlambat (6,77%) anjlok ke 2,27★ dengan 62,42% ulasan 1–2★ (Mann-Whitney p &lt; 0,001).
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3">
                  <p className="font-semibold text-emerald-300">2. Sentralisasi Penjual di SP Memperpanjang Waktu Kirim Lintas State</p>
                  <p className="mt-1 leading-relaxed">
                    64,36% GMV pasokan berasal dari penjual SP, sehingga 64,03% pesanan melintasi batas negara bagian dengan waktu tempuh 15,15 hari vs 7,95 hari di dalam state dan rasio ongkir naik dari 17,53% ke 22,79%.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3">
                  <p className="font-semibold text-rose-300">3. Bottleneck Koridor Rio de Janeiro &amp; Periode Puncak Musiman</p>
                  <p className="mt-1 leading-relaxed">
                    RJ (#2 GMV, 13,31%) mengalami tingkat keterlambatan 12,11% (skor 3,97★) meski jarak median hanya 394 km. Secara musiman, Black Friday Nov 2017 (12,40%) dan Feb–Mar 2018 (14,13%–18,96%) menjadi titik rapuh kapasitas kurir.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3">
                  <p className="font-semibold text-amber-300">4. Kesenjangan Retensi Pelanggan &amp; Friksi Kategori Office Furniture</p>
                  <p className="mt-1 leading-relaxed">
                    Repeat Rate hanya 3,12% dari 96.096 pelanggan unik, menandakan ketergantungan tinggi pada akuisisi baru. Di sisi produk, Office Furniture (AOV R$ 160,76) mencatat skor terendah (3,52★) di jajaran Top 20 kategori.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800/90 bg-[#0D1422] p-5 space-y-3.5">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Rekomendasi Strategis &amp; Rencana Aksi
              </h2>
              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">P1 • Desentralisasi Fulfillment / Hub Regional RJ &amp; Nordeste</span>
                    <span className="rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-semibold text-rose-300">Prioritas Tinggi</span>
                  </div>
                  <p className="mt-1 leading-relaxed">
                    Menambah penjual lokal atau gudang konsolidasi di RJ, MG, dan hub Nordeste (BA/PE) untuk kategori Top 10 guna memangkas pengiriman lintas state (target menurunkan keterlambatan RJ dari 12,11% ke &lt;6%).
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">P2 • Kalibrasi Estimasi SLA Dinamis &amp; Buffer Musiman</span>
                    <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">Prioritas Tinggi</span>
                  </div>
                  <p className="mt-1 leading-relaxed">
                    Terapkan buffer estimasi berbasis koridor jarak + kapasitas puncak (Black Friday &amp; Q1) serta alert proaktif sebelum melewati hari ke-0 agar lonjakan ulasan 1–2★ (62,42% saat terlambat) dapat ditekan.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">P3 • Audit Kualitas &amp; Pengemasan Kategori Office Furniture</span>
                    <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">Prioritas Menengah</span>
                  </div>
                  <p className="mt-1 leading-relaxed">
                    Lakukan audit pemasok dan standar pengemasan pada kategori berdimensi besar seperti Office Furniture (3,52★) serta optimasi subsidi ongkir untuk pasar luar Sudeste yang rasio ongkirnya &gt;26%.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#080D18] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">P4 • Program Retensi Pasca-Pembelian untuk Pembeli Tepat Waktu</span>
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">Prioritas Menengah</span>
                  </div>
                  <p className="mt-1 leading-relaxed">
                    Manfaatkan basis pelanggan puas (56.748 pesanan bintang 5) dengan insentif voucher repeat order pada kategori bernilai ulang tinggi (Health &amp; Beauty, Pet Shop, Housewares) untuk menaikkan Repeat Rate dari 3,12%.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <footer className="rounded-2xl border border-slate-800/80 bg-[#0A101D] px-5 py-4 text-[11px] text-slate-400 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <strong className="text-slate-200">Catatan Metodologi &amp; Batasan:</strong> Keterlambatan SLA dihitung berbasis selisih tanggal kalender antara pengiriman aktual dan estimasi. Bulan 2016-09 s.d. 2016-12 serta 2018-09 s.d. 2018-10 bersifat parsial. Hubungan yang ditemukan bersifat asosiasi statistik deskriptif, bukan klaim kausalitas absolut.
            </div>
            <div className="shrink-0 text-slate-500">
              Cakupan: 99.441 Pesanan • BRL (R$)
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
