import { Bot, session } from 'grammy';
import { config } from '../config';
import { MyContext, SessionData } from './types';

export const bot = new Bot<MyContext>(config.botToken);

bot.use(
  session({
    initial: (): SessionData => ({}),
  }),
);

bot.catch((err) => {
  console.error('⚠️ Bot xatosi:', err.error);
});
