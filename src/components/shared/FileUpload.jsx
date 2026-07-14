import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { CloudUpload, File as FileIcon, X } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Drag-and-drop upload (frontend-only — files are held in memory as metadata).
 * value: [{ name, size }], onChange(files).
 */
export function FileUpload({ value = [], onChange, accept, maxFiles = 5, hint, className }) {
  const onDrop = useCallback(
    (accepted) => {
      const next = [...value, ...accepted.map((f) => ({ name: f.name, size: f.size }))].slice(0, maxFiles);
      onChange(next);
    },
    [value, onChange, maxFiles]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept, maxFiles });

  return (
    <div className={className}>
      <div
        {...getRootProps()}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed px-6 py-8 text-center transition-colors',
          isDragActive ? 'border-primary bg-primary-soft/50' : 'border-border bg-surface-2/50 hover:border-border-strong'
        )}
      >
        <input {...getInputProps()} aria-label="Upload files" />
        <CloudUpload className={cn('mb-3 size-8', isDragActive ? 'text-primary' : 'text-faint')} aria-hidden />
        <p className="text-sm font-medium text-text">
          {isDragActive ? 'Drop files here' : 'Drag & drop files, or click to browse'}
        </p>
        <p className="mt-1 text-xs text-faint">{hint ?? `Up to ${maxFiles} files`}</p>
      </div>

      {value.length > 0 && (
        <ul className="mt-3 space-y-2">
          {value.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm"
            >
              <FileIcon className="size-4 shrink-0 text-muted" aria-hidden />
              <span className="min-w-0 flex-1 truncate text-text">{file.name}</span>
              <span className="stat-figure shrink-0 text-xs text-faint">{Math.max(1, Math.round(file.size / 1024))} KB</span>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                className="rounded p-1 text-faint hover:text-danger"
              >
                <X className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
