import { BadgeCheck, ClipboardCheck, HandCoins, LineChart, Star, Users } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { HOW_IT_WORKS, TESTIMONIALS } from '@/data/content';
import { RoleLanding } from '../components/RoleLanding';

const config = {
  badge: 'For NGOs · Free to start',
  headline: 'Run volunteer programs like a',
  headlineAccent: 'well-funded operation',
  lead: 'Post requirements, manage applicant pipelines, mark attendance and issue certificates — while corporate CSR teams discover your verified profile.',
  primaryCta: { label: 'Register your NGO', to: `${PATHS.signup}?role=ngo` },
  secondaryCta: { label: 'See the NGO demo', to: PATHS.explore },
  heroPoints: ['Free verification', 'Applicant pipeline', 'CSR funding visibility'],
  stepsTitle: 'From registration to funding in four steps',
  steps: HOW_IT_WORKS.ngo,
  benefitsTitle: 'Everything program teams wish they had',
  benefits: [
    { icon: BadgeCheck, title: 'The verification badge', description: 'Document-checked status that volunteers and companies actually trust — and filter by.' },
    { icon: ClipboardCheck, title: 'Structured requirements', description: 'Post events with capacity, skills and logistics. Drafts, publishing and closing built in.' },
    { icon: Users, title: 'A real applicant pipeline', description: 'Shortlist, accept and reject in bulk. Every applicant sees their status instantly.' },
    { icon: Star, title: 'Reviews that compound', description: 'Volunteer ratings build your public reputation — your best recruiting asset.' },
    { icon: HandCoins, title: 'Funding visibility', description: 'Verified NGOs appear in corporate CSR searches and campaign partner lists.' },
    { icon: LineChart, title: 'Impact analytics', description: 'Fill rates, acceptance rates, hours facilitated — the numbers funders ask for, always ready.' },
  ],
  testimonial: TESTIMONIALS[1],
  cta: {
    title: 'Put your programs on the map',
    lead: 'Join 650+ verified NGOs recruiting reliable volunteers and unlocking CSR partnerships.',
  },
};

export default function ForNgos() {
  return <RoleLanding config={config} />;
}
