import { Contrast, Moon, Sun } from 'lucide-react';
import { useThemeStore } from '@/stores/themeStore';
import { IconButton } from '@/components/ui/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';

const OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'hc', label: 'High contrast', icon: Contrast },
];

export function ThemeToggle() {
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const Current = OPTIONS.find((o) => o.value === theme)?.icon ?? Sun;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton label="Change theme" variant="ghost">
          <Current className="size-4.5" aria-hidden />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-44">
        {OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.value}
            icon={option.icon}
            onSelect={() => setTheme(option.value)}
            className={theme === option.value ? 'bg-surface-2 font-medium' : undefined}
          >
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
