import { HeartHandshake, Building2, Briefcase, ShieldCheck } from 'lucide-react';

/** The four pre-seeded demo identities used by /explore and the login page. */
export const DEMO_ACCOUNTS = [
  {
    role: 'volunteer',
    email: 'volunteer@sahayog.com',
    password: 'password123',
    name: 'Aarav Sharma',
    title: 'Volunteer',
    description: 'Discover events, apply in one click, track hours and earn verified certificates.',
    icon: HeartHandshake,
    highlights: ['Browse 150+ live events', 'Applications & attendance', 'Certificates & leaderboard'],
  },
  {
    role: 'ngo',
    email: 'ngo@sahayog.com',
    password: 'password123',
    name: 'Asha Kiran Foundation',
    title: 'NGO',
    description: 'Post requirements, manage applicants, mark attendance and issue certificates.',
    icon: Building2,
    highlights: ['Applicant pipeline', 'Attendance & certificates', 'Donations & reviews'],
  },
  {
    role: 'corporate',
    email: 'corporate@sahayog.com',
    password: 'password123',
    name: 'Veridian Technologies',
    title: 'Corporate',
    description: 'Run CSR campaigns, track employee volunteering and generate compliance reports.',
    icon: Briefcase,
    highlights: ['CSR budget tracking', 'Campaigns & funding', 'Quarterly reports'],
  },
  {
    role: 'admin',
    email: 'admin@sahayog.com',
    password: 'password123',
    name: 'Priya Nair',
    title: 'Admin',
    description: 'Moderate the platform, verify NGOs, manage users and monitor platform health.',
    icon: ShieldCheck,
    highlights: ['User & NGO registry', 'Moderation queue', 'Platform analytics'],
  },
];

export const demoAccountFor = (role) => DEMO_ACCOUNTS.find((account) => account.role === role);
