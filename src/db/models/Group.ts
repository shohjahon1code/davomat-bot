import { Schema, model, InferSchemaType, HydratedDocument } from 'mongoose';
import { config } from '../../config';

const groupSchema = new Schema(
  {
    chatId: { type: Number, required: true, unique: true, index: true },
    title: { type: String, default: '' },
    totalPages: { type: Number, default: config.defaultTotalPages },
    lessonFee: { type: Number, default: config.defaultLessonFee },
    defaultDirection: { type: String, enum: ['front', 'back'], default: 'front' },
    adminIds: { type: [Number], default: [] },
  },
  { timestamps: true },
);

type GroupType = InferSchemaType<typeof groupSchema>;
export type GroupDocument = HydratedDocument<GroupType>;
export const Group = model('Group', groupSchema);
