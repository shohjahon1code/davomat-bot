import { bot } from '../bot';
import { view, getActiveGroup } from '../helpers';
import { backKeyboard } from '../keyboards';
import { InlineKeyboard } from 'grammy';
import { listActiveMembers } from '../../services/memberService';
import { buildProgressReport, buildDebtsReport } from '../../services/reportFormatter';

// Progress hisoboti
bot.callbackQuery('rep:progress', async (ctx) => {
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const members = await listActiveMembers(group.chatId);
  const text = buildProgressReport(group, members);
  const kb = new InlineKeyboard()
    .text('📤 Guruhga yuborish', 'rep:progress:send')
    .row()
    .text('⬅️ Orqaga', 'main');
  await view(ctx, text, kb);
});

bot.callbackQuery('rep:progress:send', async (ctx) => {
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const members = await listActiveMembers(group.chatId);
  const text = buildProgressReport(group, members);
  await ctx.api.sendMessage(group.chatId, text, { parse_mode: 'HTML' }).catch(() => {});
  await ctx.answerCallbackQuery({ text: 'Guruhga yuborildi ✅' });
});

// Qarzlar hisoboti
bot.callbackQuery('rep:debts', async (ctx) => {
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const members = await listActiveMembers(group.chatId);
  const text = await buildDebtsReport(group, members);
  const kb = new InlineKeyboard()
    .text('📤 Guruhga yuborish', 'rep:debts:send')
    .row()
    .text('⬅️ Orqaga', 'main');
  await view(ctx, text, kb);
});

bot.callbackQuery('rep:debts:send', async (ctx) => {
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const members = await listActiveMembers(group.chatId);
  const text = await buildDebtsReport(group, members);
  await ctx.api.sendMessage(group.chatId, text, { parse_mode: 'HTML' }).catch(() => {});
  await ctx.answerCallbackQuery({ text: 'Guruhga yuborildi ✅' });
});
