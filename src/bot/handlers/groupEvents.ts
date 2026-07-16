import { bot } from '../bot';
import { Group } from '../../db/models/Group';

/**
 * Bot guruhga qo'shilganda / statusi o'zgarganda ishlaydi.
 * Qo'shgan odam avtomatik admin bo'ladi, Group yaratiladi.
 */
bot.on('my_chat_member', async (ctx) => {
  const upd = ctx.myChatMember;
  const status = upd.new_chat_member.status;
  const chat = ctx.chat;

  if (chat.type !== 'group' && chat.type !== 'supergroup') return;

  if (status === 'member' || status === 'administrator') {
    const addedBy = upd.from.id;
    await Group.updateOne(
      { chatId: chat.id },
      {
        $set: { title: chat.title ?? '' },
        $addToSet: { adminIds: addedBy },
      },
      { upsert: true, setDefaultsOnInsert: true },
    );

    await ctx.reply(
      "✅ Davomat boti qo'shildi!\n\n" +
        `Admin: <a href="tg://user?id=${addedBy}">boshqaruvchi</a>\n` +
        "Admin botga <b>lichkada /start</b> yozib boshqaradi. Hisobotlar shu guruhga chiqadi.",
      { parse_mode: 'HTML' },
    );
  }
});
