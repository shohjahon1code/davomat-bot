import { GroupDocument } from '../db/models/Group';
import { MemberDocument } from '../db/models/Member';
import { LessonDocument } from '../db/models/Lesson';
import { getMemberDebt, getMemberDebtDetail } from './debtService';
import { AttendanceDraft } from './attendanceService';
import {
  Direction,
  DIRECTION_LABEL,
  readPages,
  progressPercent,
  progressBar,
} from './progressService';
import { escapeHtml, formatDate, formatSum } from '../utils/format';

/** Bitta a'zoning progress qatorini yasaydi (yo'nalishni hisobga oladi) */
function memberProgressLine(
  fullName: string,
  currentPage: number,
  direction: Direction,
  totalPages: number,
): string {
  const read = readPages(currentPage, totalPages, direction);
  const pct = progressPercent(currentPage, totalPages, direction);
  return (
    `<b>${escapeHtml(fullName)}</b>\n` +
    `<code>${progressBar(pct)}</code> ${pct.toFixed(1)}%\n` +
    `📄 ${currentPage}-bet · ${DIRECTION_LABEL[direction]} · o'qildi ${read}/${totalPages}`
  );
}

/** Har a'zoning qarzini hisoblab, id -> qarz map qaytaradi */
async function computeDebts(
  members: MemberDocument[],
  lessonFee: number,
): Promise<Map<string, number>> {
  const entries = await Promise.all(
    members.map(async (m) => [String(m._id), await getMemberDebt(m._id, lessonFee)] as const),
  );
  return new Map(entries);
}

/** Dars hisoboti — guruhga yuboriladi */
export async function buildLessonReport(
  group: GroupDocument,
  lesson: LessonDocument,
  members: MemberDocument[],
  draft: AttendanceDraft,
): Promise<string> {
  const debts = await computeDebts(members, group.lessonFee);
  const present = members.filter((m) => draft[String(m._id)] === 'present');
  const absent = members.filter((m) => draft[String(m._id)] === 'absent');

  const lines: string[] = [];
  lines.push(`📚 <b>Dars #${lesson.number}</b> — ${formatDate(lesson.date ?? new Date())}`);
  lines.push('');

  lines.push(`✅ <b>Kelganlar (${present.length}):</b>`);
  if (present.length) {
    present.forEach((m, i) => lines.push(`${i + 1}. ${escapeHtml(m.fullName)}`));
  } else {
    lines.push("— yo'q —");
  }
  lines.push('');

  lines.push(`❌ <b>Kelmaganlar (${absent.length}):</b>`);
  if (absent.length) {
    absent.forEach((m, i) =>
      lines.push(`${i + 1}. ${escapeHtml(m.fullName)} — <b>Qarz: ${formatSum(group.lessonFee)}</b>`),
    );
  } else {
    lines.push("— yo'q —");
  }
  lines.push('');

  lines.push('📖 <b>Progress:</b>');
  members.forEach((m) => {
    lines.push('');
    lines.push(
      memberProgressLine(m.fullName, m.currentPage ?? 0, m.direction as Direction, group.totalPages),
    );
  });
  lines.push('');

  const totalDebt = [...debts.values()].reduce((a, b) => a + Math.max(0, b), 0);
  lines.push(`💰 <b>Umumiy qarzdorlik: ${formatSum(totalDebt)}</b>`);

  return lines.join('\n');
}

const RANK_ICONS = ['🥇', '🥈', '🥉'];
function rankIcon(index: number): string {
  return RANK_ICONS[index] ?? `${index + 1}.`;
}

/** Progress hisoboti — chiroyli, reyting bo'yicha */
export function buildProgressReport(group: GroupDocument, members: MemberDocument[]): string {
  const title = escapeHtml(group.title || 'Guruh');
  const lines: string[] = [];
  lines.push(`📖 <b>Progress — ${title}</b>`);
  lines.push(`📚 Umumiy hajm: <b>${group.totalPages}</b> bet`);
  lines.push('➖➖➖➖➖➖➖➖➖➖');

  if (!members.length) {
    lines.push('');
    lines.push("👤 Hali a'zo yo'q.");
    return lines.join('\n');
  }

  // Foiz bo'yicha kamayish tartibida (reyting)
  const ranked = [...members].sort(
    (a, b) =>
      progressPercent(b.currentPage ?? 0, group.totalPages, b.direction as Direction) -
      progressPercent(a.currentPage ?? 0, group.totalPages, a.direction as Direction),
  );

  let sumPct = 0;
  ranked.forEach((m, i) => {
    const page = m.currentPage ?? 0;
    const dir = m.direction as Direction;
    const pct = progressPercent(page, group.totalPages, dir);
    sumPct += pct;
    const read = readPages(page, group.totalPages, dir);

    lines.push('');
    lines.push(`${rankIcon(i)} <b>${escapeHtml(m.fullName)}</b>`);
    lines.push(`<code>${progressBar(pct)}</code> ${pct.toFixed(1)}%`);
    lines.push(`📄 ${page}-bet · ${DIRECTION_LABEL[dir]} · o'qildi ${read}/${group.totalPages}`);
  });

  lines.push('➖➖➖➖➖➖➖➖➖➖');
  lines.push(`📊 O'rtacha: <b>${(sumPct / ranked.length).toFixed(1)}%</b>`);
  return lines.join('\n');
}

/** Qarzlar hisoboti — chiroyli, eng ko'p qarzdor tepada */
export async function buildDebtsReport(
  group: GroupDocument,
  members: MemberDocument[],
): Promise<string> {
  const title = escapeHtml(group.title || 'Guruh');
  const lines: string[] = [];
  lines.push(`💰 <b>Qarzlar — ${title}</b>`);
  lines.push(`📌 Har dars: <b>${formatSum(group.lessonFee)}</b>`);
  lines.push('➖➖➖➖➖➖➖➖➖➖');

  if (!members.length) {
    lines.push('');
    lines.push("👤 Hali a'zo yo'q.");
    return lines.join('\n');
  }

  // Har a'zoning tafsilotini olib, qarz bo'yicha kamayish tartibida
  const details = await Promise.all(
    members.map(async (m) => ({
      member: m,
      detail: await getMemberDebtDetail(m._id, group.lessonFee),
    })),
  );
  details.sort((a, b) => b.detail.debt - a.detail.debt);

  let totalDebt = 0;
  let debtorCount = 0;

  details.forEach(({ member, detail }, i) => {
    const { absentCount, paid, debt } = detail;
    if (debt > 0) {
      totalDebt += debt;
      debtorCount += 1;
    }
    const icon = debt > 0 ? '🔴' : debt < 0 ? '🔵' : '🟢';
    const status =
      debt > 0
        ? `<b>${formatSum(debt)}</b> qarz`
        : debt < 0
          ? `oldindan ${formatSum(-debt)}`
          : 'qarzsiz';

    lines.push('');
    lines.push(`${i + 1}. ${icon} <b>${escapeHtml(member.fullName)}</b> — ${status}`);
    lines.push(`   📉 ${absentCount} dars qoldirgan · 💵 ${formatSum(paid)} to'langan`);
  });

  lines.push('➖➖➖➖➖➖➖➖➖➖');
  lines.push(`🧮 Qarzdorlar: <b>${debtorCount}</b> kishi`);
  lines.push(`💰 Umumiy qarz: <b>${formatSum(totalDebt)}</b>`);
  return lines.join('\n');
}
