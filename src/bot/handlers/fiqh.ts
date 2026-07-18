import { bot } from '../bot';
import { view, getActiveGroup, clearFlow } from '../helpers';
import {
  fiqhMenuKeyboard,
  fiqhListKeyboard,
  fiqhDetailKeyboard,
  confirmRuleDeleteKeyboard,
  backKeyboard,
} from '../keyboards';
import {
  listRules,
  getRule,
  countRules,
  deleteRule,
  formatRuleMessage,
} from '../../services/fiqhService';
import { GroupDocument } from '../../db/models/Group';
import { escapeHtml, formatDate } from '../../utils/format';

/** Kunlik qoida bosh menyusi matni */
async function buildFiqhMenu(group: GroupDocument): Promise<string> {
  const total = await countRules(group.chatId);
  return (
    `📿 <b>Fiqhiy qoida</b>\n\n` +
    `Qoida matnini yozasiz — bot uni darhol <b>${escapeHtml(group.title || 'guruh')}</b>ga joylaydi. ` +
    `O'qilganda barchaga manfaat bo'ladi. 🤲\n\n` +
    `📚 Yuborilgan qoidalar: <b>${total}</b>`
  );
}

// Bosh menyu
bot.callbackQuery('fiqh:menu', async (ctx) => {
  clearFlow(ctx);
  const group = await getActiveGroup(ctx);
  if (!group) return;
  await view(ctx, await buildFiqhMenu(group), fiqhMenuKeyboard());
});

// Qoida yozish — matn so'rash
bot.callbackQuery('fiqh:add', async (ctx) => {
  ctx.session.step = 'add_rule_text';
  await view(
    ctx,
    "📤 <b>Qoida matnini yuboring.</b>\n\nMatnni yuborishingiz bilan bot uni guruhga joylaydi.",
    backKeyboard('fiqh:menu'),
  );
});

// Tarix
bot.callbackQuery('fiqh:list', async (ctx) => {
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const rules = await listRules(group.chatId);
  if (!rules.length) {
    await view(ctx, "Hali qoida yuborilmagan. 📤 orqali yuboring.", fiqhMenuKeyboard());
    return;
  }
  await view(ctx, `📋 <b>Tarix (${rules.length})</b>\nBirini tanlang:`, fiqhListKeyboard(rules));
});

// Tafsilot
bot.callbackQuery(/^fiqh:v:(.+)$/, async (ctx) => {
  const rule = await getRule(ctx.match[1]);
  if (!rule) {
    await view(ctx, 'Qoida topilmadi.', backKeyboard('fiqh:list'));
    return;
  }
  const when = rule.createdAt ? ` · ${formatDate(rule.createdAt as Date)}` : '';
  const text =
    `📿 <b>Qoida #${rule.number ?? 0}</b>${when}\n` +
    `➖➖➖➖➖➖➖➖➖➖\n\n` +
    `${escapeHtml(rule.text)}`;
  await view(ctx, text, fiqhDetailKeyboard(String(rule._id)));
});

// Qayta yuborish
bot.callbackQuery(/^fiqh:resend:(.+)$/, async (ctx) => {
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const rule = await getRule(ctx.match[1]);
  if (!rule) {
    await ctx.answerCallbackQuery({ text: 'Qoida topilmadi' }).catch(() => {});
    return;
  }
  try {
    await bot.api.sendMessage(group.chatId, formatRuleMessage(rule.text, rule.number ?? 0), {
      parse_mode: 'HTML',
    });
    await ctx.answerCallbackQuery({ text: 'Guruhga yuborildi ✅' }).catch(() => {});
  } catch {
    await ctx.answerCallbackQuery({ text: 'Xato: bot guruhda emasmi?' }).catch(() => {});
  }
});

// O'chirishni tasdiqlash
bot.callbackQuery(/^fiqh:del:(.+)$/, async (ctx) => {
  await view(ctx, "🗑 Bu qoida tarixdan o'chirilsinmi?", confirmRuleDeleteKeyboard(ctx.match[1]));
});

bot.callbackQuery(/^fiqh:delok:(.+)$/, async (ctx) => {
  await deleteRule(ctx.match[1]);
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const rules = await listRules(group.chatId);
  if (!rules.length) {
    await view(ctx, "✅ O'chirildi.", fiqhMenuKeyboard());
    return;
  }
  await view(ctx, "✅ O'chirildi.", fiqhListKeyboard(rules));
});
