import { bot } from '../bot';
import { view, getActiveGroup } from '../helpers';
import { settingsKeyboard, backKeyboard } from '../keyboards';
import { formatSum } from '../../utils/format';
import { Group } from '../../db/models/Group';
import { Direction, DIRECTION_LABEL } from '../../services/progressService';

bot.callbackQuery('set:menu', async (ctx) => {
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const dir: Direction = group.defaultDirection === 'back' ? 'back' : 'front';
  const text =
    `⚙️ <b>Sozlamalar</b>\n\n` +
    `💵 Dars narxi: ${formatSum(group.lessonFee)}\n` +
    `📄 Umumiy bet soni: ${group.totalPages}\n` +
    `🔀 Standart yo'nalish: ${DIRECTION_LABEL[dir]}`;
  await view(ctx, text, settingsKeyboard());
});

bot.callbackQuery('set:dirtoggle', async (ctx) => {
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const next: Direction = group.defaultDirection === 'back' ? 'front' : 'back';
  await Group.updateOne({ chatId: group.chatId }, { $set: { defaultDirection: next } });
  const text =
    `⚙️ <b>Sozlamalar</b>\n\n` +
    `💵 Dars narxi: ${formatSum(group.lessonFee)}\n` +
    `📄 Umumiy bet soni: ${group.totalPages}\n` +
    `🔀 Standart yo'nalish: <b>${DIRECTION_LABEL[next]}</b>`;
  await view(ctx, text, settingsKeyboard());
});

bot.callbackQuery('set:fee', async (ctx) => {
  ctx.session.step = 'set_fee';
  await view(ctx, "💵 Yangi dars narxini yuboring (masalan: 200000):", backKeyboard('set:menu'));
});

bot.callbackQuery('set:pages', async (ctx) => {
  ctx.session.step = 'set_total_pages';
  await view(ctx, '📄 Umumiy bet sonini yuboring (masalan: 604):', backKeyboard('set:menu'));
});
