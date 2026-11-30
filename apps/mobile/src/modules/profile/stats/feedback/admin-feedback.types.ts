import type { ApiSuccess } from '@vornway/api-client';

export type AdminFeedbackItem = ApiSuccess<'admin', 'feedback'>['data'][number];
export const feedbackStatuses = [
  'OPEN',
  'IN_REVIEW',
  'PLANNED',
  'DONE',
  'REJECTED',
] as const;
