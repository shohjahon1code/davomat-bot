import { Schema, model, InferSchemaType, HydratedDocument } from 'mongoose';

const paymentSchema = new Schema(
  {
    memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, index: true },
    groupId: { type: Number, required: true, index: true },
    amount: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    note: { type: String },
  },
  { timestamps: true },
);

type PaymentType = InferSchemaType<typeof paymentSchema>;
export type PaymentDocument = HydratedDocument<PaymentType>;
export const Payment = model('Payment', paymentSchema);
