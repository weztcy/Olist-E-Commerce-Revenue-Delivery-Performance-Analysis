"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  formatBRL,
  formatCategoryLabel,
  formatCompactBRL,
  formatDec,
  formatInt,
  formatPct,
} from "../lib/formatters";
import type {
  CategoryPoint,
  MonthlyPoint,
  RegionPoint,
  ReviewDistPoint,
  SLABucketPoint,
  StatePoint,
} from "../types/dashboard";

const AXIS_TICK = { fill: "#94A3B8", fontSize: 11 };
const GRID_STROKE = "#1E293B";

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
  payload?: Record<string, unknown>;
}

function DarkTooltip({
  active,
  payload,
  label,
  formatter,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  formatter?: (item: TooltipPayloadItem) => string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-700/80 bg-[#0B1220]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-sm text-xs">
      <div className="mb-1.5 font-semibold text-slate-100 border-b border-slate-800 pb-1">
        {label}
      </div>
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color || "#22D3EE" }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-semibold text-slate-100 tabular-nums">
              {formatter ? formatter(entry) : String(entry.value ?? "-")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MonthlyTrendChart({ data }: { data: MonthlyPoint[] }) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
          <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="month"
            tick={AXIS_TICK}
            axisLine={{ stroke: GRID_STROKE }}
            tickLine={false}
            interval={1}
            angle={-25}
            textAnchor="end"
            height={46}
          />
          <YAxis
            yAxisId="left"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `R$${Math.round(v / 1000)}k`}
            width={72}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
            domain={[0, "auto"]}
            width={46}
          />
          <Tooltip
            content={
              <DarkTooltip
                formatter={(item) => {
                  if (item.dataKey === "gmv_brl") return formatBRL(item.value);
                  if (item.dataKey === "late_rate_pct") return formatPct(item.value);
                  return formatInt(item.value);
                }}
              />
            }
          />
          <Legend
            wrapperStyle={{ fontSize: "12px", color: "#CBD5E1", paddingTop: "6px" }}
          />
          <Bar
            yAxisId="left"
            dataKey="gmv_brl"
            name="GMV Produk (R$)"
            fill="#0EA5E9"
            radius={[4, 4, 0, 0]}
            maxBarSize={26}
            isAnimationActive={false}
          >
            {data.map((entry, idx) => (
              <Cell
                key={`m-${idx}`}
                fill={entry.is_full_window ? "#0EA5E9" : "#334155"}
              />
            ))}
          </Bar>
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="late_rate_pct"
            name="Tingkat Keterlambatan (%)"
            stroke="#F59E0B"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#F59E0B", strokeWidth: 0 }}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ReviewDistributionChart({ data }: { data: ReviewDistPoint[] }) {
  const colorMap: Record<number, string> = {
    1: "#F43F5E",
    2: "#FB7185",
    3: "#F59E0B",
    4: "#38BDF8",
    5: "#10B981",
  };
  return (
    <div className="h-[230px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
        >
          <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
            domain={[0, 70]}
          />
          <YAxis
            type="category"
            dataKey="label"
            tick={{ fill: "#E2E8F0", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={72}
          />
          <Tooltip
            content={
              <DarkTooltip
                formatter={(item) => {
                  const p = item.payload as { count?: number; share_pct?: number } | undefined;
                  return `${formatPct(p?.share_pct)} (${formatInt(p?.count)})`;
                }}
              />
            }
          />
          <Bar
            dataKey="share_pct"
            name="Porsi Ulasan (%)"
            radius={[0, 4, 4, 0]}
            barSize={20}
            isAnimationActive={false}
          >
            {data.map((entry) => (
              <Cell key={entry.score} fill={colorMap[entry.score] || "#38BDF8"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RegionComparisonChart({ data }: { data: RegionPoint[] }) {
  return (
    <div className="h-[290px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
          <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="region"
            tick={{ fill: "#E2E8F0", fontSize: 11 }}
            axisLine={{ stroke: GRID_STROKE }}
            tickLine={false}
            interval={0}
          />
          <YAxis
            yAxisId="left"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
            width={44}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}h`}
            width={44}
          />
          <Tooltip
            content={
              <DarkTooltip
                formatter={(item) => {
                  if (item.dataKey === "gmv_share_pct") return formatPct(item.value);
                  if (item.dataKey === "late_rate_pct") return formatPct(item.value);
                  return `${formatDec(item.value, 1)} hari`;
                }}
              />
            }
          />
          <Legend wrapperStyle={{ fontSize: "12px", color: "#CBD5E1", paddingTop: "6px" }} />
          <Bar
            yAxisId="left"
            dataKey="gmv_share_pct"
            name="Porsi GMV (%)"
            fill="#22D3EE"
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
          />
          <Bar
            yAxisId="left"
            dataKey="late_rate_pct"
            name="Tingkat Terlambat (%)"
            fill="#F43F5E"
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="avg_delivery_days"
            name="Rata-rata Waktu Kirim (hari)"
            stroke="#F59E0B"
            strokeWidth={2.5}
            dot={{ r: 4, fill: "#F59E0B" }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TopStatesChart({ data }: { data: StatePoint[] }) {
  const top12 = data.slice(0, 12);
  return (
    <div className="h-[290px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={top12} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
          <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="state"
            tick={{ fill: "#E2E8F0", fontSize: 11, fontWeight: 600 }}
            axisLine={{ stroke: GRID_STROKE }}
            tickLine={false}
          />
          <YAxis
            yAxisId="left"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatCompactBRL(v).replace("R$ ", "")}
            width={58}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
            width={44}
          />
          <Tooltip
            content={
              <DarkTooltip
                formatter={(item) => {
                  if (item.dataKey === "gmv_brl") return formatBRL(item.value);
                  return formatPct(item.value);
                }}
              />
            }
          />
          <Legend wrapperStyle={{ fontSize: "12px", color: "#CBD5E1", paddingTop: "6px" }} />
          <Bar
            yAxisId="left"
            dataKey="gmv_brl"
            name="GMV (R$)"
            fill="#10B981"
            radius={[4, 4, 0, 0]}
            maxBarSize={30}
            isAnimationActive={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="late_rate_pct"
            name="Tingkat Keterlambatan (%)"
            stroke="#F43F5E"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: "#F43F5E" }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SlaImpactChart({ data }: { data: SLABucketPoint[] }) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 16, left: 4, bottom: 12 }}>
          <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#CBD5E1", fontSize: 10.5 }}
            axisLine={{ stroke: GRID_STROKE }}
            tickLine={false}
            interval={0}
            height={42}
          />
          <YAxis
            yAxisId="left"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
            domain={[0, 100]}
            width={44}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            domain={[1, 5]}
            ticks={[1, 2, 3, 4, 5]}
            width={36}
          />
          <Tooltip
            content={
              <DarkTooltip
                formatter={(item) => {
                  if (item.dataKey === "low_review_pct") return formatPct(item.value);
                  return `${formatDec(item.value, 2)} / 5,00`;
                }}
              />
            }
          />
          <Legend wrapperStyle={{ fontSize: "12px", color: "#CBD5E1", paddingTop: "4px" }} />
          <Bar
            yAxisId="left"
            dataKey="low_review_pct"
            name="Porsi Ulasan Rendah 1–2★ (%)"
            fill="#F43F5E"
            radius={[4, 4, 0, 0]}
            maxBarSize={42}
            isAnimationActive={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="avg_review_score"
            name="Rata-rata Skor Ulasan (1–5)"
            stroke="#22D3EE"
            strokeWidth={3}
            dot={{ r: 4.5, fill: "#22D3EE", stroke: "#070B14", strokeWidth: 1.5 }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryParetoChart({ data }: { data: CategoryPoint[] }) {
  const top10 = data.slice(0, 10).map((d) => ({
    ...d,
    shortName: formatCategoryLabel(d.category),
  }));
  return (
    <div className="h-[310px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={top10} margin={{ top: 10, right: 16, left: 4, bottom: 26 }}>
          <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="shortName"
            tick={{ fill: "#CBD5E1", fontSize: 10 }}
            axisLine={{ stroke: GRID_STROKE }}
            tickLine={false}
            interval={0}
            angle={-22}
            textAnchor="end"
            height={58}
          />
          <YAxis
            yAxisId="left"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatCompactBRL(v).replace("R$ ", "")}
            width={58}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
            domain={[0, 100]}
            width={44}
          />
          <Tooltip
            content={
              <DarkTooltip
                formatter={(item) => {
                  if (item.dataKey === "gmv_brl") return formatBRL(item.value);
                  return formatPct(item.value);
                }}
              />
            }
          />
          <Legend wrapperStyle={{ fontSize: "12px", color: "#CBD5E1", paddingTop: "6px" }} />
          <Bar
            yAxisId="left"
            dataKey="gmv_brl"
            name="GMV Kategori (R$)"
            fill="#6366F1"
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
            isAnimationActive={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="cum_gmv_share_pct"
            name="Kumulatif Porsi GMV (%)"
            stroke="#10B981"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: "#10B981" }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
