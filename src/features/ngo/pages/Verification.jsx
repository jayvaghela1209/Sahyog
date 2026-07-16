import { useState } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, Check, FileText, Hourglass, Send, Sparkles } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatDateTime } from '@/lib/date';
import { useAuth } from '@/hooks/useAuth';
import { useNgo, useSubmitVerification } from '@/hooks/queries/useNgos';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { Timeline } from '@/components/ui/Timeline';
import { ErrorState } from '@/components/shared/ErrorState';
import { FileUpload } from '@/components/shared/FileUpload';
import { PageHeader } from '@/components/shared/PageHeader';

const HERO_TINTS = {
  verified: 'bg-success-soft text-success',
  pending: 'bg-warning-soft text-warning',
  rejected: 'bg-danger-soft text-danger',
  unverified: 'bg-surface-2 text-muted',
};

const HERO_COPY = {
  verified: {
    title: 'Your organisation is verified',
    body: 'Volunteers and companies see a verified badge on your profile.',
  },
  pending: {
    title: 'Verification under review',
    body: 'Our team is checking your documents — no action needed right now.',
  },
  rejected: {
    title: 'Verification was not approved',
    body: 'Review the note below, fix your documents and resubmit.',
  },
  unverified: {
    title: 'Get your organisation verified',
    body: 'Upload your registration documents to unlock the verified badge.',
  },
};

const BENEFITS = [
  'Verified badge on your public profile',
  'Priority placement in volunteer search',
  'Eligible for corporate donations and CSR campaigns',
  'Higher trust with volunteers and companies',
];

export default function Verification() {
  const { profileId } = useAuth();
  const { data: ngo, isLoading, isError, refetch } = useNgo(profileId);
  const submit = useSubmitVerification();
  const [files, setFiles] = useState([]);

  if (isError) {
    return (
      <div>
        <PageHeader title="Verification" description="Build trust with a verified organisation profile." />
        <ErrorState onRetry={refetch} />
      </div>
    );
  }

  if (isLoading || !ngo) {
    return (
      <div>
        <PageHeader title="Verification" description="Build trust with a verified organisation profile." />
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          <Card>
            <CardContent className="flex items-center gap-5">
              <Skeleton className="size-16 rounded-2xl" />
              <div className="flex-1">
                <SkeletonText lines={2} />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <SkeletonText lines={4} />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const verification = ngo.verification ?? { status: 'unverified', docs: [] };
  const status = verification.status;
  const copy = HERO_COPY[status] ?? HERO_COPY.unverified;
  const decided = ['verified', 'rejected'].includes(status);

  const timelineItems = [
    {
      id: 'submitted',
      title: 'Documents submitted',
      description: verification.submittedAt
        ? 'We received your registration documents.'
        : 'Upload documents to start the process.',
      meta: verification.submittedAt ? formatDateTime(verification.submittedAt) : 'Not submitted yet',
      tone: verification.submittedAt ? 'success' : 'neutral',
    },
    {
      id: 'review',
      title: 'Under review',
      description: decided
        ? 'Review complete.'
        : status === 'pending'
          ? 'Our team is verifying the details.'
          : 'Starts after you submit.',
      tone: status === 'pending' ? 'info' : decided ? 'success' : 'neutral',
      icon: status === 'pending' ? Hourglass : undefined,
    },
    {
      id: 'decision',
      title: 'Decision',
      description:
        status === 'verified'
          ? 'Approved — your NGO is verified.'
          : status === 'rejected'
            ? 'Not approved this time.'
            : 'Typically 2–3 working days after submission.',
      meta: verification.reviewedAt ? formatDateTime(verification.reviewedAt) : undefined,
      tone: status === 'verified' ? 'success' : status === 'rejected' ? 'danger' : 'neutral',
    },
  ];

  return (
    <div>
      <PageHeader title="Verification" description="Build trust with a verified organisation profile." />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        {/* LEFT — status hero + actions */}
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <Card>
              <CardContent className="flex flex-wrap items-center gap-5 p-6">
                <span
                  className={cn(
                    'flex size-16 shrink-0 items-center justify-center rounded-2xl',
                    HERO_TINTS[status] ?? HERO_TINTS.unverified
                  )}
                >
                  <BadgeCheck className="size-8" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-bold">{copy.title}</h2>
                    <StatusBadge status={status} />
                  </div>
                  <p className="mt-1 text-sm text-muted">{copy.body}</p>
                  {verification.note && (
                    <p className="mt-3 rounded-xl bg-surface-2 px-3.5 py-2.5 text-[13px] leading-relaxed text-muted">
                      <span className="font-semibold text-text">Reviewer note:</span> {verification.note}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {['unverified', 'rejected'].includes(status) && (
            <Card>
              <CardHeader>
                <CardTitle>{status === 'rejected' ? 'Resubmit documents' : 'Submit documents'}</CardTitle>
                <CardDescription>
                  Registration certificate, 80G/12A (if available) and a recent activity report work best.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <FileUpload value={files} onChange={setFiles} hint="PDF or images, up to 5 files" />
                <div className="mt-5 flex justify-end">
                  <Button
                    disabled={files.length === 0}
                    loading={submit.isPending}
                    onClick={() =>
                      submit.mutate(
                        { id: profileId, docs: files.map((file) => file.name) },
                        { onSuccess: () => setFiles([]) }
                      )
                    }
                  >
                    <Send className="size-4" aria-hidden />
                    Submit for verification
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {status === 'pending' && (
            <Card className="border-info/30">
              <CardContent className="flex items-start gap-4 p-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-info-soft">
                  <Hourglass className="size-5 text-info" aria-hidden />
                </span>
                <p className="text-[13px] leading-relaxed text-muted">
                  Reviews typically take <span className="font-semibold text-text">2–3 working days</span>. We will
                  notify you as soon as a decision is made — you can keep running events in the meantime.
                </p>
              </CardContent>
            </Card>
          )}

          {status === 'verified' && (
            <Card className="border-success/30">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-success-soft">
                    <Sparkles className="size-5 text-success" aria-hidden />
                  </span>
                  <h3 className="text-base font-semibold">You now enjoy every trust benefit</h3>
                </div>
                <ul className="mt-4 space-y-2.5">
                  {BENEFITS.map((benefit) => (
                    <li key={benefit} className="flex items-center gap-2.5 text-sm text-muted">
                      <Check className="size-4 shrink-0 text-success" aria-hidden />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        {/* RIGHT — timeline + docs */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Progress</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <Timeline items={timelineItems} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Submitted documents</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {(verification.docs ?? []).length === 0 ? (
                <p className="text-sm text-faint">No documents uploaded yet.</p>
              ) : (
                <ul className="space-y-2">
                  {verification.docs.map((doc) => (
                    <li
                      key={doc}
                      className="flex items-center gap-3 rounded-xl border border-border bg-surface-2/50 px-3.5 py-2.5 text-sm"
                    >
                      <FileText className="size-4 shrink-0 text-muted" aria-hidden />
                      <span className="truncate text-text">{doc}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
