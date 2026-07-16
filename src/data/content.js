import {
  Award, BadgeCheck, BarChart3, Building2, CalendarCheck, ClipboardCheck, FileCheck2,
  Fingerprint, HandCoins, HeartHandshake, LayoutDashboard, LineChart, MessagesSquare,
  SearchCheck, ShieldCheck, Sparkles, Target, Users,
} from 'lucide-react';

/** Static marketing copy for the public site. */

export const PLATFORM_STATS = [
  { label: 'Volunteer hours verified', value: '48,000+' },
  { label: 'Registered volunteers', value: '12,500+' },
  { label: 'Verified NGOs', value: '650+' },
  { label: 'CSR deployed via partners', value: '₹42 Cr+' },
];

export const TRUSTED_COMPANIES = [
  'Veridian', 'Trinetra', 'Kalpataru', 'Nexovate', 'Suryodaya', 'Meridian', 'BlueStone', 'Zenith',
];

export const FEATURES = [
  {
    icon: SearchCheck,
    title: 'NGO discovery that builds trust',
    description: 'Browse verified NGOs by cause, city and rating. Every organisation goes through document verification before going live.',
  },
  {
    icon: CalendarCheck,
    title: 'Event & requirement management',
    description: 'NGOs post volunteering requirements in minutes. Applications, shortlists and capacity tracking are built in.',
  },
  {
    icon: ClipboardCheck,
    title: 'Attendance you can prove',
    description: 'Check-ins, hours and no-shows are recorded per event — the audit trail your reports depend on.',
  },
  {
    icon: Award,
    title: 'Verifiable certificates',
    description: 'Every certificate carries a unique code anyone can verify publicly. No more PDF screenshots as proof.',
  },
  {
    icon: Target,
    title: 'CSR campaigns & funding',
    description: 'Companies run cause-led campaigns with partner NGOs, track funding and employee participation in real time.',
  },
  {
    icon: BarChart3,
    title: 'Compliance-ready reporting',
    description: 'Quarterly CSR reports aligned with Section 135 — generated from live data, exportable in one click.',
  },
  {
    icon: MessagesSquare,
    title: 'Built-in messaging',
    description: 'Volunteers and NGOs coordinate directly on the platform — no phone numbers exchanged, full context kept.',
  },
  {
    icon: LineChart,
    title: 'Analytics for every role',
    description: 'Volunteers see their impact, NGOs see their reach, companies see their spend — all live, all beautiful.',
  },
  {
    icon: ShieldCheck,
    title: 'Moderation & trust',
    description: 'Community flagging, admin review queues and activity logs keep the ecosystem safe and accountable.',
  },
];

export const HOW_IT_WORKS = {
  volunteer: [
    { icon: Fingerprint, title: 'Create your profile', description: 'Tell us your skills, causes and city — it takes two minutes.' },
    { icon: SearchCheck, title: 'Discover opportunities', description: 'Browse verified NGOs and events matched to what you care about.' },
    { icon: CalendarCheck, title: 'Apply & show up', description: 'One-click applications. The NGO confirms and you get all the details.' },
    { icon: Award, title: 'Earn verified proof', description: 'Hours are tracked, certificates are issued, your impact compounds.' },
  ],
  ngo: [
    { icon: BadgeCheck, title: 'Get verified', description: 'Submit your registration documents once — earn the trust badge.' },
    { icon: ClipboardCheck, title: 'Post requirements', description: 'Describe the event, capacity and skills needed. Go live instantly.' },
    { icon: Users, title: 'Manage applicants', description: 'Shortlist, accept and communicate — a full pipeline, zero spreadsheets.' },
    { icon: HandCoins, title: 'Grow with funding', description: 'Verified NGOs become visible to corporate CSR teams and campaigns.' },
  ],
  corporate: [
    { icon: Building2, title: 'Onboard your company', description: 'Set your CSR budget, focus areas and compliance year in minutes.' },
    { icon: HeartHandshake, title: 'Partner with NGOs', description: 'Fund verified organisations directly or through structured campaigns.' },
    { icon: Users, title: 'Engage employees', description: 'Employees volunteer through Sahayog — participation tracks itself.' },
    { icon: FileCheck2, title: 'Report with confidence', description: 'Generate Section-135-aligned reports from live, auditable data.' },
  ],
};

export const TESTIMONIALS = [
  {
    quote: 'Sahayog turned our scattered volunteering programs into one accountable system. Our quarterly CSR reporting went from three weeks to one afternoon.',
    name: 'Rohan Mehta',
    role: 'CSR Head, Veridian Technologies',
  },
  {
    quote: 'The verification badge changed everything for us. Corporate partners now reach out to us — we used to spend months chasing them.',
    name: 'Meera Krishnan',
    role: 'Founder, Asha Kiran Foundation',
  },
  {
    quote: 'I have volunteered for years, but this is the first time my hours actually count for something I can show. The certificates are verifiable by anyone.',
    name: 'Aarav Sharma',
    role: 'Volunteer, Mumbai',
  },
  {
    quote: 'Managing 40 applicants per drive used to mean WhatsApp chaos. Now it is a pipeline with buttons. Our coordinators love it.',
    name: 'Kavya Deshpande',
    role: 'Programs Lead, Udaan Trust',
  },
  {
    quote: 'Employee participation doubled in two quarters simply because the experience is this good. The dashboards sell the program for us.',
    name: 'Ananya Iyer',
    role: 'People Officer, Zenith Software Group',
  },
];

export const PRICING_TIERS = [
  {
    name: 'Community',
    price: '₹0',
    period: 'forever',
    description: 'For volunteers and small NGOs getting started.',
    cta: 'Start free',
    highlighted: false,
    features: [
      'Unlimited volunteering applications',
      'NGO profile & verification',
      'Up to 5 active events',
      'Attendance tracking',
      'Verified certificates',
      'Community support',
    ],
  },
  {
    name: 'Impact',
    price: '₹4,999',
    period: 'per month',
    description: 'For growing NGOs running programs at scale.',
    cta: 'Start 14-day trial',
    highlighted: true,
    features: [
      'Everything in Community',
      'Unlimited events & requirements',
      'Applicant pipeline with bulk actions',
      'Donations & funding visibility',
      'Advanced analytics',
      'Priority support',
    ],
  },
  {
    name: 'Enterprise CSR',
    price: 'Custom',
    period: 'annual billing',
    description: 'For companies running compliant CSR programs.',
    cta: 'Talk to sales',
    highlighted: false,
    features: [
      'CSR campaigns & funding ledger',
      'Employee volunteering at scale',
      'Section 135 compliance reports',
      'Dedicated success manager',
      'SSO & audit logs',
      'Custom integrations',
    ],
  },
];

export const FAQS = [
  {
    id: 'faq-1',
    title: 'How does NGO verification work?',
    content: 'NGOs submit their registration certificate, 80G/12A documents and PAN. Our team validates them against government registries, typically within 2–3 working days. Verified NGOs carry a badge across the platform.',
  },
  {
    id: 'faq-2',
    title: 'Are volunteer certificates really verifiable?',
    content: 'Yes. Every certificate carries a unique code (like SAH-2026-8F3KQ). Anyone — an employer, a university, an auditor — can enter that code on our public verification page and see the certificate details instantly.',
  },
  {
    id: 'faq-3',
    title: 'Is Sahayog free for volunteers?',
    content: 'Completely. Volunteers can discover NGOs, apply to events, track hours, message organisers and download certificates at no cost, forever.',
  },
  {
    id: 'faq-4',
    title: 'How does Sahayog help with Section 135 compliance?',
    content: 'Corporate accounts get a live CSR ledger, campaign tracking and quarterly reports generated from actual platform activity — donations, employee hours and NGO partnerships — aligned with Schedule VII categories. Your auditor gets clean, consistent data.',
  },
  {
    id: 'faq-5',
    title: 'Can employees of a company volunteer as individuals?',
    content: 'Yes. Employees join as volunteers linked to their company. Their hours count both personally (certificates, leaderboard) and towards their employer’s participation metrics.',
  },
  {
    id: 'faq-6',
    title: 'What happens to our data?',
    content: 'Your data belongs to you. We never sell personal information, and organisation data is only visible according to the permissions you set. See our privacy policy for the details.',
  },
  {
    id: 'faq-7',
    title: 'Do you support cities outside major metros?',
    content: 'Sahayog works anywhere in India. NGOs from 200+ cities and towns are active on the platform, and remote volunteering makes location irrelevant for many roles.',
  },
];

export const BLOG_POSTS = [
  {
    slug: 'csr-compliance-guide-2026',
    title: 'The practical guide to CSR compliance in FY 2026-27',
    excerpt: 'Section 135 obligations, Schedule VII categories, and how leading companies are turning compliance into genuine impact.',
    category: 'CSR',
    author: 'Priya Nair',
    date: '2026-06-18',
    readMinutes: 8,
    body: [
      'Corporate Social Responsibility in India is no longer a checkbox. With the amendments to Section 135 and increased scrutiny on impact reporting, companies are expected to demonstrate not just spend, but outcomes.',
      'The foundation of good compliance is good data. Companies that track employee participation, NGO partnerships and fund utilisation continuously — rather than reconstructing them at year end — consistently report faster and with fewer auditor queries.',
      'Schedule VII alignment matters more than most teams realise. Mapping every rupee to a recognised category from day one means your annual report writes itself, and your board sees exactly where the program is concentrated.',
      'Finally, involve employees. Programs with employee volunteering components report 2–3× higher internal satisfaction with CSR spend, and participation data strengthens the narrative in your annual disclosure.',
    ],
  },
  {
    slug: 'volunteer-retention-playbook',
    title: 'Why volunteers don’t come back — and what great NGOs do differently',
    excerpt: 'Retention is the cheapest growth. Five patterns from NGOs whose volunteers return month after month.',
    category: 'NGO Playbook',
    author: 'Meera Krishnan',
    date: '2026-05-30',
    readMinutes: 6,
    body: [
      'Most NGOs obsess over volunteer acquisition and ignore retention. Yet the data is unambiguous: a returning volunteer contributes 4× the hours of a first-timer over a year.',
      'The single biggest driver of retention is closure. Volunteers who receive attendance confirmation and a certificate within a week of an event return at nearly twice the rate of those who hear nothing.',
      'Communication before the event matters just as much. A short message with the venue pin, what to bring and who to ask for on arrival removes the anxiety that keeps first-timers at home.',
      'Recognition compounds. Leaderboards, badges and milestone certificates feel like small things — until you watch a volunteer plan their weekend around reaching their 50-hour badge.',
    ],
  },
  {
    slug: 'verified-certificates-matter',
    title: 'Verified certificates: ending the era of screenshot proof',
    excerpt: 'Universities and employers increasingly ask for proof of social work. Here’s how verification codes change the game.',
    category: 'Product',
    author: 'Arjun Malhotra',
    date: '2026-05-12',
    readMinutes: 5,
    body: [
      'Ask any admissions officer: volunteering claims are the least trusted line on an application. PDFs are trivially edited, and reference checks rarely happen.',
      'Verifiable certificates fix the incentive structure. When each certificate carries a unique code that resolves to a live record — event, NGO, hours, date — trust stops depending on the paper.',
      'For NGOs, this raises the value of their programs: a certificate from a verified organisation on Sahayog carries weight precisely because it cannot be forged.',
      'For volunteers, it means their effort accumulates into a portable, provable record of service — something a résumé line could never be.',
    ],
  },
  {
    slug: 'employee-volunteering-roi',
    title: 'The measurable ROI of employee volunteering programs',
    excerpt: 'Beyond goodwill: participation data from 25 companies shows what volunteering does to retention and engagement.',
    category: 'CSR',
    author: 'Ananya Iyer',
    date: '2026-04-22',
    readMinutes: 7,
    body: [
      'HR leaders have long suspected that employees who volunteer together stay longer. The participation data now backs it up.',
      'Across companies running structured programs, employees who volunteered at least twice a year showed measurably higher engagement scores and lower attrition than matched peers.',
      'The operational lesson: make volunteering frictionless. Programs where employees discover and register for events themselves — rather than through HR emails — see 3× the participation.',
      'And measure it. When participation and hours are visible on a dashboard, program owners can iterate; when they live in spreadsheets, programs stagnate.',
    ],
  },
  {
    slug: 'ngo-digital-transformation',
    title: 'From WhatsApp chaos to structured pipelines: an NGO digitisation story',
    excerpt: 'How a 12-person foundation moved 100% of its volunteer operations online in three weeks.',
    category: 'NGO Playbook',
    author: 'Kavya Deshpande',
    date: '2026-04-02',
    readMinutes: 6,
    body: [
      'Udaan Trust ran everything on WhatsApp: recruitment, confirmations, attendance, even certificates as photos. It worked — until a 200-volunteer beach cleanup broke everything at once.',
      'The migration wasn’t about technology. It was about roles: who posts requirements, who reviews applicants, who marks attendance. Once those were explicit, the tooling followed naturally.',
      'Three weeks in, the numbers spoke: application-to-confirmation time dropped from 4 days to 6 hours, and no-show rates halved because reminders and details reached everyone consistently.',
      'The lesson for other NGOs: start with your next event, not your whole history. Digitise forward, not backward.',
    ],
  },
  {
    slug: 'impact-measurement-basics',
    title: 'Impact measurement for small NGOs: start embarrassingly simple',
    excerpt: 'You don’t need a monitoring & evaluation department. You need four numbers and the discipline to track them.',
    category: 'NGO Playbook',
    author: 'Priya Nair',
    date: '2026-03-15',
    readMinutes: 5,
    body: [
      'Small NGOs often freeze when funders ask about impact measurement, imagining they need academic evaluation frameworks. You don’t. You need consistency.',
      'Start with four numbers per program: people served, volunteer hours invested, funds utilised, and one outcome number specific to your work (children reading at grade level, saplings surviving six months, health screenings completed).',
      'Track them per event, not per year. Annual numbers reconstructed in March are estimates; event-level numbers summed in March are data.',
      'Funders consistently say the same thing: they trust small consistent numbers over big vague ones. Embarrassingly simple, tracked forever, beats sophisticated and abandoned.',
    ],
  },
];

export const CAREERS_ROLES = [
  { title: 'Senior Frontend Engineer', team: 'Engineering', location: 'Bengaluru · Hybrid', type: 'Full-time' },
  { title: 'Product Designer', team: 'Design', location: 'Remote (India)', type: 'Full-time' },
  { title: 'NGO Partnerships Manager', team: 'Partnerships', location: 'Mumbai', type: 'Full-time' },
  { title: 'CSR Solutions Consultant', team: 'Sales', location: 'Delhi NCR', type: 'Full-time' },
  { title: 'Trust & Safety Analyst', team: 'Operations', location: 'Remote (India)', type: 'Full-time' },
  { title: 'Content Marketing Lead', team: 'Marketing', location: 'Bengaluru · Hybrid', type: 'Full-time' },
];

export const COMPANY_VALUES = [
  { icon: HeartHandshake, title: 'Impact before optics', description: 'We measure ourselves by verified hours and funded programs, not vanity metrics.' },
  { icon: ShieldCheck, title: 'Trust is the product', description: 'Verification, moderation and transparency are features, not afterthoughts.' },
  { icon: Sparkles, title: 'Craft matters', description: 'Social infrastructure deserves the same design quality as fintech.' },
  { icon: Users, title: 'Community first', description: 'Volunteers, NGOs and companies are partners in one ecosystem — we build for all three.' },
];

export const DASHBOARD_PREVIEW_STATS = [
  { icon: LayoutDashboard, label: 'Live events', value: '150+' },
  { icon: Users, label: 'Active this month', value: '2,340' },
  { icon: Award, label: 'Certificates issued', value: '8,120' },
];
