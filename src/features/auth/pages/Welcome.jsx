import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Check, PartyPopper } from 'lucide-react';
import { roleHome } from '@/constants/routes';
import { CAUSES, SKILLS, INDUSTRIES } from '@/constants/enums';
import { CITIES } from '@/data/pools';
import { useAuth } from '@/hooks/useAuth';
import { volunteersApi } from '@/services/api/volunteers';
import { ngosApi } from '@/services/api/ngos';
import { companiesApi } from '@/services/api/companies';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Stepper } from '@/components/ui/Stepper';
import { TagInput } from '@/components/ui/TagInput';
import { Textarea } from '@/components/ui/Textarea';

const CITY_OPTIONS = CITIES.map((city) => ({ value: city, label: city }));
const INDUSTRY_OPTIONS = INDUSTRIES.map((industry) => ({ value: industry, label: industry }));

const STEPS = [
  { id: 'profile', label: 'Profile' },
  { id: 'interests', label: 'Focus areas' },
  { id: 'done', label: 'All set' },
];

/** Post-signup profile setup wizard — adapts to the signed-up role. */
export default function Welcome() {
  const { user, role, profileId } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ city: '', industry: '', bio: '', about: '', skills: [], causes: [] });

  const patch = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  async function finish() {
    setBusy(true);
    try {
      if (role === 'volunteer' && profileId) {
        await volunteersApi.update(profileId, {
          city: form.city,
          bio: form.bio,
          skills: form.skills,
          causes: form.causes,
        });
      } else if (role === 'ngo' && profileId) {
        await ngosApi.update(profileId, { city: form.city, about: form.about, causes: form.causes });
      } else if (role === 'corporate' && profileId) {
        await companiesApi.update(profileId, { city: form.city, industry: form.industry, focusAreas: form.causes });
      }
      setStep(2);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  const firstName = (user?.name ?? '').split(' ')[0];

  return (
    <div>
      <Stepper steps={STEPS} current={step} className="mb-8" />

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
          >
            <h1 className="text-2xl font-extrabold">Welcome, {firstName}!</h1>
            <p className="mt-1.5 text-sm text-muted">Let's set up your {role} profile — 30 seconds, promise.</p>

            <div className="mt-7 space-y-4">
              <div>
                <Label htmlFor="welcome-city">City</Label>
                <Select
                  id="welcome-city"
                  options={CITY_OPTIONS}
                  value={form.city}
                  onValueChange={patch('city')}
                  placeholder="Where are you based?"
                />
              </div>

              {role === 'corporate' && (
                <div>
                  <Label htmlFor="welcome-industry">Industry</Label>
                  <Select
                    id="welcome-industry"
                    options={INDUSTRY_OPTIONS}
                    value={form.industry}
                    onValueChange={patch('industry')}
                    placeholder="Select your industry"
                  />
                </div>
              )}

              {role === 'volunteer' && (
                <div>
                  <Label htmlFor="welcome-bio">Short bio</Label>
                  <Textarea
                    id="welcome-bio"
                    value={form.bio}
                    onChange={(e) => patch('bio')(e.target.value)}
                    placeholder="A line about you and why you volunteer…"
                    maxLength={240}
                    showCount
                    rows={3}
                  />
                </div>
              )}

              {role === 'ngo' && (
                <div>
                  <Label htmlFor="welcome-about">About your organisation</Label>
                  <Textarea
                    id="welcome-about"
                    value={form.about}
                    onChange={(e) => patch('about')(e.target.value)}
                    placeholder="What does your organisation do?"
                    maxLength={500}
                    showCount
                    rows={4}
                  />
                </div>
              )}
            </div>

            <Button className="mt-7 w-full" size="lg" onClick={() => setStep(1)}>
              Continue
            </Button>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="interests"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
          >
            <h1 className="text-2xl font-extrabold">
              {role === 'volunteer' ? 'What do you care about?' : 'Your focus areas'}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {role === 'volunteer'
                ? 'We use this to recommend events and NGOs you will love.'
                : 'These help the right partners and volunteers find you.'}
            </p>

            <div className="mt-7 space-y-5">
              <div>
                <Label htmlFor="welcome-causes">Causes</Label>
                <TagInput
                  id="welcome-causes"
                  value={form.causes}
                  onChange={patch('causes')}
                  suggestions={CAUSES}
                  placeholder="Pick a few causes…"
                />
              </div>
              {role === 'volunteer' && (
                <div>
                  <Label htmlFor="welcome-skills">Skills</Label>
                  <TagInput
                    id="welcome-skills"
                    value={form.skills}
                    onChange={patch('skills')}
                    suggestions={SKILLS}
                    placeholder="What can you help with?"
                  />
                </div>
              )}
            </div>

            <div className="mt-7 flex gap-3">
              <Button variant="secondary" size="lg" onClick={() => setStep(0)}>
                Back
              </Button>
              <Button className="flex-1" size="lg" loading={busy} onClick={finish}>
                Finish setup
              </Button>
            </div>
            <button
              type="button"
              onClick={finish}
              className="mt-4 w-full text-center text-[13px] font-medium text-faint hover:text-muted"
            >
              Skip for now
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="text-center"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', bounce: 0.5, delay: 0.15 }}
              className="mx-auto flex size-16 items-center justify-center rounded-full bg-success-soft"
            >
              <Check className="size-8 text-success" aria-hidden />
            </motion.span>
            <h1 className="mt-5 text-2xl font-extrabold">You're all set!</h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
              Your workspace is ready. Explore events, connect with the community and start creating impact.
            </p>
            <Button className="mt-8 w-full" size="lg" onClick={() => navigate(roleHome(role), { replace: true })}>
              <PartyPopper className="size-4.5" aria-hidden />
              Go to my dashboard
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
