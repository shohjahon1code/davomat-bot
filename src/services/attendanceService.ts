import { Lesson, LessonDocument } from '../db/models/Lesson';
import { Attendance } from '../db/models/Attendance';
import { Member } from '../db/models/Member';

export type AttendanceDraft = Record<string, 'present' | 'absent'>;

/**
 * Yangi dars sessiyasini yaratadi va har a'zo uchun davomat yozuvini saqlaydi.
 * draft: memberId(string) -> 'present' | 'absent'
 */
export async function saveLessonAttendance(
  groupId: number,
  createdBy: number,
  draft: AttendanceDraft,
): Promise<LessonDocument> {
  const count = await Lesson.countDocuments({ groupId });
  const lesson = await Lesson.create({
    groupId,
    number: count + 1,
    createdBy,
  });

  const memberIds = Object.keys(draft);
  const members = await Member.find({ _id: { $in: memberIds } })
    .select('_id currentPage')
    .exec();
  const pageById = new Map(members.map((m) => [String(m._id), m.currentPage ?? 0]));

  const docs = memberIds.map((id) => ({
    lessonId: lesson._id,
    memberId: id,
    groupId,
    status: draft[id],
    pageAtLesson: pageById.get(id) ?? 0,
  }));
  await Attendance.insertMany(docs);

  return lesson;
}

export function countLessons(groupId: number): Promise<number> {
  return Lesson.countDocuments({ groupId }).exec();
}
