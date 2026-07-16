import { BarChart3, FileCheck2, HandCoins, HeartHandshake, Target, Users } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { HOW_IT_WORKS, TESTIMONIALS } from '@/data/content';
import { RoleLanding } from '../components/RoleLanding';

const config = {
  badge: 'For companies · Section 135 ready',
  headline: 'CSR programs your auditor and your',
  headlineAccent: 'employees will love',
  lead: 'Fund verified NGOs, run cause-led campaigns and watch employee participation grow — with compliance reporting generated from live, auditable data.',
  primaryCta: { label: 'Talk to sales', to: PATHS.contact },
  secondaryCta: { label: 'Tour the CSR demo', to: PATHS.explore },
  heroPoints: ['Live CSR ledger', 'Employee volunteering', 'Quarterly reports in one click'],
  stepsTitle: 'From onboarding to reporting in four steps',
  steps: HOW_IT_WORKS.corporate,
  benefitsTitle: 'Why CSR teams switch to Sahayog',
  benefits: [
    { icon: HeartHandshake, title: 'Verified NGO partners', description: 'Every fundable organisation is document-verified with public ratings and track records.' },
    { icon: Target, title: 'Cause-led campaigns', description: 'Bundle NGOs, budgets and timelines into campaigns with live progress tracking.' },
    { icon: HandCoins, title: 'A clean funding ledger', description: 'Every rupee is recorded with receipts, dates and partners — reconciliation-ready.' },
    { icon: Users, title: 'Employee participation', description: 'Employees volunteer through the same platform; participation and hours track themselves.' },
    { icon: FileCheck2, title: 'Compliance reports', description: 'Section-135-aligned quarterly reports generated from actual activity, not estimates.' },
    { icon: BarChart3, title: 'Board-ready analytics', description: 'Spend by NGO, hours by cause, utilisation against budget — beautifully visualised.' },
  ],
  testimonial: TESTIMONIALS[0],
  cta: {
    title: 'Make this the year CSR runs itself',
    lead: 'Join India’s most thoughtful CSR teams deploying ₹42 Cr+ through Sahayog.',
  },
};

export default function ForCompanies() {
  return <RoleLanding config={config} />;
}
