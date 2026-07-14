import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { IconButton } from '@/components/ui/Button';
import { Tooltip } from '@/components/ui/Tooltip';

export function CopyButton({ text, label = 'Copy', className }) {
  const [copied, setCopied] = useState(false);

  return (
    <Tooltip content={copied ? 'Copied!' : label}>
      <IconButton
        label={label}
        size="icon-sm"
        className={className}
        onClick={async () => {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        }}
      >
        {copied ? <Check className="size-4 text-success" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      </IconButton>
    </Tooltip>
  );
}
