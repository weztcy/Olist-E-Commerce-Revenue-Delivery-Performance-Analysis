export function formatInt(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "-";
  return new Intl.NumberFormat("id-ID").format(Math.round(val));
}

export function formatDec(val: number | null | undefined, digits = 2): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "-";
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(val);
}

export function formatBRL(val: number | null | undefined, digits = 2): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "-";
  return `R$ ${new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(val)}`;
}

export function formatCompactBRL(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "-";
  if (val >= 1_000_000) {
    return `R$ ${formatDec(val / 1_000_000, 2)} Jt`;
  }
  if (val >= 1_000) {
    return `R$ ${formatDec(val / 1_000, 1)} Rb`;
  }
  return formatBRL(val, 0);
}

export function formatPct(val: number | null | undefined, digits = 2): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "-";
  return `${formatDec(val, digits)}%`;
}

export function formatCategoryLabel(cat: string): string {
  return cat
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  ALL: "Semua Status",
  delivered: "Terkirim (Delivered)",
  shipped: "Dalam Pengiriman (Shipped)",
  canceled: "Dibatalkan (Canceled)",
  unavailable: "Tidak Tersedia (Unavailable)",
  invoiced: "Faktur Dibuat (Invoiced)",
  processing: "Diproses (Processing)",
  created: "Dibuat (Created)",
  approved: "Disetujui (Approved)",
};

export const PAYMENT_LABELS: Record<string, string> = {
  ALL: "Semua Metode",
  credit_card: "Kartu Kredit",
  boleto: "Boleto Bancário",
  voucher: "Voucher",
  debit_card: "Kartu Debit",
};
