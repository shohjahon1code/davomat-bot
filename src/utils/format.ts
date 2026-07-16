/** Sonni ming ajratgichlar bilan formatlaydi: 200000 -> "200.000" */
export function formatNumber(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Summani "200.000 so'm" ko'rinishida formatlaydi */
export function formatSum(n: number): string {
  return `${formatNumber(n)} so'm`;
}

/** Foizni hisoblaydi (0..100) */
export function percent(page: number, total: number): number {
  if (!total || total <= 0) return 0;
  return (page / total) * 100;
}

/** Foizni "53.0%" ko'rinishida formatlaydi */
export function formatPercent(page: number, total: number): string {
  return `${percent(page, total).toFixed(1)}%`;
}

/** HTML uchun maxsus belgilarni ekranlaydi */
export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Sanani "2026-07-14" ko'rinishida formatlaydi */
export function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
