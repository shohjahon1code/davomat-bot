# Davomat Bot — To'liq Reja

Qur'on o'qish/yodlash guruhi uchun **davomat + qarz + progress** Telegram boti.

## 1. Texnologiyalar

| Qatlam | Tanlov |
|--------|--------|
| Til | TypeScript |
| Bot framework | grammY |
| Interaktiv oqim | `@grammyjs/conversations` + `@grammyjs/menu` |
| DB | MongoDB (mongoose) |
| Config | dotenv |
| Dev | tsx (watch), tsc (build) |
| Deploy | Long polling (boshida), keyin webhook |

## 2. Asosiy talablar (kelishilgan)

1. **A'zolar (o'quvchilar)** — admin **bittalab qo'lda** ro'yxatga qo'shadi (ism kiritib). Telegram akkaunti shart emas.
2. **Davomat** — admin bot bilan **lichkada** kiritadi (keldi / kelmadi), natija **guruhga** yuboriladi.
3. **Qarz** — faqat dars qoldirgan a'zoga, har qoldirilgan dars uchun **200.000 so'm**.
4. **Progress** — Qur'on **604 bet**. Har a'zoning joriy beti saqlanadi.
   - O'qilgan foiz = `joriy_bet / 604 * 100`
   - Qolgan foiz = `100 - o'qilgan foiz`
5. Har darsdan keyin guruhga hisobot: kelganlar, kelmaganlar (+ "Qarz: 200.000 so'm"), progress jadvali.

## 3. A'zolarni boshqarish (qo'lda)

Admin lichkada **"👥 A'zolar"** menyusi orqali o'quvchilarni boshqaradi:

- **➕ A'zo qo'shish** — ism (va ixtiyoriy: telefon/izoh) kiritadi → yangi `Member` yaratiladi.
- **📝 Tahrirlash** — ism yoki bet raqamini o'zgartirish.
- **🚫 Faolsizlantirish / 🗑 O'chirish** — chiqib ketgan o'quvchini ro'yxatdan olib qo'yish (davomat/qarz tarixi saqlanadi).

> O'quvchining Telegram akkaunti bo'lishi **shart emas** — bu shunchaki ro'yxatdagi ism. `telegramId` ixtiyoriy (agar keyin bog'lansa qo'shiladi).

## 4. Ma'lumotlar modeli (MongoDB)

### Group
```
chatId: number        // guruh id (unikal)
title: string
totalPages: number    // default 604
lessonFee: number     // default 200000
adminIds: number[]    // botni boshqaradigan adminlar
createdAt: Date
```

### Member
```
groupId: number       // Group.chatId
fullName: string      // admin kiritadigan ism (majburiy)
phone?: string        // ixtiyoriy
telegramId?: number   // ixtiyoriy (akkaunt shart emas)
currentPage: number   // 1..604, default 0
isActive: boolean     // default true
joinedAt: Date
```
Indeks: `{ groupId, fullName }`.

### Lesson (dars sessiyasi)
```
groupId: number
number: number        // dars tartib raqami (avtomatik)
date: Date
createdBy: number     // admin telegramId
createdAt: Date
```

### Attendance (davomat yozuvi)
```
lessonId: ObjectId
memberId: ObjectId
groupId: number
status: 'present' | 'absent'
pageAtLesson?: number // o'sha kundagi bet (ixtiyoriy)
```
Indeks: `{ lessonId, memberId }` unikal.

### Payment (to'lov — qarzni kamaytiradi)
```
memberId: ObjectId
groupId: number
amount: number
date: Date
note?: string
```

> **Qarz** alohida saqlanmaydi, hisoblanadi:
> `qarz = (absent_soni * lessonFee) - jami_to'lovlar`

## 5. Bot oqimlari (UX)

### A) Guruhda
- Bot guruhga qo'shilganda → `Group` yaratiladi, qo'shgan odam admin bo'ladi.
- Guruh faqat **hisobot chiqadigan joy** (davomat, progress, qarz shu yerga yuboriladi).
- O'quvchilar bu yerda ro'yxatga olinmaydi — admin lichkada qo'lda qo'shadi.

### B) Admin lichkada (`/start`)
Asosiy menyu (inline tugmalar):
1. **📋 Davomat kiritish** — guruh tanlash → a'zolar ro'yxati, har biriga ✅/❌ toggle → **Saqlash** → guruhga hisobot.
2. **📖 Bet yangilash (progress)** — a'zo tanlash → yangi bet raqami kiritish.
3. **💰 Qarzlar** — barcha a'zolar qarzi ro'yxati.
4. **📊 Progress hisobot** — har a'zo bet + foiz.
5. **💵 To'lov qo'shish** — a'zo tanlash → summa kiritish (qarzni kamaytiradi).
6. **👥 A'zolar** — ko'rish / qo'lda qo'shish / o'chirish / faolsizlantirish.
7. **⚙️ Sozlamalar** — `lessonFee`, `totalPages`.

### C) Guruhga chiqadigan dars hisoboti (namuna)
```
📚 Dars #12 — 2026-07-14

✅ Kelganlar (5):
1. Ali
2. Vali
...

❌ Kelmaganlar (2):
1. Hasan — Qarz: 200.000 so'm
2. Husan — Qarz: 200.000 so'm

📖 Progress:
Ali    — 320/604 bet (53.0%) · qoldi 47.0%
Vali   — 150/604 bet (24.8%) · qoldi 75.2%
...

💰 Umumiy qarzdorlik: 1.200.000 so'm
```

## 6. Loyiha tuzilmasi

```
davomat-bot/
├─ src/
│  ├─ index.ts                # entry point
│  ├─ config.ts               # env o'qish (BOT_TOKEN, MONGO_URI)
│  ├─ db/
│  │  ├─ connection.ts
│  │  └─ models/
│  │     ├─ Group.ts
│  │     ├─ Member.ts
│  │     ├─ Lesson.ts
│  │     ├─ Attendance.ts
│  │     └─ Payment.ts
│  ├─ bot/
│  │  ├─ bot.ts               # Bot instance + plugin sozlash
│  │  ├─ middlewares/
│  │  │  └─ adminOnly.ts
│  │  ├─ handlers/
│  │  │  ├─ start.ts
│  │  │  ├─ groupEvents.ts    # a'zo qo'shilishi, guruhga qo'shilish
│  │  │  ├─ members.ts
│  │  │  ├─ progress.ts
│  │  │  ├─ payments.ts
│  │  │  └─ settings.ts
│  │  ├─ conversations/
│  │  │  └─ attendance.ts     # davomat kiritish oqimi
│  │  └─ keyboards/
│  │     └─ menus.ts
│  ├─ services/
│  │  ├─ memberService.ts
│  │  ├─ attendanceService.ts
│  │  ├─ debtService.ts       # qarz hisoblash
│  │  ├─ progressService.ts   # foiz hisoblash
│  │  └─ reportFormatter.ts   # xabar matnini yasash
│  └─ utils/
│     └─ format.ts            # summa/foiz formatlash
├─ .env.example
├─ .gitignore
├─ package.json
├─ tsconfig.json
└─ README.md
```

## 7. Bosqichma-bosqich qurish (milestones)

- **M0 — Skeleton:** package.json, tsconfig, .env, DB ulanish, bo'sh bot `/start` ga javob beradi.
- **M1 — A'zolar:** guruhga qo'shilish (Group yaratish) + a'zolarni qo'lda qo'shish/tahrirlash/o'chirish.
- **M2 — Davomat:** conversation orqali keldi/kelmadi, Lesson + Attendance saqlash, guruhga hisobot.
- **M3 — Progress:** bet yangilash, foiz hisoblash, progress hisoboti.
- **M4 — Qarz/To'lov:** qarz hisoblash, to'lov qo'shish, qarzlar hisoboti.
- **M5 — Sozlama & sayqal:** lessonFee/totalPages sozlash, validatsiya, xatoliklar, deploy.

## 8. Kerakli narsalar (sizdan)

1. **BOT_TOKEN** — @BotFather dan (privacy mode OFF qilinadi).
2. **MongoDB** — lokal yoki MongoDB Atlas (bepul) URI.
3. Node.js 20+ o'rnatilgan bo'lishi.
