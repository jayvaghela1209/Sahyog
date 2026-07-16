import { Award, CalendarCheck, Compass, MessagesSquare, ShieldCheck, Trophy } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { HOW_IT_WORKS, TESTIMONIALS } from '@/data/content';
import { RoleLanding } from '../components/RoleLanding';

const config = {
  badge: 'For volunteers · Free forever',
  headline: 'Turn your free hours into',
  headlineAccent: 'verified impact',
  lead: 'Discover causes you care about, apply in one click and build a provable record of service — certificates, hours and milestones included.',
  primaryCta: { label: 'Start volunteering', to: `${PATHS.signup}?role=volunteer` },
  secondaryCta: { label: 'Browse the demo', to: PATHS.explore },
  heroPoints: ['100% free for volunteers', 'Verified certificates', '150+ live events'],
  stepsTitle: 'From signup to certificate in four steps',
  steps: HOW_IT_WORKS.volunteer,
  benefitsTitle: 'Built for people who show up',
  benefits: [
    { icon: Compass, title: 'Discovery that fits you', description: 'Filter events by cause, skill, city and time. Recommendations learn what you care about.' },
    { icon: CalendarCheck, title: 'One-click applications', description: 'No forms, no phone calls. Apply, get confirmed and receive all event details in the app.' },
    { icon: Award, title: 'Certificates that count', description: 'Every certificate is verifiable by employers and universities via a public code.' },
    { icon: Trophy, title: 'Milestones & leaderboards', description: 'Badges at 10, 50 and 100 hours. A city leaderboard that makes consistency fun.' },
    { icon: MessagesSquare, title: 'Direct messaging', description: 'Coordinate with organisers in-app — venue pins, timings and updates in one thread.' },
    { icon: ShieldCheck, title: 'Verified NGOs only', description: 'Every organisation you volunteer with has been document-verified by our team.' },
  ],
  testimonial: TESTIMONIALS[2],
  cta: {
    title: 'Your first event is one click away',
    lead: 'Join 12,500+ volunteers building verified impact records on Sahayog.',
  },
};

export default function ForVolunteers() {
  return <RoleLanding config={config} />;
}
