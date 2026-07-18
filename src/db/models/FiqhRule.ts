import { Schema, model, InferSchemaType, HydratedDocument } from 'mongoose';

const fiqhRuleSchema = new Schema(
  {
    groupId: { type: Number, required: true, index: true },
    number: { type: Number, default: 0 }, // guruh ichidagi tartib raqami
    text: { type: String, required: true },
    createdBy: { type: Number },
  },
  { timestamps: true },
);

type FiqhRuleType = InferSchemaType<typeof fiqhRuleSchema>;
export type FiqhRuleDocument = HydratedDocument<FiqhRuleType>;
export const FiqhRule = model('FiqhRule', fiqhRuleSchema);
