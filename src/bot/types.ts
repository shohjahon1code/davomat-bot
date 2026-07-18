import { Context, SessionFlavor } from 'grammy';
import { AttendanceDraft } from '../services/attendanceService';

export type Step =
  | 'add_member_name'
  | 'add_member_page'
  | 'edit_member_name'
  | 'set_page'
  | 'add_payment_amount'
  | 'set_fee'
  | 'set_total_pages'
  | 'lesson_pages'
  | 'add_rule_text';

export interface LessonPagesState {
  ids: string[];
  index: number;
}

export interface PendingReport {
  lessonId: string;
  lessonNumber: number;
}

export interface SessionData {
  activeGroupId?: number;
  step?: Step;
  targetMemberId?: string;
  temp?: Record<string, string>;
  attendance?: AttendanceDraft;
  lessonPages?: LessonPagesState;
  pendingReport?: PendingReport;
}

export type MyContext = Context & SessionFlavor<SessionData>;
