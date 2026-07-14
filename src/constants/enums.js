/** Shared domain vocabulary — statuses, categories and their badge tones. */

export const APPLICATION_STATUS = {
  PENDING: 'pending',
  SHORTLISTED: 'shortlisted',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
  COMPLETED: 'completed',
};

export const EVENT_STATUS = {
  DRAFT: 'draft',
  OPEN: 'open',
  CLOSED: 'closed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const VERIFICATION_STATUS = {
  UNVERIFIED: 'unverified',
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
};

export const ATTENDANCE_STATUS = {
  PRESENT: 'present',
  PARTIAL: 'partial',
  ABSENT: 'absent',
};

export const CERTIFICATE_STATUS = {
  VALID: 'valid',
  REVOKED: 'revoked',
};

export const FLAG_STATUS = {
  OPEN: 'open',
  REVIEWING: 'reviewing',
  RESOLVED: 'resolved',
  DISMISSED: 'dismissed',
};

export const USER_STATUS = {
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  PENDING: 'pending',
};

export const CAMPAIGN_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  PAUSED: 'paused',
};

export const DONATION_STATUS = {
  COMPLETED: 'completed',
  PROCESSING: 'processing',
  FAILED: 'failed',
};

/** Maps any status string to a Badge tone. */
export const STATUS_TONE = {
  // applications
  pending: 'warning',
  shortlisted: 'info',
  accepted: 'success',
  rejected: 'danger',
  withdrawn: 'neutral',
  completed: 'success',
  // events
  draft: 'neutral',
  open: 'success',
  closed: 'neutral',
  cancelled: 'danger',
  // verification
  unverified: 'neutral',
  verified: 'success',
  // attendance
  present: 'success',
  partial: 'warning',
  absent: 'danger',
  // certificates
  valid: 'success',
  revoked: 'danger',
  // flags
  reviewing: 'info',
  resolved: 'success',
  dismissed: 'neutral',
  // users
  active: 'success',
  suspended: 'danger',
  // campaigns
  paused: 'warning',
  // donations
  processing: 'warning',
  failed: 'danger',
};

export const CAUSES = [
  'Education',
  'Healthcare',
  'Environment',
  'Women Empowerment',
  'Child Welfare',
  'Elderly Care',
  'Disaster Relief',
  'Animal Welfare',
  'Rural Development',
  'Skill Development',
  'Hunger & Nutrition',
  'Water & Sanitation',
];

export const SKILLS = [
  'Teaching',
  'Mentoring',
  'Fundraising',
  'Event Management',
  'Social Media',
  'Graphic Design',
  'Photography',
  'Translation',
  'First Aid',
  'Cooking',
  'Counselling',
  'IT Support',
  'Content Writing',
  'Public Speaking',
];

export const EVENT_CATEGORIES = [
  'Teaching Drive',
  'Health Camp',
  'Plantation Drive',
  'Cleanliness Drive',
  'Donation Drive',
  'Awareness Campaign',
  'Skill Workshop',
  'Relief Work',
  'Fundraiser',
  'Community Service',
];

export const INDUSTRIES = [
  'Information Technology',
  'Banking & Finance',
  'Manufacturing',
  'Pharmaceuticals',
  'Energy',
  'Consumer Goods',
  'Automotive',
  'Telecom',
  'Infrastructure',
  'Logistics',
];

export const EVENT_MODES = ['onsite', 'remote'];
