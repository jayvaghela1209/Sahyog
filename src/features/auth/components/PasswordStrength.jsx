import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

const LEVELS = [
  { label: 'Too weak', tone: 'bg-danger', text: 'text-danger' },
  { label: 'Weak', tone: 'bg-warning-strong', text: 'text-warning' },
  { label: 'Good', tone: 'bg-info', text: 'text-info' },
  { label: 'Strong', tone: 'bg-success', text: 'text-success' },
];

export function scorePassword(password = '') {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(score, 3);
}

export function PasswordStrength({ password }) {
  if (!password) return null;
  const score = scorePassword(password);
  const level = LEVELS[score];

  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((step) => (
          <div key={step} className="h-1 flex-1 overflow-hidden rounded-full bg-surface-3">
            {step <= score && (
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 0.25 }}
                className={cn('h-full rounded-full', level.tone)}
              />
            )}
          </div>
        ))}
      </div>
      <p className={cn('mt-1.5 text-xs font-medium', level.text)}>{level.label}</p>
    </div>
  );
}
