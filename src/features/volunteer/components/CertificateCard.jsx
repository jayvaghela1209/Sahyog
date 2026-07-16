import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { Award, CalendarDays, Clock, Download, ShieldCheck } from 'lucide-react';
import { formatDate } from '@/lib/date';
import { downloadHtml } from '@/lib/download';
import { PATHS } from '@/constants/routes';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { BrandMark } from '@/components/shared/Brand';
import { CopyButton } from '@/components/shared/CopyButton';

/**
 * Standalone A4-landscape certificate document. Colors are intentionally
 * hardcoded here — this is a generated print artifact, not themed UI.
 */
function buildCertificateHtml(certificate) {
  const issued = formatDate(certificate.issuedAt);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Certificate ${certificate.code} — Sahayog</title>
<style>
  @page { size: A4 landscape; margin: 0; }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 24px; background: #ece7dc;
    font-family: Georgia, 'Times New Roman', serif; color: #1F3864;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .sheet {
    width: 1088px; max-width: 100%; height: 768px; margin: 0 auto;
    background: #fffdf6; border: 4px solid #1F3864; padding: 12px;
    box-shadow: 0 12px 40px rgba(31, 56, 100, 0.25);
  }
  .inner {
    height: 100%; border: 2px solid #B08D2B; padding: 44px 72px;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; position: relative;
  }
  .corner { position: absolute; width: 34px; height: 34px; border-color: #B08D2B; border-style: solid; }
  .corner.tl { top: 10px; left: 10px; border-width: 3px 0 0 3px; }
  .corner.tr { top: 10px; right: 10px; border-width: 3px 3px 0 0; }
  .corner.bl { bottom: 10px; left: 10px; border-width: 0 0 3px 3px; }
  .corner.br { bottom: 10px; right: 10px; border-width: 0 3px 3px 0; }
  .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 26px; }
  .mark {
    width: 46px; height: 46px; border-radius: 12px; color: #fffdf6;
    background: linear-gradient(135deg, #1F3864, #B08D2B);
    display: flex; align-items: center; justify-content: center;
    font-family: Arial, sans-serif; font-size: 26px; font-weight: 700;
  }
  .wordmark { font-family: Arial, sans-serif; font-size: 22px; font-weight: 800; letter-spacing: 0.02em; }
  .eyebrow { font-family: Arial, sans-serif; font-size: 13px; letter-spacing: 0.42em; text-transform: uppercase; color: #B08D2B; margin: 0 0 6px; }
  h1 { font-size: 40px; font-weight: 400; letter-spacing: 0.04em; margin: 0 0 22px; }
  .presented { font-size: 15px; font-style: italic; color: #5a6b8c; margin: 0 0 10px; }
  .name {
    font-size: 58px; line-height: 1.1; margin: 0 0 8px; color: #1F3864;
    border-bottom: 2px solid #B08D2B; padding: 0 32px 14px; max-width: 90%;
  }
  .body { font-size: 16px; line-height: 1.7; color: #3c4c6e; max-width: 760px; margin: 18px 0 0; }
  .body strong { color: #1F3864; }
  .meta { display: flex; gap: 56px; margin-top: 32px; }
  .meta div { text-align: center; }
  .meta .label { font-family: Arial, sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #B08D2B; }
  .meta .value { font-size: 19px; margin-top: 6px; color: #1F3864; }
  .footer { margin-top: 34px; font-family: 'Courier New', monospace; font-size: 13px; color: #5a6b8c; }
  .footer .code { color: #1F3864; font-weight: 700; letter-spacing: 0.12em; }
  @media print { body { padding: 0; background: #fffdf6; } .sheet { box-shadow: none; height: 100vh; width: 100%; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="inner">
      <span class="corner tl"></span><span class="corner tr"></span>
      <span class="corner bl"></span><span class="corner br"></span>
      <div class="brand">
        <div class="mark">S</div>
        <div class="wordmark">Sahayog</div>
      </div>
      <p class="eyebrow">Certificate of Volunteering</p>
      <h1>Certificate of Appreciation</h1>
      <p class="presented">This certificate is proudly presented to</p>
      <p class="name">${certificate.volunteerName}</p>
      <p class="body">
        in recognition of <strong>${certificate.hours} hours</strong> of dedicated volunteer service at
        <strong>&ldquo;${certificate.eventTitle}&rdquo;</strong>, organised by <strong>${certificate.ngoName}</strong>.
      </p>
      <div class="meta">
        <div><div class="label">Hours served</div><div class="value">${certificate.hours}</div></div>
        <div><div class="label">Date issued</div><div class="value">${issued}</div></div>
        <div><div class="label">Certificate no.</div><div class="value">${certificate.code}</div></div>
      </div>
      <p class="footer">
        Verify authenticity at sahayog.example/verify/<span class="code">${certificate.code}</span>
      </p>
    </div>
  </div>
</body>
</html>`;
}

/** Decorative certificate tile with verify + download actions. */
export function CertificateCard({ certificate, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.05, 0.25) }}
      className="h-full"
    >
      <Card interactive className="h-full p-1.5">
        <div className="flex h-full flex-col rounded-[15px] border border-dashed border-border-strong p-5">
          <div className="flex items-start justify-between gap-3">
            <BrandMark className="size-9" />
            <StatusBadge status={certificate.status} />
          </div>

          <div className="mt-4 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
              Certificate of volunteering
            </p>
            <h3 className="mt-1.5 line-clamp-2 text-[15px] font-bold leading-snug">{certificate.eventTitle}</h3>
            <p className="mt-1 truncate text-[13px] text-muted">{certificate.ngoName}</p>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted">
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-faint" aria-hidden />
                <span className="stat-figure font-semibold text-text">{certificate.hours} hrs</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarDays className="size-3.5 text-faint" aria-hidden />
                {formatDate(certificate.issuedAt)}
              </span>
              <span className="flex items-center gap-1.5">
                <Award className="size-3.5 text-faint" aria-hidden />
                Verified {certificate.verifyCount ?? 0}×
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-surface-2 py-1 pl-3 pr-1">
              <code className="stat-figure truncate text-[13px] font-semibold tracking-wide text-text">
                {certificate.code}
              </code>
              <CopyButton text={certificate.code} label="Copy code" />
            </div>
          </div>

          <div className="mt-5 flex gap-2">
            <Button variant="secondary" size="sm" className="flex-1" asChild>
              <Link to={PATHS.verifyCode(certificate.code)}>
                <ShieldCheck className="size-4" aria-hidden />
                Verify
              </Link>
            </Button>
            <Button
              variant="soft"
              size="sm"
              className="flex-1"
              onClick={() =>
                downloadHtml(buildCertificateHtml(certificate), `sahayog-certificate-${certificate.code}.html`)
              }
            >
              <Download className="size-4" aria-hidden />
              Download
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
