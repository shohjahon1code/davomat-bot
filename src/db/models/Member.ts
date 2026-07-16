import { Schema, model, InferSchemaType, HydratedDocument } from 'mongoose';

const memberSchema = new Schema(
  {
    groupId: { type: Number, required: true, index: true },
    fullName: { type: String, required: true },
    phone: { type: String },
    telegramId: { type: Number },
    currentPage: { type: Number, default: 0 },
    direction: { type: String, enum: ['front', 'back'], default: 'front' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

memberSchema.index({ groupId: 1, fullName: 1 });

type MemberType = InferSchemaType<typeof memberSchema>;
export type MemberDocument = HydratedDocument<MemberType>;
export const Member = model('Member', memberSchema);
