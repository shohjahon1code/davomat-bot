import { bot } from '../bot';
import { view, getActiveGroup } from '../helpers';
import { memberSelectKeyboard, backKeyboard } from '../keyboards';
import { listActiveMembers, getMember } from '../../services/memberService';

// To'lov — a'zoni tanlash
bot.callbackQuery('pay:start', async (ctx) => {
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const members = await listActiveMembers(group.chatId);
  if (!members.length) {
    await view(ctx, "Avval a'zo qo'shing.", backKeyboard('main'));
    return;
  }
  await view(ctx, "💵 To'lov qilgan a'zoni tanlang:", memberSelectKeyboard(members, 'pay:m:'));
});

// A'zo tanlandi — summa so'rash
bot.callbackQuery(/^pay:m:(.+)$/, async (ctx) => {
  const member = await getMember(ctx.match[1]);
  if (!member) return;
  ctx.session.step = 'add_payment_amount';
  ctx.session.targetMemberId = ctx.match[1];
  await view(
    ctx,
    `💵 <b>${member.fullName}</b> uchun to'lov summasini yuboring (masalan: 200000):`,
    backKeyboard(`mem:v:${ctx.match[1]}`),
  );
});
