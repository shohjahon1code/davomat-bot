import { connectDB } from './db/connection';
import { bot } from './bot';

async function main(): Promise<void> {
  await connectDB();

  await bot.api.setMyCommands([
    { command: 'start', description: 'Botni ishga tushirish / menyu' },
  ]);

  console.log('🤖 Bot ishga tushdi (long polling)');
  await bot.start({
    allowed_updates: ['message', 'callback_query', 'my_chat_member'],
    onStart: (info) => console.log(`✅ @${info.username} ulandi`),
  });
}

main().catch((err) => {
  console.error('💥 Botni ishga tushirishda xato:', err);
  process.exit(1);
});
