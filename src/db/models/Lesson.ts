import { Schema, model, InferSchemaType, HydratedDocument } from 'mongoose';

const lessonSchema = new Schema(
  {
    groupId: { type: Number, required: true, index: true },
    number: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    createdBy: { type: Number },
  },
  { timestamps: true },
);

type LessonType = InferSchemaType<typeof lessonSchema>;
export type LessonDocument = HydratedDocument<LessonType>;
export const Lesson = model('Lesson', lessonSchema);
