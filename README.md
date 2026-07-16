# 📚 Davomat Bot

Qur'on o'qish/yodlash guruhi uchun **davomat + qarz + progress** Telegram boti.
grammY + TypeScript + MongoDB.

## Imkoniyatlar

- 👥 O'quvchilarni qo'lda qo'shish/tahrirlash/o'chirish
- 📋 Har darsdan keyin davomat (✅ keldi / ❌ kelmadi) — natija guruhga chiqadi
- 📖 Qur'on progressi: har kim nechanchi betda, o'qilgan va qolgan foiz (604 bet)
- 💰 Qarz hisobi: har qoldirilgan dars uchun 200.000 so'm
- 💵 To'lovlar (qarzni kamaytiradi)
- ⚙️ Sozlamalar: dars narxi, umumiy bet soni

## O'rnatish

```bash
npm install
cp .env.example .env
# .env ichiga BOT_TOKEN va MONGO_URI ni yozing
```

`.env`:

```
BOT_TOKEN=123456:ABC...        # @BotFather dan
MONGO_URI=mongodb://127.0.0.1:27017/davomat_bot
TOTAL_PAGES=604
LESSON_FEE=200000
```

MongoDB kerak — lokal (`brew install mongodb-community` yoki Docker) yoki bepul
[MongoDB Atlas](https://www.mongodb.com/atlas).

## Ishga tushirish

```bash
npm run dev      # development (avto qayta yuklash)
npm start        # ishga tushirish
npm run build    # dist/ ga kompilyatsiya
```

## Foydalanish

1. Botni Qur'on **guruhingizga qo'shing** (botni qo'shgan odam avtomatik **admin** bo'ladi).
2. Admin botga **lichkada `/start`** yozadi.
3. **👥 A'zolar → ➕ Qo'shish** orqali o'quvchilarni bittalab kiriting.
4. Har darsdan keyin **📋 Davomat kiritish** → kelmaganlarni ❌ belgilang → **💾 Saqlash**.
   Hisobot guruhga avtomatik yuboriladi.
5. **📖 Progress**, **💰 Qarzlar**, **💵 To'lov** bo'limlaridan foydalaning.

## Loyiha tuzilmasi

```
src/
├─ index.ts              # entrypoint
├─ config.ts             # .env
├─ db/
│  ├─ connection.ts
│  └─ models/            # Group, Member, Lesson, Attendance, Payment
├─ services/             # attendance, debt, member, reportFormatter
├─ utils/format.ts       # summa/foiz/sana formatlash
└─ bot/
   ├─ bot.ts             # Bot instance + session
   ├─ types.ts
   ├─ helpers.ts
   ├─ keyboards.ts
   └─ handlers/          # start, groupEvents, members, attendance,
                         #   reports, payments, settings, textRouter
```

## Eslatma

- Qarz saqlanmaydi, hisoblanadi: `qarz = (qoldirilgan darslar × dars narxi) − to'lovlar`.
- O'quvchining Telegram akkaunti shart emas — bu shunchaki ro'yxatdagi ism.
