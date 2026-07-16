export type Direction = 'front' | 'back';

export const DIRECTION_LABEL: Record<Direction, string> = {
  front: 'boshidan',
  back: 'orqadan',
};

/**
 * O'qilgan betlar sonini yo'nalishga qarab hisoblaydi.
 * - front (boshidan): 1 → totalPages. currentPage = o'qilgan betlar soni.
 * - back  (orqadan):  totalPages → 1. currentPage = hozirgi bet;
 *   o'qilgan = totalPages - currentPage + 1.
 * currentPage <= 0 => hali boshlamagan (0 bet).
 */
export function readPages(currentPage: number, totalPages: number, direction: Direction): number {
  if (!currentPage || currentPage <= 0) return 0;
  if (direction === 'back') {
    return Math.min(totalPages, totalPages - currentPage + 1);
  }
  return Math.min(currentPage, totalPages);
}

/** O'qilgan foiz (0..100) */
export function progressPercent(
  currentPage: number,
  totalPages: number,
  direction: Direction,
): number {
  if (!totalPages || totalPages <= 0) return 0;
  return (readPages(currentPage, totalPages, direction) / totalPages) * 100;
}

/** "53.0%" ko'rinishida */
export function formatProgressPercent(
  currentPage: number,
  totalPages: number,
  direction: Direction,
): string {
  return `${progressPercent(currentPage, totalPages, direction).toFixed(1)}%`;
}

/** Vizual progress chizig'i: ▰▰▰▱▱▱▱▱▱▱ */
export function progressBar(percent: number, length = 10): string {
  const clamped = Math.max(0, Math.min(100, percent));
  const filled = Math.round((clamped / 100) * length);
  return '▰'.repeat(filled) + '▱'.repeat(length - filled);
}

/** O'qilgan betlar sonidan bet raqamini qaytaradi (readPages ning teskarisi) */
export function pageFromReadPages(read: number, totalPages: number, direction: Direction): number {
  const r = Math.max(0, Math.min(totalPages, read));
  if (r <= 0) return 0;
  if (direction === 'back') return totalPages - r + 1;
  return r;
}

/**
 * Foydalanuvchi kiritган matndan yangi bet raqamini hisoblaydi.
 * - "210"  → to'liq bet raqami
 * - "+11"  → o'qilgan betlarga 11 qo'shiladi (yo'nalishga qarab)
 * - "-3"   → o'qilgan betlardan 3 ayiriladi
 * Noto'g'ri kiritma bo'lsa null qaytadi.
 */
export function computeNewPage(
  input: string,
  currentPage: number,
  totalPages: number,
  direction: Direction,
): number | null {
  const raw = input.replace(/\s/g, '');
  if (/^[+-]\d+$/.test(raw)) {
    const delta = parseInt(raw, 10);
    const currentRead = readPages(currentPage, totalPages, direction);
    const newRead = Math.max(0, Math.min(totalPages, currentRead + delta));
    return pageFromReadPages(newRead, totalPages, direction);
  }
  const abs = Number(raw.replace(/\./g, ''));
  if (!Number.isFinite(abs) || abs < 0 || abs > totalPages) return null;
  return Math.round(abs);
}
