/** Enums/constantes compartilhadas. Fonte unica da verdade p/ valores fixos. */
export const ROLES = ['admin', 'operator'] as const;
export type Role = (typeof ROLES)[number];

export const RECURRING_TARGET_TYPES = ['contact', 'group'] as const;
export type RecurringTargetType = (typeof RECURRING_TARGET_TYPES)[number];

export const PIPELINE_STATUSES = ['onboarding', 'active', 'renewed', 'ended'] as const;
export type PipelineStatus = (typeof PIPELINE_STATUSES)[number];

export const SUBSCRIPTION_STATUSES = ['active', 'expired', 'none'] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const SEND_STATUSES = ['queued', 'sent', 'delivered', 'failed'] as const;
export type SendStatus = (typeof SEND_STATUSES)[number];

export const DEFAULT_TZ = 'America/Sao_Paulo';
export const AUDIT_TTL_SECONDS = 15552000; // 180 dias
