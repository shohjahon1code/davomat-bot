import { bot } from './bot';

// Handlerlarni ro'yxatdan o'tkazish (tartib muhim: command va callback avval, matn oxirida)
import './handlers/start';
import './handlers/groupEvents';
import './handlers/members';
import './handlers/attendance';
import './handlers/lessonPages';
import './handlers/reports';
import './handlers/payments';
import './handlers/settings';
import './handlers/fiqh';
import './handlers/textRouter';

export { bot };
