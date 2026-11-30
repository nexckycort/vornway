import type { ApiSuccess } from '@vornway/api-client';
import { Option, Schema } from 'effect';
import type { AppLocale, MessageKey } from '@/lib/i18n';

export type FeedbackItem = ApiSuccess<'feedback', 'list'>['data'][number];
export type FeedbackType = 'BUG' | 'FEATURE_REQUEST';
export type FeedbackStatus = FeedbackItem['status'];

const FeedbackAttachments = Schema.Array(Schema.Struct({ url: Schema.String }));

export const feedbackAttachments = (metadata: FeedbackItem['metadata']) =>
  Option.getOrElse(
    Schema.decodeUnknownOption(FeedbackAttachments)(metadata.attachments),
    () => [],
  );

export function formatDate(value: Date, locale: AppLocale) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export const feedbackStatusMeta = (status: FeedbackStatus) => {
  switch (status) {
    case 'IN_REVIEW':
      return meta('profile.feedback.inReview', '#FEF3C7', '#B45309');
    case 'PLANNED':
      return meta('profile.feedback.planned', '#DBEAFE', '#1D4ED8');
    case 'DONE':
      return meta('profile.feedback.done', '#DCFCE7', '#15803D');
    case 'REJECTED':
      return meta('profile.feedback.rejected', '#FEE2E2', '#B91C1C');
    default:
      return meta('profile.feedback.open', '#E2E8F0', '#475569');
  }
};

const meta = (label: MessageKey, background: string, color: string) => ({
  label,
  background,
  color,
});
