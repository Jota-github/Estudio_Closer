export interface EmailTemplateData {
  clientName: string;
  sessionDate?: string;
  sessionType?: string;
  photographerName?: string;
  studioName?: string;
  studioLogo?: string;
  customMessage?: string;
  sessionLocation?: string;
  sessionTime?: string;
  deliveryDate?: string;
  rating?: number;
  feedbackUrl?: string;
  anniversaryDate?: string;
  couponCode?: string;
  discountAmount?: number;
  validUntil?: string;
}

export interface EmailTemplate {
  subject: string;
  templateName: string;
  data: EmailTemplateData;
}

export enum EmailType {
  PRE_SESSION = 'pre-session',
  POST_SESSION = 'post-session',
  REMINDER = 'reminder',
  CONGRATULATIONS = 'congratulations',
  ANNIVERSARY = 'anniversary',
  BIRTHDAY = 'birthday',
  COUPON = 'coupon',
  FEEDBACK_REQUEST = 'feedback-request',
}

export interface EmailQueue {
  id: string;
  to: string;
  type: EmailType;
  scheduledFor?: Date;
  data: EmailTemplateData;
  attempts: number;
  maxAttempts: number;
  status: 'pending' | 'sent' | 'failed' | 'scheduled';
  createdAt: Date;
  sentAt?: Date;
  error?: string;
}
