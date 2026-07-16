import 'dotenv/config';

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`❌ Muhit o'zgaruvchisi topilmadi: ${name} (.env faylini to'ldiring)`);
  }
  return value;
}

export const config = {
  botToken: required('BOT_TOKEN'),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/davomat_bot',
  defaultTotalPages: Number(process.env.TOTAL_PAGES || 604),
  defaultLessonFee: Number(process.env.LESSON_FEE || 200000),
};
