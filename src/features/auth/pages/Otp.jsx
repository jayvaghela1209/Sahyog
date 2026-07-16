import { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import toast from 'react-hot-toast';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/cn';
import { PATHS } from '@/constants/routes';
import { authService } from '@/services/authService';
import { Button } from '@/components/ui/Button';

const LENGTH = 6;

export default function Otp() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get('email') ?? '';
  const [digits, setDigits] = useState(Array(LENGTH).fill(''));
  const [busy, setBusy] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const inputsRef = useRef([]);

  function setDigit(index, value) {
    setInvalid(false);
    const next = [...digits];
    next[index] = value;
    setDigits(next);
    if (value && index < LENGTH - 1) inputsRef.current[index + 1]?.focus();
  }

  function handleKeyDown(index, event) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  }

  function handlePaste(event) {
    const text = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH);
    if (!text) return;
    event.preventDefault();
    setDigits(text.split('').concat(Array(LENGTH - text.length).fill('')));
    inputsRef.current[Math.min(text.length, LENGTH - 1)]?.focus();
  }

  async function verify() {
    setBusy(true);
    try {
      await authService.verifyOtp(digits.join(''));
      toast.success('Code verified');
      navigate(`${PATHS.resetPassword}?email=${encodeURIComponent(email)}`);
    } catch (error) {
      setInvalid(true);
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary-soft">
        <ShieldCheck className="size-7 text-primary" aria-hidden />
      </span>
      <h1 className="mt-5 text-2xl font-extrabold">Check your inbox</h1>
      <p className="mt-1.5 text-sm text-muted">
        We sent a 6-digit code to <span className="font-semibold text-text">{email || 'your email'}</span>.
      </p>

      <div
        className="mt-8 flex justify-center gap-2.5"
        role="group"
        aria-label="One-time verification code"
        onPaste={handlePaste}
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (inputsRef.current[index] = el)}
            value={digit}
            onChange={(e) => setDigit(index, e.target.value.replace(/\D/g, '').slice(-1))}
            onKeyDown={(e) => handleKeyDown(index, e)}
            inputMode="numeric"
            maxLength={1}
            aria-label={`Digit ${index + 1}`}
            className={cn(
              'stat-figure size-12 rounded-xl border bg-surface text-center text-xl font-bold text-text shadow-xs transition-colors sm:size-13',
              'focus:border-primary focus:outline-2 focus:outline-offset-0 focus:outline-ring/25',
              invalid ? 'border-danger' : 'border-border'
            )}
          />
        ))}
      </div>

      <p className="mt-4 rounded-xl bg-accent-soft px-4 py-2.5 text-xs font-medium text-accent">
        Demo hint: the verification code is always <span className="stat-figure font-bold">246810</span>
      </p>

      <Button
        className="mt-6 w-full"
        size="lg"
        loading={busy}
        disabled={digits.some((d) => !d)}
        onClick={verify}
      >
        Verify code
      </Button>

      <p className="mt-4 text-[13px] text-muted">
        Didn't get it?{' '}
        <button
          type="button"
          onClick={() => toast.success('A new code is on its way')}
          className="font-semibold text-primary hover:underline"
        >
          Resend code
        </button>
      </p>

      <p className="mt-8">
        <Link
          to={PATHS.login}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-text"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
