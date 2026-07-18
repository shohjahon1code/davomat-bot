import { bot } from '../bot';
import { getActiveGroup, clearFlow } from '../helpers';
import { mainMenuKeyboard, memberDetailKeyboard, directionPickKeyboard } from '../keyboards';
import { Group } from '../../db/models/Group';
import {
  createMember,
  setMemberPage,
  renameMember,
  getMember,
} from '../../services/memberService';
import { getMemberDebt } from '../../services/debtService';
import {
  Direction,
  DIRECTION_LABEL,
  readPages,
  formatProgressPercent,
  computeNewPage,
} from '../../services/progressService';
import { Payment } from '../../db/models/Payment';
import { escapeHtml, formatSum } from '../../utils/format';
import { handleLessonPageText } from './lessonPages';
import { addRule, formatRuleMessage } from '../../services/fiqhService';
import { fiqhMenuKeyboard } from '../keyboards';

function parsePositiveInt(text: string): number | null {
  const n = Number(text.replace(/[\s.]/g, '').trim());
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n);
}

// Faqat lichkadagi matnli xabarlar, step o'rnatilgan bo'lsa
bot.on('message:text', async (ctx) => {
  if (ctx.chat.type !== 'private') return;
  const step = ctx.session.step;
  if (!step) return; // step yo'q — e'tibor bermaymiz

  const text = ctx.message.text.trim();
  const group = await getActiveGroup(ctx);
  if (!group) {
    await ctx.reply('Avval /start bosing.');
    return;
  }

  switch (step) {
    case 'add_member_name': {
      if (text.length < 2) {
        await ctx.reply('Ism juda qisqa. Qaytadan yuboring:');
        return;
      }
      ctx.session.temp = { name: text };
      ctx.session.step = undefined; // yo'nalishni tugma orqali tanlaydi
      await ctx.reply(
        `📖 <b>${escapeHtml(text)}</b> Qur'onni qay tarzda o'qiydi?`,
        { parse_mode: 'HTML', reply_markup: directionPickKeyboard() },
      );
      return;
    }

    case 'add_member_page': {
      const page = parsePositiveInt(text);
      if (page === null || page > group.totalPages) {
        await ctx.reply(`0 dan ${group.totalPages} gacha son yuboring:`);
        return;
      }
      const name = ctx.session.temp?.name ?? 'Nomsiz';
      const direction: Direction = ctx.session.temp?.direction === 'back' ? 'back' : 'front';
      const member = await createMember(group.chatId, name, page, direction);
      const read = readPages(page, group.totalPages, direction);
      clearFlow(ctx);
      await ctx.reply(
        `✅ <b>${escapeHtml(name)}</b> qo'shildi.\n` +
          `Yo'nalish: ${DIRECTION_LABEL[direction]}\n` +
          `Bet: ${page}-bet · o'qildi ${read}/${group.totalPages} (${formatProgressPercent(page, group.totalPages, direction)})`,
        { parse_mode: 'HTML', reply_markup: memberDetailKeyboard(String(member._id)) },
      );
      return;
    }

    case 'edit_member_name': {
      const id = ctx.session.targetMemberId;
      if (!id) return;
      await renameMember(id, text);
      clearFlow(ctx);
      await ctx.reply('✅ Ism yangilandi.', { reply_markup: memberDetailKeyboard(id) });
      return;
    }

    case 'set_page': {
      const id = ctx.session.targetMemberId;
      if (!id) return;
      const current = await getMember(id);
      if (!current) {
        clearFlow(ctx);
        await ctx.reply("A'zo topilmadi.");
        return;
      }
      const dir: Direction = current.direction === 'back' ? 'back' : 'front';
      const page = computeNewPage(text, current.currentPage ?? 0, group.totalPages, dir);
      if (page === null) {
        await ctx.reply(
          `To'g'ri kiriting:\n• to'liq bet: <code>210</code>\n• qo'shish: <code>+11</code>\n• ayirish: <code>-3</code>`,
          { parse_mode: 'HTML' },
        );
        return;
      }
      await setMemberPage(id, page);
      const read = readPages(page, group.totalPages, dir);
      clearFlow(ctx);
      await ctx.reply(
        `✅ Bet yangilandi: ${page}-bet (${DIRECTION_LABEL[dir]}) · o'qildi ${read}/${group.totalPages} (${formatProgressPercent(page, group.totalPages, dir)}).`,
        { reply_markup: memberDetailKeyboard(id) },
      );
      return;
    }

    case 'lesson_pages': {
      await handleLessonPageText(ctx, text, group);
      return;
    }

    case 'add_payment_amount': {
      const id = ctx.session.targetMemberId;
      if (!id) return;
      const amount = parsePositiveInt(text);
      if (amount === null || amount === 0) {
        await ctx.reply('To\'g\'ri summa yuboring (masalan: 200000):');
        return;
      }
      const member = await getMember(id);
      if (!member) {
        clearFlow(ctx);
        await ctx.reply("A'zo topilmadi.");
        return;
      }
      await Payment.create({ memberId: member._id, groupId: group.chatId, amount });
      const debt = await getMemberDebt(member._id, group.lessonFee);
      clearFlow(ctx);
      const debtLabel =
        debt > 0
          ? `Qolgan qarz: ${formatSum(debt)}`
          : debt < 0
            ? `Oldindan to'langan: ${formatSum(-debt)}`
            : 'Qarzsiz ✅';
      await ctx.reply(
        `✅ ${escapeHtml(member.fullName)} — ${formatSum(amount)} to'lov qabul qilindi.\n${debtLabel}`,
        { parse_mode: 'HTML', reply_markup: memberDetailKeyboard(id) },
      );
      return;
    }

    case 'set_fee': {
      const fee = parsePositiveInt(text);
      if (fee === null || fee === 0) {
        await ctx.reply('To\'g\'ri summa yuboring:');
        return;
      }
      await Group.updateOne({ chatId: group.chatId }, { $set: { lessonFee: fee } });
      clearFlow(ctx);
      await ctx.reply(`✅ Dars narxi: ${formatSum(fee)}`, {
        reply_markup: mainMenuKeyboard(false),
      });
      return;
    }

    case 'set_total_pages': {
      const pages = parsePositiveInt(text);
      if (pages === null || pages === 0) {
        await ctx.reply('To\'g\'ri son yuboring (masalan: 604):');
        return;
      }
      await Group.updateOne({ chatId: group.chatId }, { $set: { totalPages: pages } });
      clearFlow(ctx);
      await ctx.reply(`✅ Umumiy bet soni: ${pages}`, {
        reply_markup: mainMenuKeyboard(false),
      });
      return;
    }

    case 'add_rule_text': {
      if (text.length < 3) {
        await ctx.reply('Qoida matni juda qisqa. Qaytadan yuboring:');
        return;
      }
      const rule = await addRule(group.chatId, text, ctx.from?.id);
      clearFlow(ctx);
      try {
        await ctx.api.sendMessage(
          group.chatId,
          formatRuleMessage(rule.text, rule.number ?? 0),
          { parse_mode: 'HTML' },
        );
        await ctx.reply(
          `✅ Qoida #${rule.number} guruhga yuborildi.\n\nYana yuborish uchun matn yozing yoki menyuga qayting.`,
          { parse_mode: 'HTML', reply_markup: fiqhMenuKeyboard() },
        );
        // Ketma-ket yuborish qulay bo'lishi uchun step qayta yoqiladi
        ctx.session.step = 'add_rule_text';
      } catch {
        await ctx.reply(
          "⚠️ Guruhga yuborib bo'lmadi. Bot guruhda va xabar yuborish huquqiga ega ekanini tekshiring.",
          { reply_markup: fiqhMenuKeyboard() },
        );
      }
      return;
    }

    default:
      clearFlow(ctx);
  }
});
