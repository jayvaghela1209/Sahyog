import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Download, FileText, Sparkles, Trash2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useGenerateReport, useRemoveReport, useReportsList } from '@/hooks/queries/useReports';
import { useCompany } from '@/hooks/queries/useCompanies';
import { downloadHtml } from '@/lib/download';
import { fromNow } from '@/lib/date';
import { titleCase } from '@/lib/format';
import { PageHeader } from '@/components/shared/PageHeader';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { FormField } from '@/components/ui/FormField';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/ui/Dialog';
import { buildReportHtml, formatSummaryValue, humanizeKey, reportFileName } from '../components/reportHtml';

const REPORT_TYPES = [
  { value: 'csr-quarterly', label: 'CSR compliance (quarterly)' },
  { value: 'impact', label: 'Impact summary' },
  { value: 'participation', label: 'Employee participation' },
];

const typeLabel = (type) => REPORT_TYPES.find((t) => t.value === type)?.label ?? titleCase(type);

const schema = z.object({
  type: z.string().min(1, 'Choose a report type'),
  period: z.string().min(2, 'Enter a period, e.g. "Q2 FY27"'),
  title: z.string().min(4, 'Give the report a title'),
});

function GenerateDialog({ open, onOpenChange }) {
  const { user, profileId } = useAuth();
  const generateReport = useGenerateReport();
  const [titleEdited, setTitleEdited] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { type: 'csr-quarterly', period: '', title: '' },
  });

  const type = watch('type');
  const period = watch('period');

  useEffect(() => {
    if (open) {
      reset({ type: 'csr-quarterly', period: '', title: '' });
      setTitleEdited(false);
    }
  }, [open, reset]);

  // Auto-suggest the title from type + period until the user edits it manually.
  useEffect(() => {
    if (titleEdited) return;
    const suggestion = period ? `${typeLabel(type)} — ${period}` : typeLabel(type);
    setValue('title', suggestion, { shouldValidate: false });
  }, [type, period, titleEdited, setValue]);

  async function onSubmit(values) {
    try {
      await generateReport.mutateAsync({
        ownerId: user.id,
        ownerRole: 'corporate',
        profileId,
        type: values.type,
        title: values.title,
        period: values.period,
      });
      onOpenChange(false);
    } catch {
      // failure toast handled by the mutation wrapper
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm">
        <DialogHeader
          title="Generate report"
          description="Compiles live programme data into a shareable document."
        />
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          <DialogBody className="space-y-4 pb-5">
            <FormField control={control} name="type" label="Report type" required>
              {(field, id, invalid) => (
                <Select
                  id={id}
                  invalid={invalid}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={REPORT_TYPES}
                />
              )}
            </FormField>
            <FormField label="Period" error={errors.period} required hint='For example "Q2 FY27" or "Apr–Jun 2026"'>
              {(id, invalid) => <Input id={id} invalid={invalid} placeholder="Q2 FY27" {...register('period')} />}
            </FormField>
            <FormField label="Title" error={errors.title} required hint="Suggested automatically — edit if you like">
              {(id, invalid) => (
                <Input
                  id={id}
                  invalid={invalid}
                  {...register('title', { onChange: () => setTitleEdited(true) })}
                />
              )}
            </FormField>
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">Cancel</Button>
            </DialogClose>
            <Button type="submit" loading={generateReport.isPending}>
              <Sparkles className="size-4" aria-hidden />
              {generateReport.isPending ? 'Generating…' : 'Generate'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Reports() {
  const { user, profileId } = useAuth();
  const reportsQ = useReportsList({ ownerId: user?.id });
  const companyQ = useCompany(profileId);
  const removeReport = useRemoveReport();
  const [generateOpen, setGenerateOpen] = useState(false);

  const reports = reportsQ.data ?? [];

  function handleDownload(report) {
    downloadHtml(buildReportHtml(report, companyQ.data?.name ?? ''), reportFileName(report));
  }

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Board-ready compliance, impact and participation reports built from live data."
        actions={
          <Button onClick={() => setGenerateOpen(true)}>
            <Sparkles className="size-4" aria-hidden />
            Generate report
          </Button>
        }
      />

      {reportsQ.isError ? (
        <ErrorState onRetry={reportsQ.refetch} />
      ) : reportsQ.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="flex items-start gap-4 p-5">
              <Skeleton className="size-11 rounded-xl" />
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-4.5 w-1/3" />
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="h-6 w-3/4" />
              </div>
            </Card>
          ))}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No reports yet"
          description="Generate your first report — it compiles spend, hours and partners for the chosen period."
          actionLabel="Generate report"
          onAction={() => setGenerateOpen(true)}
        />
      ) : (
        <div className="space-y-3">
          {reports.map((report, index) => (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(index, 6) * 0.04 }}
            >
              <Card interactive className="p-5">
                <div className="flex flex-wrap items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft">
                    <FileText className="size-5 text-primary" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[15px] font-semibold text-text">{report.title}</h3>
                      <Badge tone="outline">{report.period}</Badge>
                      <Badge tone={report.status === 'ready' ? 'success' : 'warning'} dot>
                        {titleCase(report.status)}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[13px] text-faint">
                      {typeLabel(report.type)} · Generated {fromNow(report.generatedAt)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {Object.entries(report.summary ?? {}).map(([key, value]) => (
                        <span
                          key={key}
                          className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-xs"
                        >
                          <span className="text-muted">{humanizeKey(key)}</span>
                          <span className="stat-figure font-semibold text-text">{formatSummaryValue(key, value)}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button variant="secondary" size="sm" onClick={() => handleDownload(report)}>
                      <Download className="size-4" aria-hidden />
                      Download
                    </Button>
                    <IconButton
                      label={`Delete ${report.title}`}
                      size="icon-sm"
                      className="text-faint hover:bg-danger-soft hover:text-danger"
                      onClick={() => removeReport(report.id)}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </IconButton>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <GenerateDialog open={generateOpen} onOpenChange={setGenerateOpen} />
    </div>
  );
}
