import { InlineKeyboard } from 'grammy';
import { MyContext } from './types';
import { Group, GroupDocument } from '../db/models/Group';

/**
 * Xabarni ko'rsatadi: callback bo'lsa tahrirlaydi, aks holda yangi xabar yuboradi.
 */
export async function view(
  ctx: MyContext,
  text: string,
  keyboard?: InlineKeyboard,
): Promise<void> {
  const extra = {
    parse_mode: 'HTML' as const,
    reply_markup: keyboard,
  };
  if (ctx.callbackQuery) {
    try {
      await ctx.editMessageText(text, extra);
    } catch {
      await ctx.reply(text, extra);
    }
    await ctx.answerCallbackQuery().catch(() => {});
  } else {
    await ctx.reply(text, extra);
  }
}

/** Foydalanuvchi admin bo'lgan barcha guruhlar */
export function adminGroups(userId: number): Promise<GroupDocument[]> {
  return Group.find({ adminIds: userId }).sort({ createdAt: 1 }).exec();
}

/**
 * Joriy faol guruhni qaytaradi (agar yo'q bo'lsa birinchisini tanlaydi).
 * Admin hech qanday guruhga ega bo'lmasa null.
 */
export async function getActiveGroup(ctx: MyContext): Promise<GroupDocument | null> {
  const userId = ctx.from?.id;
  if (!userId) return null;
  const groups = await adminGroups(userId);
  if (!groups.length) return null;
  let active = groups.find((g) => g.chatId === ctx.session.activeGroupId);
  if (!active) {
    active = groups[0];
    ctx.session.activeGroupId = active.chatId;
  }
  return active;
}

/** Sessiyadagi vaqtinchalik holatni tozalaydi */
export function clearFlow(ctx: MyContext): void {
  ctx.session.step = undefined;
  ctx.session.targetMemberId = undefined;
  ctx.session.temp = undefined;
}
