import { InlineKeyboard } from 'grammy';
import { bot } from '../bot';
import { MyContext } from '../types';
import { view, getActiveGroup, clearFlow } from '../helpers';
import { mainMenuKeyboard } from '../keyboards';
import { GroupDocument } from '../../db/models/Group';
import { Lesson } from '../../db/models/Lesson';
import { getMember, setMemberPage, listActiveMembers } from '../../services/memberService';
import { buildLessonReport } from '../../services/reportFormatter';
import {
  Direction,
  DIRECTION_LABEL,
  readPages,
  formatProgressPercent,
  computeNewPage,
} from '../../services/progressService';
import { escapeHtml } from '../../utils/format';

const skipStopKeyboard = new InlineKeyboard()
  .text('⏭ O‘tkazish', 'lpg:skip')
  .text('✖️ To‘xtatish', 'lpg:stop');

/** Navbatdagi a'zo uchun bet so'raydi yoki tugagan bo'lsa hisobotni yuboradi */
export async function promptNextLessonPage(ctx: MyContext): Promise<void> {
  const state = ctx.session.lessonPages;
  const group = await getActiveGroup(ctx);
  if (!state || !group) {
    await finishLessonPages(ctx);
    return;
  }
  if (state.index >= state.ids.length) {
    await finishLessonPages(ctx);
    return;
  }

  const member = await getMember(state.ids[state.index]);
  if (!member) {
    // yo'q bo'lsa keyingisiga o'tamiz
    state.index += 1;
    await promptNextLessonPage(ctx);
    return;
  }

  const dir: Direction = member.direction === 'back' ? 'back' : 'front';
  const page = member.currentPage ?? 0;
  const read = readPages(page, group.totalPages, dir);
  ctx.session.step = 'lesson_pages';

  const text =
    `📖 <b>Bet yangilash</b> (${state.index + 1}/${state.ids.length})\n\n` +
    `👤 <b>${escapeHtml(member.fullName)}</b> — ${DIRECTION_LABEL[dir]}\n` +
    `Hozir: ${page}-bet · o'qildi ${read}/${group.totalPages}\n\n` +
    `Nechта bet o'qidi? Kiriting:\n` +
    `• qo'shish: <code>+3</code>\n` +
    `• to'liq bet: <code>210</code>\n` +
    `• o'zgarmasa: <code>0</code> yoki ⏭`;

  await view(ctx, text, skipStopKeyboard);
}

/** Matnli javobni qayta ishlaydi (textRouter dan chaqiriladi) */
export async function handleLessonPageText(
  ctx: MyContext,
  text: string,
  group: GroupDocument,
): Promise<void> {
  const state = ctx.session.lessonPages;
  if (!state) return;

  const member = await getMember(state.ids[state.index]);
  if (member) {
    const trimmed = text.trim();
    // "0" => o'zgartirmaslik
    if (trimmed !== '0' && trimmed !== '+0' && trimmed !== '-0') {
      const dir: Direction = member.direction === 'back' ? 'back' : 'front';
      const newPage = computeNewPage(trimmed, member.currentPage ?? 0, group.totalPages, dir);
      if (newPage === null) {
        await ctx.reply(
          `To'g'ri kiriting: <code>+3</code>, <code>210</code> yoki <code>0</code>`,
          { parse_mode: 'HTML' },
        );
        return; // shu a'zoda qolamiz
      }
      await setMemberPage(String(member._id), newPage);
      const read = readPages(newPage, group.totalPages, dir);
      await ctx.reply(
        `✅ ${escapeHtml(member.fullName)}: ${newPage}-bet · o'qildi ${read}/${group.totalPages} (${formatProgressPercent(newPage, group.totalPages, dir)})`,
        { parse_mode: 'HTML' },
      );
    }
  }

  state.index += 1;
  await promptNextLessonPage(ctx);
}

/** Bet yig'ish tugadi — dars hisobotini guruhga yuboradi */
async function finishLessonPages(ctx: MyContext): Promise<void> {
  const group = await getActiveGroup(ctx);
  const pending = ctx.session.pendingReport;
  const draft = ctx.session.attendance;

  if (group && pending && draft) {
    const lesson = await Lesson.findById(pending.lessonId).exec();
    const members = await listActiveMembers(group.chatId);
    if (lesson) {
      const report = await buildLessonReport(group, lesson, members, draft);
      try {
        await ctx.api.sendMessage(group.chatId, report, { parse_mode: 'HTML' });
      } catch (e) {
        console.error('Guruhga yuborishda xato:', e);
      }
    }
  }

  const num = ctx.session.pendingReport?.lessonNumber;
  clearFlow(ctx);
  ctx.session.attendance = undefined;
  ctx.session.lessonPages = undefined;
  ctx.session.pendingReport = undefined;

  await view(
    ctx,
    `✅ Dars${num ? ` #${num}` : ''} yakunlandi va hisobot guruhga yuborildi.`,
    mainMenuKeyboard(false),
  );
}

bot.callbackQuery('lpg:skip', async (ctx) => {
  const state = ctx.session.lessonPages;
  if (state) state.index += 1;
  await ctx.answerCallbackQuery({ text: 'O‘tkazildi' }).catch(() => {});
  await promptNextLessonPage(ctx);
});

bot.callbackQuery('lpg:stop', async (ctx) => {
  await ctx.answerCallbackQuery({ text: 'To‘xtatildi' }).catch(() => {});
  await finishLessonPages(ctx);
});
