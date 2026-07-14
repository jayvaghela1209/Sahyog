export const ROLES = {
  VOLUNTEER: 'volunteer',
  NGO: 'ngo',
  CORPORATE: 'corporate',
  ADMIN: 'admin',
};

export const ROLE_LABELS = {
  volunteer: 'Volunteer',
  ngo: 'NGO',
  corporate: 'Corporate',
  admin: 'Admin',
};

/**
 * Capability grants per role. Pages/components gate features with
 * usePermission('events.manage') — never with direct role string checks.
 */
export const ROLE_PERMISSIONS = {
  volunteer: [
    'events.browse',
    'events.apply',
    'applications.own',
    'attendance.own',
    'certificates.own',
    'bookmarks.manage',
    'reviews.create',
    'messages.use',
    'leaderboard.view',
  ],
  ngo: [
    'events.manage',
    'requirements.manage',
    'applicants.manage',
    'attendance.mark',
    'certificates.issue',
    'donations.view',
    'reviews.view',
    'verification.submit',
    'messages.use',
    'org.manage',
  ],
  corporate: [
    'ngos.browse',
    'campaigns.manage',
    'funding.manage',
    'employees.view',
    'reports.generate',
    'downloads.access',
  ],
  admin: ['*'],
};

export function roleCan(role, permission) {
  const grants = ROLE_PERMISSIONS[role] ?? [];
  return grants.includes('*') || grants.includes(permission);
}
