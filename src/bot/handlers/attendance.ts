import { bot } from '../bot';
import { view, getActiveGroup } from '../helpers';
import { attendanceKeyboard, mainMenuKeyboard } from '../keyboards';
import { listActiveMembers } from '../../services/memberService';
import { saveLessonAttendance } from '../../services/attendanceService';
import { promptNextLessonPage } from './lessonPages';

const PROMPT =
  "📋 <b>Davomat</b>\n\nHar a'zoni bosib holatini almashtiring:\n✅ = keldi, ❌ = kelmadi\n\nTayyor bo'lsa <b>💾 Saqlash</b> ni bosing.";

// Davomatni boshlash
bot.callbackQuery('att:start', async (ctx) => {
  const group = await getActiveGroup(ctx);
  if (!group) return;
  const members = await listActiveMembers(group.chatId);
  if (!members.length) {
    await view(ctx, "Avval a'zo qo'shing (👥 A'zolar).", mainMenuKeyboard(false));
    return;
  }
  // Standart: hamma keldi
  const draft: Record<string, 'present' | 'absent'> = {};
  members.forEach((m) => (draft[String(m._id)] = 'present'));
  ctx.session.attendance = draft;
  await view(ctx, PROMPT, attendanceKeyboard(members, draft));
});

// Holatni almashtirish
bot.callbackQuery(/^att:t:(.+)$/, async (ctx) => {
  const group = await getActiveGroup(ctx);
  if (!group || !ctx.session.attendance) {
    await ctx.answerCallbackQuery({ text: 'Sessiya tugagan, qaytadan boshlang.' });
    return;
  }
  const id = ctx.match[1];
  const draft = ctx.session.attendance;
  draft[id] = draft[id] === 'present' ? 'absent' : 'present';

  const members = await listActiveMembers(group.chatId);
  try {
    await ctx.editMessageReplyMarkup({ reply_markup: attendanceKeyboard(members, draft) });
  } catch {
    /* xabar o'zgarmagan bo'lsa e'tibor bermaymiz */
  }
  await ctx.answerCallbackQuery().catch(() => {});
});

// Saqlash — davomat yoziladi, so'ng kelganlar uchun bet so'raladi
bot.callbackQuery('att:save', async (ctx) => {
  const group = await getActiveGroup(ctx);
  const userId = ctx.from?.id;
  if (!group || !userId || !ctx.session.attendance) {
    await ctx.answerCallbackQuery({ text: 'Sessiya topilmadi.' });
    return;
  }
  const draft = ctx.session.attendance;

  const lesson = await saveLessonAttendance(group.chatId, userId, draft);

  // Kelgan a'zolar — ular uchun ketma-ket bet so'raladi
  const presentIds = Object.keys(draft).filter((id) => draft[id] === 'present');

  ctx.session.pendingReport = { lessonId: String(lesson._id), lessonNumber: lesson.number };
  ctx.session.lessonPages = { ids: presentIds, index: 0 };
  // draft (session.attendance) hisobot uchun saqlanib turadi

  await ctx.answerCallbackQuery({ text: 'Davomat saqlandi ✅' }).catch(() => {});
  // Kelganlar bo'lsa bet so'raladi; bo'lmasa darrov hisobot yuboriladi
  await promptNextLessonPage(ctx);
});
