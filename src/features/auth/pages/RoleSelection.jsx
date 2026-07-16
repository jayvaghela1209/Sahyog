import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowRight, Briefcase, Building2, HeartHandshake } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { Card } from '@/components/ui/Card';

const ROLES = [
  {
    value: 'volunteer',
    icon: HeartHandshake,
    title: 'I want to volunteer',
    description: 'Discover causes, contribute your time and build a verified record of impact.',
    accent: 'bg-primary-soft text-primary',
  },
  {
    value: 'ngo',
    icon: Building2,
    title: 'We are an NGO',
    description: 'Recruit volunteers, run structured programs and unlock corporate funding.',
    accent: 'bg-accent-soft text-accent',
  },
  {
    value: 'corporate',
    icon: Briefcase,
    title: 'We are a company',
    description: 'Run compliant CSR programs with campaigns, funding and clean reporting.',
    accent: 'bg-success-soft text-success',
  },
];

export default function RoleSelection() {
  const navigate = useNavigate();

  return (
    <div>
      <h1 className="text-2xl font-extrabold">How will you use Sahayog?</h1>
      <p className="mt-1.5 text-sm text-muted">Pick the account type that fits — you can always add more later.</p>

      <div className="mt-8 space-y-3">
        {ROLES.map((role, index) => (
          <motion.button
            key={role.value}
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08, duration: 0.35 }}
            onClick={() => navigate(`${PATHS.signup}?role=${role.value}`)}
            className="group w-full text-left"
          >
            <Card interactive className="flex items-center gap-4 p-5">
              <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${role.accent}`}>
                <role.icon className="size-6" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold text-text">{role.title}</span>
                <span className="mt-0.5 block text-[13px] leading-relaxed text-muted">{role.description}</span>
              </span>
              <ArrowRight
                className="size-5 shrink-0 text-faint transition-transform group-hover:translate-x-1 group-hover:text-primary"
                aria-hidden
              />
            </Card>
          </motion.button>
        ))}
      </div>

      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to={PATHS.login} className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
