import { Construction } from 'lucide-react';
import { EmptyState } from './EmptyState';

/** Temporary stand-in while a page is being built out. */
export function PagePlaceholder({ title }) {
  return (
    <EmptyState
      icon={Construction}
      title={title}
      description="This page is being assembled."
    />
  );
}
