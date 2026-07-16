import { Types } from 'mongoose';
import { Attendance } from '../db/models/Attendance';
import { Payment } from '../db/models/Payment';

export interface DebtDetail {
  absentCount: number; // qoldirilgan darslar soni
  charged: number; // jami hisoblangan (absentCount * fee)
  paid: number; // jami to'langan
  debt: number; // qolgan qarz (charged - paid)
}

/**
 * A'zoning qarz tafsiloti.
 * qarz = (qoldirilgan darslar soni * dars narxi) - jami to'lovlar
 */
export async function getMemberDebtDetail(
  memberId: Types.ObjectId,
  lessonFee: number,
): Promise<DebtDetail> {
  const [absentCount, payAgg] = await Promise.all([
    Attendance.countDocuments({ memberId, status: 'absent' }),
    Payment.aggregate<{ _id: null; total: number }>([
      { $match: { memberId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ]);
  const paid = payAgg[0]?.total ?? 0;
  const charged = absentCount * lessonFee;
  return { absentCount, charged, paid, debt: charged - paid };
}

/** A'zoning qolgan qarzi (raqam) */
export async function getMemberDebt(memberId: Types.ObjectId, lessonFee: number): Promise<number> {
  return (await getMemberDebtDetail(memberId, lessonFee)).debt;
}

/** A'zoning qoldirgan darslari soni */
export function getAbsentCount(memberId: Types.ObjectId): Promise<number> {
  return Attendance.countDocuments({ memberId, status: 'absent' }).exec();
}
