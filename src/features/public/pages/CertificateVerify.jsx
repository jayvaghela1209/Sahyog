import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { motion } from 'framer-motion';
import { Award, BadgeCheck, CircleX, Search, ShieldQuestion } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { formatDate } from '@/lib/date';
import { useVerifyCertificate } from '@/hooks/queries/useCertificates';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Separator } from '@/components/ui/Separator';
import { BrandMark } from '@/components/shared/Brand';

function ResultCard({ result }) {
  if (!result) return null;

  if (!result.found) {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-danger/40 p-7 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-danger-soft">
            <CircleX className="size-7 text-danger" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-bold text-danger">Certificate not found</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            No certificate matches this code. Check for typos — codes look like{' '}
            <span className="stat-figure font-semibold text-text">SAH-2026-8F3KQ</span>. If the problem persists,
            the certificate may have been withdrawn.
          </p>
        </Card>
      </motion.div>
    );
  }

  const { certificate } = result;
  const revoked = certificate.status === 'revoked';

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <Card className={`overflow-hidden ${revoked ? 'border-warning/50' : 'border-success/40'}`} elevated>
        <div
          className={`flex items-center gap-3 px-6 py-4 ${revoked ? 'bg-warning-soft' : 'bg-success-soft'}`}
        >
          {revoked ? (
            <ShieldQuestion className="size-5 text-warning" aria-hidden />
          ) : (
            <BadgeCheck className="size-5 text-success" aria-hidden />
          )}
          <p className={`text-sm font-bold ${revoked ? 'text-warning' : 'text-success'}`}>
            {revoked ? 'Certificate found — but it has been revoked' : 'Authentic certificate — verified by Sahayog'}
          </p>
        </div>

        <div className="p-7">
          <div className="rounded-xl border-2 border-dashed border-accent/40 p-6 text-center">
            <BrandMark className="mx-auto size-10" />
            <p className="mt-3 font-heading text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
              Certificate of Volunteering
            </p>
            <p className="mt-3 font-heading text-2xl font-extrabold text-text">{certificate.volunteerName}</p>
            <p className="mt-1.5 text-sm text-muted">
              for contributing <span className="font-semibold text-text">{certificate.hours} hours</span> at
            </p>
            <p className="mt-0.5 text-[15px] font-semibold text-text">{certificate.eventTitle}</p>
            <p className="mt-0.5 text-sm text-muted">organised by {certificate.ngoName}</p>
            <Separator className="mx-auto my-5 max-w-40" />
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-[13px] text-muted">
              <span>
                Event date: <span className="font-medium text-text">{formatDate(certificate.eventDate)}</span>
              </span>
              <span>
                Issued: <span className="font-medium text-text">{formatDate(certificate.issuedAt)}</span>
              </span>
            </div>
            <p className="stat-figure mx-auto mt-5 w-fit rounded-lg bg-surface-2 px-4 py-2 text-sm font-bold tracking-[0.2em] text-primary">
              {certificate.code}
            </p>
          </div>
          <p className="mt-4 text-center text-xs text-faint">
            This certificate has been verified {certificate.verifyCount} time{certificate.verifyCount === 1 ? '' : 's'}.
            {revoked && ' It was revoked by the issuing organisation and is no longer valid.'}
          </p>
        </div>
      </Card>
    </motion.div>
  );
}

export default function CertificateVerify() {
  const { code: codeParam } = useParams();
  const navigate = useNavigate();
  const [code, setCode] = useState(codeParam ?? '');
  const verify = useVerifyCertificate();

  useEffect(() => {
    if (codeParam) {
      setCode(codeParam);
      verify.mutate(codeParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeParam]);

  function handleSubmit(event) {
    event.preventDefault();
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    navigate(PATHS.verifyCode(clean), { replace: true });
    verify.mutate(clean);
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary-soft">
          <Award className="size-7 text-primary" aria-hidden />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold sm:text-4xl">Verify a certificate</h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-muted">
          Enter the unique code printed on any Sahayog certificate to confirm its authenticity. No account needed.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mx-auto mt-8 flex max-w-md gap-2.5">
        <Input
          icon={Search}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="SAH-2026-XXXXX"
          aria-label="Certificate code"
          className="stat-figure uppercase tracking-widest"
        />
        <Button type="submit" loading={verify.isPending}>
          Verify
        </Button>
      </form>
      <p className="mt-3 text-center text-xs text-faint">
        Tip: in this demo, open any certificate in the volunteer workspace to grab a real code.
      </p>

      <div className="mt-10">
        {verify.isPending ? (
          <Card className="p-10 text-center">
            <div className="mx-auto h-1.5 w-48 overflow-hidden rounded-full bg-surface-3">
              <motion.div
                className="h-full w-1/3 rounded-full bg-primary"
                animate={{ x: ['-100%', '300%'] }}
                transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
              />
            </div>
            <p className="mt-4 text-sm text-muted">Checking the certificate registry…</p>
          </Card>
        ) : (
          <ResultCard result={verify.data} />
        )}
      </div>
    </div>
  );
}
