import { cn } from '@/lib/cn';
import { useUiStore } from '@/stores/uiStore';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { MobileNav, BottomNav } from './MobileNav';
import { TransitionOutlet } from '@/components/shared/TransitionOutlet';
import { CommandPalette } from '@/components/shared/CommandPalette';
import { DevToolsWidget } from '@/components/shared/DevToolsWidget';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';

/** Authenticated workspace chrome — shared by all four role modules. */
export default function AppShell() {
  const collapsed = useUiStore((s) => s.sidebarCollapsed);

  return (
    <div className="min-h-screen bg-bg">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-fg"
      >
        Skip to content
      </a>

      <Sidebar />
      <MobileNav />

      <div className={cn('transition-[padding] duration-200 ease-out', collapsed ? 'md:pl-[76px]' : 'md:pl-[260px]')}>
        <Topbar />
        <main id="main-content" className="mx-auto w-full max-w-[1400px] px-4 pb-24 pt-6 sm:px-6 md:pb-10">
          <ErrorBoundary>
            <TransitionOutlet />
          </ErrorBoundary>
        </main>
      </div>

      <BottomNav />
      <CommandPalette />
      <DevToolsWidget />
    </div>
  );
}
