import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { DEMO_ACCOUNTS } from '@/constants/demoAccounts';
import { PATHS, roleHome } from '@/constants/routes';
import { authService } from '@/services/authService';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

/** One-click demo entry — the front door for product demonstrations. */
export default function ExploreDemo() {
  const navigate = useNavigate();
  const [entering, setEntering] = useState(null);

  async function enterAs(role) {
    setEntering(role);
    try {
      await authService.demoLogin(role);
      navigate(roleHome(role));
    } finally {
      setEntering(null);
    }
  }

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(700px circle at 50% -10%, var(--primary-soft), transparent 60%), radial-gradient(500px circle at 90% 60%, var(--accent-soft), transparent 55%)',
        }}
      />
      <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <Badge tone="accent" className="mb-5">
            <Sparkles className="size-3.5" aria-hidden />
            Fully interactive demo — no signup needed
          </Badge>
          <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">Explore Sahayog</h1>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            Enter the product as any of the four roles with one click. Real workflows, realistic data,
            full CRUD — everything runs locally in your browser.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {DEMO_ACCOUNTS.map((account, index) => (
            <motion.div
              key={account.role}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 + index * 0.08 }}
            >
              <Card interactive elevated className="flex h-full flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft">
                    <account.icon className="size-6 text-primary" aria-hidden />
                  </span>
                  <Badge tone="outline">{account.title}</Badge>
                </div>
                <h2 className="mt-4 text-lg font-bold">{account.name}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{account.description}</p>
                <ul className="mt-4 flex-1 space-y-2">
                  {account.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2 text-[13px] text-muted">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden />
                      {highlight}
                    </li>
                  ))}
                </ul>
                <Button
                  className="mt-6 w-full"
                  loading={entering === account.role}
                  disabled={Boolean(entering) && entering !== account.role}
                  onClick={() => enterAs(account.role)}
                >
                  Enter as {account.title}
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-muted">
            Prefer the classic way?{' '}
            <Link to={PATHS.login} className="font-semibold text-primary hover:underline">
              Sign in with demo credentials
            </Link>
          </p>
          <p className="mt-2 text-xs text-faint">
            Demo data lives in your browser. Use the Developer Tools widget inside the app to switch roles or reset data anytime.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
