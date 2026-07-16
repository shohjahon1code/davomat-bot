import { Schema, model, InferSchemaType, HydratedDocument } from 'mongoose';

const attendanceSchema = new Schema(
  {
    lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true, index: true },
    memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, index: true },
    groupId: { type: Number, required: true, index: true },
    status: { type: String, enum: ['present', 'absent'], required: true },
    pageAtLesson: { type: Number },
  },
  { timestamps: true },
);

attendanceSchema.index({ lessonId: 1, memberId: 1 }, { unique: true });

type AttendanceType = InferSchemaType<typeof attendanceSchema>;
export type AttendanceDocument = HydratedDocument<AttendanceType>;
export const Attendance = model('Attendance', attendanceSchema);
