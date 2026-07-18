import { InlineKeyboard } from 'grammy';
import { MemberDocument } from '../db/models/Member';
import { GroupDocument } from '../db/models/Group';
import { AttendanceDraft } from '../services/attendanceService';

export function mainMenuKeyboard(multipleGroups: boolean): InlineKeyboard {
  const kb = new InlineKeyboard()
    .text('📋 Davomat kiritish', 'att:start')
    .row()
    .text("👥 A'zolar", 'mem:menu')
    .text('📖 Progress', 'rep:progress')
    .row()
    .text('💰 Qarzlar', 'rep:debts')
    .text("💵 To'lov", 'pay:start')
    .row()
    .text('📿 Fiqhiy qoida', 'fiqh:menu')
    .text('⚙️ Sozlamalar', 'set:menu');
  if (multipleGroups) {
    kb.row().text('🔁 Guruhni almashtirish', 'grp:list');
  }
  return kb;
}

export function backKeyboard(target = 'main'): InlineKeyboard {
  return new InlineKeyboard().text('⬅️ Orqaga', target);
}

export function groupPickerKeyboard(groups: GroupDocument[]): InlineKeyboard {
  const kb = new InlineKeyboard();
  groups.forEach((g) => {
    kb.text(g.title || `Guruh ${g.chatId}`, `grp:set:${g.chatId}`).row();
  });
  kb.text('⬅️ Orqaga', 'main');
  return kb;
}

export function membersMenuKeyboard(): InlineKeyboard {
  return new InlineKeyboard()
    .text("➕ A'zo qo'shish", 'mem:add')
    .row()
    .text("📋 A'zolar ro'yxati", 'mem:list')
    .row()
    .text('⬅️ Orqaga', 'main');
}

export function membersListKeyboard(members: MemberDocument[]): InlineKeyboard {
  const kb = new InlineKeyboard();
  members.forEach((m) => {
    kb.text(`${m.fullName} (${m.currentPage ?? 0} bet)`, `mem:v:${m._id}`).row();
  });
  kb.text('➕ Qo‘shish', 'mem:add').row();
  kb.text('⬅️ Orqaga', 'mem:menu');
  return kb;
}

export function memberDetailKeyboard(memberId: string): InlineKeyboard {
  return new InlineKeyboard()
    .text('📖 Bet o‘zgartirish', `mem:page:${memberId}`)
    .text('✏️ Ism', `mem:rename:${memberId}`)
    .row()
    .text("🔀 Yo'nalish (boshidan/orqadan)", `mem:dirtoggle:${memberId}`)
    .row()
    .text("💵 To'lov qo'shish", `pay:m:${memberId}`)
    .row()
    .text("🗑 O'chirish", `mem:del:${memberId}`)
    .row()
    .text('⬅️ Orqaga', 'mem:list');
}

/** Yangi a'zo qo'shishda yo'nalish tanlash */
export function directionPickKeyboard(): InlineKeyboard {
  return new InlineKeyboard()
    .text('📖 Boshidan (1 → 604)', 'mem:adddir:front')
    .row()
    .text('📖 Orqadan (604 → 1)', 'mem:adddir:back')
    .row()
    .text('⬅️ Bekor', 'mem:menu');
}

export function confirmDeleteKeyboard(memberId: string): InlineKeyboard {
  return new InlineKeyboard()
    .text('✅ Ha, o‘chirish', `mem:delok:${memberId}`)
    .text('❌ Yo‘q', `mem:v:${memberId}`);
}

export function settingsKeyboard(): InlineKeyboard {
  return new InlineKeyboard()
    .text('💵 Dars narxi', 'set:fee')
    .row()
    .text('📄 Umumiy bet soni', 'set:pages')
    .row()
    .text("🔀 Standart yo'nalish", 'set:dirtoggle')
    .row()
    .text('⬅️ Orqaga', 'main');
}

/** Davomat toggling klaviaturasi */
export function attendanceKeyboard(
  members: MemberDocument[],
  draft: AttendanceDraft,
): InlineKeyboard {
  const kb = new InlineKeyboard();
  members.forEach((m) => {
    const status = draft[String(m._id)] ?? 'present';
    const mark = status === 'present' ? '✅' : '❌';
    kb.text(`${mark} ${m.fullName}`, `att:t:${m._id}`).row();
  });
  kb.text('💾 Saqlash', 'att:save').text('✖️ Bekor', 'main');
  return kb;
}

/** Kunlik qoida bosh menyusi */
export function fiqhMenuKeyboard(): InlineKeyboard {
  return new InlineKeyboard()
    .text('📤 Qoida yuborish', 'fiqh:add')
    .row()
    .text('📋 Tarix', 'fiqh:list')
    .row()
    .text('⬅️ Orqaga', 'main');
}

/** Qoidalar tarixi (har biri alohida) */
export function fiqhListKeyboard(
  rules: { _id: unknown; number?: number; text: string }[],
): InlineKeyboard {
  const kb = new InlineKeyboard();
  rules.forEach((r) => {
    const preview = r.text.length > 32 ? `${r.text.slice(0, 32)}…` : r.text;
    kb.text(`#${r.number ?? 0} ${preview}`, `fiqh:v:${r._id}`).row();
  });
  kb.text('📤 Yangi yuborish', 'fiqh:add').row();
  kb.text('⬅️ Orqaga', 'fiqh:menu');
  return kb;
}

/** Qoida tafsiloti */
export function fiqhDetailKeyboard(id: string): InlineKeyboard {
  return new InlineKeyboard()
    .text('🔁 Guruhga qayta yuborish', `fiqh:resend:${id}`)
    .row()
    .text("🗑 O'chirish", `fiqh:del:${id}`)
    .row()
    .text('⬅️ Orqaga', 'fiqh:list');
}

export function confirmRuleDeleteKeyboard(id: string): InlineKeyboard {
  return new InlineKeyboard()
    .text('✅ Ha, o‘chirish', `fiqh:delok:${id}`)
    .text('❌ Yo‘q', `fiqh:v:${id}`);
}

/** A'zoni tanlash (to'lov uchun) */
export function memberSelectKeyboard(members: MemberDocument[], prefix: string): InlineKeyboard {
  const kb = new InlineKeyboard();
  members.forEach((m) => {
    kb.text(m.fullName, `${prefix}${m._id}`).row();
  });
  kb.text('⬅️ Orqaga', 'main');
  return kb;
}
