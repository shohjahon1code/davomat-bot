import { bot } from '../bot';
import { MyContext } from '../types';
import { adminGroups, getActiveGroup, clearFlow, view } from '../helpers';
import { groupPickerKeyboard, mainMenuKeyboard } from '../keyboards';
import { escapeHtml, formatSum } from '../../utils/format';

export async function showMainMenu(ctx: MyContext): Promise<void> {
  const userId = ctx.from?.id;
  if (!userId) return;
  const groups = await adminGroups(userId);

  if (!groups.length) {
    await view(
      ctx,
      "👋 Salom!\n\nSiz hali hech qanday guruhga admin emassiz.\n\n" +
        "1️⃣ Botni Qur'on guruhingizga qo'shing.\n" +
        "2️⃣ Botni qo'shgan odam avtomatik admin bo'ladi.\n" +
        '3️⃣ Shu yerga qaytib /start bosing.',
    );
    return;
  }

  const group = await getActiveGroup(ctx);
  if (!group) return;

  const text =
    `👋 <b>Davomat boti</b>\n\n` +
    `Faol guruh: <b>${escapeHtml(group.title || 'Guruh')}</b>\n` +
    `Dars narxi: ${formatSum(group.lessonFee)}\n` +
    `Umumiy: ${group.totalPages} bet\n\n` +
    `Kerakli bo'limni tanlang 👇`;

  await view(ctx, text, mainMenuKeyboard(groups.length > 1));
}

bot.command('start', async (ctx) => {
  if (ctx.chat?.type !== 'private') {
    await ctx.reply("👋 Menga <b>lichkada</b> yozing va /start bosing.", { parse_mode: 'HTML' });
    return;
  }
  clearFlow(ctx);
  await showMainMenu(ctx);
});

bot.callbackQuery('main', async (ctx) => {
  clearFlow(ctx);
  await showMainMenu(ctx);
});

// Guruhni almashtirish
bot.callbackQuery('grp:list', async (ctx) => {
  const userId = ctx.from?.id;
  if (!userId) return;
  const groups = await adminGroups(userId);
  await view(ctx, 'Guruhni tanlang:', groupPickerKeyboard(groups));
});

bot.callbackQuery(/^grp:set:(-?\d+)$/, async (ctx) => {
  const chatId = Number(ctx.match[1]);
  ctx.session.activeGroupId = chatId;
  await showMainMenu(ctx);
});
