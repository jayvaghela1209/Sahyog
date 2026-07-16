import { LegalPage } from '../components/LegalPage';

const SECTIONS = [
  {
    id: 'acceptance',
    title: 'Acceptance of terms',
    paragraphs: [
      'By creating an account or using Sahayog, you agree to these terms. If you use the platform on behalf of an organisation, you confirm you are authorised to bind that organisation.',
    ],
  },
  {
    id: 'accounts',
    title: 'Accounts and roles',
    paragraphs: [
      'Sahayog offers volunteer, NGO, corporate and administrative accounts, each with different capabilities. You are responsible for the accuracy of the information on your account and for keeping your credentials secure.',
    ],
    items: [
      'Volunteers must represent their identity, skills and attendance truthfully.',
      'NGOs must hold valid registration and submit authentic documents for verification.',
      'Companies must use CSR features in accordance with applicable law, including the Companies Act, 2013.',
    ],
  },
  {
    id: 'verification',
    title: 'Verification and certificates',
    paragraphs: [
      'Verification badges reflect our document review at a point in time; they are not a guarantee of an organisation’s conduct. Certificates record participation as reported by the organising NGO.',
      'Falsifying attendance, certificates or verification documents is grounds for immediate account termination and may be reported to relevant authorities.',
    ],
  },
  {
    id: 'content',
    title: 'Content and conduct',
    items: [
      'You retain ownership of content you post; you grant us a licence to display it on the platform.',
      'No unlawful, misleading, discriminatory or harassing content.',
      'No solicitation outside the platform’s intended flows; no spam.',
      'Community flags are reviewed by our moderation team, whose decisions are final within the platform.',
    ],
  },
  {
    id: 'payments',
    title: 'Donations and fees',
    paragraphs: [
      'Donations recorded on Sahayog are transactions between companies and NGOs; Sahayog records them but is not a party to them. Subscription fees for paid plans are billed as described on the pricing page and are non-refundable except as required by law.',
    ],
  },
  {
    id: 'liability',
    title: 'Disclaimers and liability',
    paragraphs: [
      'The platform is provided “as is”. To the maximum extent permitted by law, Sahayog is not liable for indirect or consequential damages, or for the acts of volunteers, NGOs or companies you engage with through the platform. Volunteering involves inherent real-world risks; use reasonable judgment.',
    ],
  },
  {
    id: 'termination',
    title: 'Suspension and termination',
    paragraphs: [
      'We may suspend or terminate accounts that violate these terms. You may delete your account at any time from Settings. Certain verified records persist in anonymised form as described in the privacy policy.',
    ],
  },
  {
    id: 'governing-law',
    title: 'Governing law',
    paragraphs: [
      'These terms are governed by the laws of India. Disputes are subject to the exclusive jurisdiction of the courts of Bengaluru, Karnataka.',
    ],
  },
];

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      updatedAt="2026-05-01"
      intro="These terms keep the ecosystem fair for everyone — volunteers, NGOs, companies and the people they serve. Plain-language summaries are provided, but the full text governs."
      sections={SECTIONS}
    />
  );
}
