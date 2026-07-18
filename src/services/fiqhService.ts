import { FiqhRule, FiqhRuleDocument } from '../db/models/FiqhRule';
import { escapeHtml } from '../utils/format';

/** Yangi qoida yozadi (tartib raqami avtomatik) */
export async function addRule(
  groupId: number,
  text: string,
  createdBy?: number,
): Promise<FiqhRuleDocument> {
  const count = await FiqhRule.countDocuments({ groupId });
  return FiqhRule.create({ groupId, text, number: count + 1, createdBy });
}

/** Guruhning barcha qoidalari (eng yangisi tepada) */
export function listRules(groupId: number): Promise<FiqhRuleDocument[]> {
  return FiqhRule.find({ groupId }).sort({ number: -1 }).exec();
}

export function getRule(id: string): Promise<FiqhRuleDocument | null> {
  return FiqhRule.findById(id).exec();
}

export function countRules(groupId: number): Promise<number> {
  return FiqhRule.countDocuments({ groupId }).exec();
}

export async function deleteRule(id: string): Promise<void> {
  await FiqhRule.deleteOne({ _id: id });
}

/** Guruhga yuboriladigan qoida xabarini chiroyli formatlaydi */
export function formatRuleMessage(text: string, number: number): string {
  return (
    `📿 <b>Fiqhiy qoida #${number}</b>\n` +
    `➖➖➖➖➖➖➖➖➖➖\n\n` +
    `${escapeHtml(text)}\n\n` +
    `➖➖➖➖➖➖➖➖➖➖\n` +
    `<i>🤲 O'qib, amal qilaylik — barchamizga manfaat bo'lsin.</i>`
  );
}
