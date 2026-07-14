import { cn } from '@/lib/cn';
import { initials } from '@/lib/format';

/**
 * Brand-safe identity gradients — avatars are generated, never stock photos.
 * The seed (usually the entity id) picks a stable gradient per person/org.
 */
const GRADIENTS = [
  'linear-gradient(135deg,#1F3864,#3A5D9C)',
  'linear-gradient(135deg,#B08D2B,#D4AF54)',
  'linear-gradient(135deg,#2E5E4E,#46937C)',
  'linear-gradient(135deg,#5B4FA8,#8B7FD0)',
  'linear-gradient(135deg,#8A4B2D,#C17352)',
  'linear-gradient(135deg,#31567F,#5E88C2)',
  'linear-gradient(135deg,#6D3A55,#A05C82)',
  'linear-gradient(135deg,#3D6068,#5F98A5)',
];

function hashString(str = '') {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) hash = (hash * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(hash);
}

export function gradientFor(seed) {
  return GRADIENTS[hashString(String(seed)) % GRADIENTS.length];
}

const sizes = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-lg',
  xl: 'size-20 text-2xl',
};

export function Avatar({ name = '', seed, size = 'md', square = false, className }) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center font-heading font-bold text-white',
        square ? 'rounded-xl' : 'rounded-full',
        sizes[size],
        className
      )}
      style={{ background: gradientFor(seed ?? name) }}
    >
      {initials(name)}
    </span>
  );
}

export function AvatarGroup({ items = [], max = 4, size = 'sm', className }) {
  const shown = items.slice(0, max);
  const rest = items.length - shown.length;
  return (
    <span className={cn('flex -space-x-2', className)}>
      {shown.map((item, i) => (
        <Avatar
          key={item.id ?? i}
          name={item.name}
          seed={item.seed ?? item.id}
          size={size}
          className="ring-2 ring-surface"
        />
      ))}
      {rest > 0 && (
        <span
          className={cn(
            'inline-flex items-center justify-center rounded-full bg-surface-2 font-medium text-muted ring-2 ring-surface',
            sizes[size]
          )}
        >
          +{rest}
        </span>
      )}
    </span>
  );
}
