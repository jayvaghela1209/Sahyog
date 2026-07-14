import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Command } from 'cmdk';
import { CalendarDays, Contrast, Clock, HeartHandshake, LogOut, Moon, Search, Sun } from 'lucide-react';
import { NAV_CONFIG } from '@/constants/nav';
import { PATHS } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/authService';
import { useUiStore } from '@/stores/uiStore';
import { useThemeStore } from '@/stores/themeStore';
import { useHotkey } from '@/hooks/useHotkey';
import { storage } from '@/lib/storage';
import { db } from '@/services/db';
import { Kbd } from '@/components/ui/Kbd';

const RECENT_KEY = 'sahayog.recentSearches';

function itemClass() {
  return 'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-text data-[selected=true]:bg-surface-2';
}

/** ⌘K palette: role navigation, quick actions and live entity search. */
export function CommandPalette() {
  const open = useUiStore((s) => s.paletteOpen);
  const setOpen = useUiStore((s) => s.setPaletteOpen);
  const { role, isAuthenticated } = useAuth();
  const setTheme = useThemeStore((s) => s.setTheme);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [recents, setRecents] = useState(() => storage.get(RECENT_KEY, []));

  useHotkey('mod+k', () => setOpen(!open), { allowInInput: true });

  const navItems = useMemo(
    () => (NAV_CONFIG[role] ?? []).flatMap((group) => group.items),
    [role]
  );

  // Live entity search against the local db (events + NGOs by name).
  const matches = useMemo(() => {
    if (!isAuthenticated || query.trim().length < 2) return { events: [], ngos: [] };
    const q = query.trim().toLowerCase();
    return {
      events: db.all('events').filter((e) => e.title.toLowerCase().includes(q)).slice(0, 4),
      ngos: db.all('ngos').filter((n) => n.name.toLowerCase().includes(q)).slice(0, 4),
    };
  }, [query, isAuthenticated]);

  function go(path, label) {
    setOpen(false);
    setQuery('');
    if (label) {
      const next = [{ label, path }, ...recents.filter((r) => r.path !== path)].slice(0, 5);
      setRecents(next);
      storage.set(RECENT_KEY, next);
    }
    navigate(path);
  }

  const eventBase = role === 'ngo' ? PATHS.ngo.eventDetail : PATHS.volunteer.eventDetail;

  return (
    <Command.Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery('');
      }}
      label="Command palette"
      loop
      shouldFilter={true}
      className="fixed left-1/2 top-[12vh] z-50 w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-dialog border border-border bg-surface shadow-lg animate-dialog-in"
      overlayClassName="fixed inset-0 z-50 bg-overlay backdrop-blur-[2px] animate-fade-in"
    >
      <div className="flex items-center gap-3 border-b border-border px-4">
        <Search className="size-4 shrink-0 text-faint" aria-hidden />
        <Command.Input
          value={query}
          onValueChange={setQuery}
          placeholder="Search pages, events, NGOs…"
          className="h-13 w-full bg-transparent text-[15px] text-text outline-none placeholder:text-faint"
        />
        <Kbd>Esc</Kbd>
      </div>

      <Command.List className="max-h-[52vh] overflow-y-auto p-2">
        <Command.Empty className="px-3 py-10 text-center text-sm text-muted">
          No results for “{query}”.
        </Command.Empty>

        {!query && recents.length > 0 && (
          <Command.Group heading="Recent" className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-faint [&_[cmdk-group-items]]:mt-1 [&_[cmdk-group-items]]:space-y-0.5">
            {recents.map((recent) => (
              <Command.Item key={recent.path} value={`recent-${recent.label}`} onSelect={() => go(recent.path)} className={itemClass()}>
                <Clock className="size-4 text-faint" aria-hidden />
                <span className="font-normal normal-case tracking-normal">{recent.label}</span>
              </Command.Item>
            ))}
          </Command.Group>
        )}

        {isAuthenticated && (
          <Command.Group heading="Go to" className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-faint [&_[cmdk-group-items]]:mt-1 [&_[cmdk-group-items]]:space-y-0.5">
            {navItems.map((item) => (
              <Command.Item key={item.path} value={item.label} onSelect={() => go(item.path, item.label)} className={itemClass()}>
                <item.icon className="size-4 text-muted" aria-hidden />
                <span className="font-normal normal-case tracking-normal">{item.label}</span>
              </Command.Item>
            ))}
          </Command.Group>
        )}

        {matches.events.length > 0 && (
          <Command.Group heading="Events" className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-faint [&_[cmdk-group-items]]:mt-1 [&_[cmdk-group-items]]:space-y-0.5">
            {matches.events.map((event) => (
              <Command.Item
                key={event.id}
                value={`event-${event.title}-${event.id}`}
                onSelect={() => go(eventBase(event.id), event.title)}
                className={itemClass()}
              >
                <CalendarDays className="size-4 text-muted" aria-hidden />
                <span className="min-w-0 flex-1 truncate font-normal normal-case tracking-normal">{event.title}</span>
                <span className="text-xs normal-case text-faint">{event.city}</span>
              </Command.Item>
            ))}
          </Command.Group>
        )}

        {matches.ngos.length > 0 && (
          <Command.Group heading="NGOs" className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-faint [&_[cmdk-group-items]]:mt-1 [&_[cmdk-group-items]]:space-y-0.5">
            {matches.ngos.map((ngo) => (
              <Command.Item
                key={ngo.id}
                value={`ngo-${ngo.name}-${ngo.id}`}
                onSelect={() => go(PATHS.volunteer.ngoDetail(ngo.id), ngo.name)}
                className={itemClass()}
              >
                <HeartHandshake className="size-4 text-muted" aria-hidden />
                <span className="min-w-0 flex-1 truncate font-normal normal-case tracking-normal">{ngo.name}</span>
                <span className="text-xs normal-case text-faint">{ngo.city}</span>
              </Command.Item>
            ))}
          </Command.Group>
        )}

        <Command.Group heading="Actions" className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-faint [&_[cmdk-group-items]]:mt-1 [&_[cmdk-group-items]]:space-y-0.5">
          <Command.Item value="switch to light theme" onSelect={() => { setTheme('light'); setOpen(false); }} className={itemClass()}>
            <Sun className="size-4 text-muted" aria-hidden />
            <span className="font-normal normal-case tracking-normal">Switch to light theme</span>
          </Command.Item>
          <Command.Item value="switch to dark theme" onSelect={() => { setTheme('dark'); setOpen(false); }} className={itemClass()}>
            <Moon className="size-4 text-muted" aria-hidden />
            <span className="font-normal normal-case tracking-normal">Switch to dark theme</span>
          </Command.Item>
          <Command.Item value="switch to high contrast theme" onSelect={() => { setTheme('hc'); setOpen(false); }} className={itemClass()}>
            <Contrast className="size-4 text-muted" aria-hidden />
            <span className="font-normal normal-case tracking-normal">High contrast theme</span>
          </Command.Item>
          {isAuthenticated && (
            <Command.Item
              value="sign out"
              onSelect={() => {
                setOpen(false);
                authService.logout();
                navigate(PATHS.home);
              }}
              className={itemClass()}
            >
              <LogOut className="size-4 text-danger" aria-hidden />
              <span className="font-normal normal-case tracking-normal text-danger">Sign out</span>
            </Command.Item>
          )}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
