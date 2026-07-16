import { bot } from '../bot';
import { view, getActiveGroup, clearFlow } from '../helpers';
import {
  membersMenuKeyboard,
  membersListKeyboard,
  memberDetailKeyboard,
  confirmDeleteKeyboard,
  backKeyboard,
} from '../keyboards';
import {
  listActiveMembers,
  getMember,
  deactivateMember,
  setMemberDirection,
} from '../../services/memberService';
import { getMemberDebt } from '../../services/debtService';
import {
  Direction,
  DIRECTION_LABEL,
  readPages,
  formatProgressPercent,
} from '../../services/progressService';
import { escapeHtml, formatSum } from '../../utils/format';
import { MemberDocument } from '../../db/models/Member';
import { GroupDocument } from '../../db/models/Group';

/** A'zo tafsilot matnini yasaydi */
async function buildMemberDetail(group: GroupDocument, member: MemberDocument): Promise<string> {
  const page = member.currentPage ?? 0;
  const dir: Direction = member.direction === 'back' ? 'back' : 'front';
  const read = readPages(page, group.totalPages, dir);
  const debt = await getMemberDebt(member._id, group.lessonFee);
  const debtLabel =
    debt > 0 ? `<b>${formatSum(debt)}</b>` : debt < 0 ? `oldindan ${formatSum(-debt)}` : 'qarzsiz ✅';
  return (
    `👤 <b>${escapeHtml(member.fullName)}</b>\n\n` +
    `🔀 Yo'nalish: <b>${DIRECTION_LABEL[dir]}</b>\n` +
    `📖 Hozir: ${page}-bet\n` +
    `✅ O'qildi: ${read}/${group.totalPages} bet (${formatProgressPercent(page, group.totalPages, dir)})\n` +
    `💰 Qarz: ${debtLabel}` +
    (member.phone ? `\n📞 ${escapeHtml(member.phone)}` : '')
  );
}

// A'zolar menyusi
bot.callbackQuery('mem:menu', async (ctx) => {
  clearFlow(ctx);
  await view(ctx, "👥 <b>A'zolar</b>\n\nKerakli amalni tanlang:", membersMenuKeyboard());
});

// Ro'yxat
bot.callbackQuery('mem:list', async (ctx) => {
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const members = await listActiveMembers(group.chatId);
  if (!members.length) {
    await view(ctx, "Hali a'zo yo'q. ➕ tugmasi orqali qo'shing.", membersMenuKeyboard());
    return;
  }
  await view(ctx, `👥 <b>A'zolar (${members.length})</b>\nBirini tanlang:`, membersListKeyboard(members));
});

// A'zo qo'shish — ism so'rash
bot.callbackQuery('mem:add', async (ctx) => {
  ctx.session.step = 'add_member_name';
  ctx.session.temp = {};
  await view(ctx, "➕ Yangi a'zo ismini yuboring:", backKeyboard('mem:menu'));
});

// A'zo tafsiloti
bot.callbackQuery(/^mem:v:(.+)$/, async (ctx) => {
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const member = await getMember(ctx.match[1]);
  if (!member) {
    await view(ctx, "A'zo topilmadi.", membersMenuKeyboard());
    return;
  }
  const text = await buildMemberDetail(group, member);
  await view(ctx, text, memberDetailKeyboard(String(member._id)));
});

// Bet o'zgartirish
bot.callbackQuery(/^mem:page:(.+)$/, async (ctx) => {
  ctx.session.step = 'set_page';
  ctx.session.targetMemberId = ctx.match[1];
  await view(
    ctx,
    "📖 Betni yangilang:\n" +
      "• to'liq bet raqami: <code>210</code>\n" +
      "• yangi o'qilgan bet qo'shish: <code>+11</code>\n" +
      "• kamaytirish: <code>-3</code>",
    backKeyboard(`mem:v:${ctx.match[1]}`),
  );
});

// Ism o'zgartirish
bot.callbackQuery(/^mem:rename:(.+)$/, async (ctx) => {
  ctx.session.step = 'edit_member_name';
  ctx.session.targetMemberId = ctx.match[1];
  await view(ctx, '✏️ Yangi ismni yuboring:', backKeyboard(`mem:v:${ctx.match[1]}`));
});

// O'chirishni tasdiqlash
bot.callbackQuery(/^mem:del:(.+)$/, async (ctx) => {
  const member = await getMember(ctx.match[1]);
  if (!member) return;
  await view(
    ctx,
    `🗑 <b>${escapeHtml(member.fullName)}</b> ro'yxatdan olib tashlansinmi?\n(Davomat va qarz tarixi saqlanadi)`,
    confirmDeleteKeyboard(ctx.match[1]),
  );
});

bot.callbackQuery(/^mem:delok:(.+)$/, async (ctx) => {
  await deactivateMember(ctx.match[1]);
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const members = await listActiveMembers(group.chatId);
  await view(ctx, "✅ O'chirildi.", membersListKeyboard(members));
});

// Qo'shish oqimida yo'nalish tanlandi → bet so'rash
bot.callbackQuery(/^mem:adddir:(front|back)$/, async (ctx) => {
  const dir = ctx.match[1] as Direction;
  ctx.session.temp = { ...(ctx.session.temp ?? {}), direction: dir };
  ctx.session.step = 'add_member_page';
  const name = ctx.session.temp?.name ?? '';
  const hint =
    dir === 'back'
      ? "hozir nechanchi betda? (604 dan boshlab pastga; boshlamagan bo'lsa 0):"
      : "hozir nechanchi betda? (boshlamagan bo'lsa 0):";
  await view(
    ctx,
    `📖 <b>${escapeHtml(name)}</b> (${DIRECTION_LABEL[dir]}) — ${hint}`,
  );
});

// A'zo yo'nalishini almashtirish
bot.callbackQuery(/^mem:dirtoggle:(.+)$/, async (ctx) => {
  const id = ctx.match[1];
  const member = await getMember(id);
  if (!member) return;
  const next: Direction = member.direction === 'back' ? 'front' : 'back';
  await setMemberDirection(id, next);
  await ctx.answerCallbackQuery({ text: `Yo'nalish: ${DIRECTION_LABEL[next]}` }).catch(() => {});
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const updated = await getMember(id);
  if (!updated) return;
  const text = await buildMemberDetail(group, updated);
  await view(ctx, text, memberDetailKeyboard(id));
});
