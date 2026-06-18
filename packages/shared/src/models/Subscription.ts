import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';
import { SUBSCRIPTION_STATUSES } from '../constants';

const subscriptionSchema = new Schema(
  {
    contactPhone: { type: String, required: true },
    plan: { type: String, default: '' },
    startsAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    status: { type: String, enum: SUBSCRIPTION_STATUSES, default: 'active' },
  },
  { timestamps: true },
);

subscriptionSchema.index({ expiresAt: 1 });
subscriptionSchema.index({ status: 1 });

export type Subscription = InferSchemaType<typeof subscriptionSchema>;
export type SubscriptionDoc = HydratedDocument<Subscription>;
export const SubscriptionModel = model('Subscription', subscriptionSchema);
