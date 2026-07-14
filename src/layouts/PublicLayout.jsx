import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ArrowRight, Menu } from 'lucide-react';
import { cn } from '@/lib/cn';
import { PATHS } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { roleHome } from '@/constants/routes';
import { Button } from '@/components/ui/Button';
import { Drawer, DrawerBody, DrawerContent, DrawerHeader } from '@/components/ui/Drawer';
import { Separator } from '@/components/ui/Separator';
import { Brand } from '@/components/shared/Brand';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { TransitionOutlet } from '@/components/shared/TransitionOutlet';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';

const NAV_LINKS = [
  { label: 'Features', to: PATHS.features },
  { label: 'How it works', to: PATHS.howItWorks },
  { label: 'CSR Solutions', to: PATHS.csrSolutions },
  { label: 'Pricing', to: PATHS.pricing },
  { label: 'Blog', to: PATHS.blog },
];

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Features', to: PATHS.features },
      { label: 'How it works', to: PATHS.howItWorks },
      { label: 'Pricing', to: PATHS.pricing },
      { label: 'Verify a certificate', to: PATHS.verify },
      { label: 'Explore the demo', to: PATHS.explore },
    ],
  },
  {
    title: 'Solutions',
    links: [
      { label: 'For volunteers', to: PATHS.forVolunteers },
      { label: 'For NGOs', to: PATHS.forNgos },
      { label: 'For companies', to: PATHS.forCompanies },
      { label: 'CSR compliance', to: PATHS.csrSolutions },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', to: PATHS.about },
      { label: 'Careers', to: PATHS.careers },
      { label: 'Blog', to: PATHS.blog },
      { label: 'Contact', to: PATHS.contact },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy policy', to: PATHS.privacy },
      { label: 'Terms of service', to: PATHS.terms },
      { label: 'FAQs', to: PATHS.faqs },
    ],
  },
];

export default function PublicLayout() {
  const { isAuthenticated, role } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-fg"
      >
        Skip to content
      </a>

      <header
        className={cn(
          'sticky top-0 z-40 border-b transition-all duration-200',
          scrolled ? 'border-border bg-bg/85 shadow-xs backdrop-blur-md' : 'border-transparent bg-transparent'
        )}
      >
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-6 px-4 sm:px-6">
          <Brand />
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive ? 'text-primary' : 'text-muted hover:bg-surface-2 hover:text-text'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            {isAuthenticated ? (
              <Button asChild size="sm">
                <Link to={roleHome(role)}>
                  Open dashboard
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <Link to={PATHS.login}>Sign in</Link>
                </Button>
                <Button asChild size="sm" className="hidden sm:inline-flex">
                  <Link to={PATHS.explore}>
                    Explore demo
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </Button>
              </>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-muted transition-colors hover:bg-surface-2 hover:text-text lg:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <Drawer open={menuOpen} onOpenChange={setMenuOpen}>
        <DrawerContent side="right" className="max-w-[300px]">
          <DrawerHeader title="Menu" />
          <DrawerBody className="space-y-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-surface-2 hover:text-text'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Separator className="!my-4" />
            <div className="space-y-2 px-1">
              <Button asChild variant="secondary" className="w-full" onClick={() => setMenuOpen(false)}>
                <Link to={PATHS.login}>Sign in</Link>
              </Button>
              <Button asChild className="w-full" onClick={() => setMenuOpen(false)}>
                <Link to={PATHS.explore}>Explore the demo</Link>
              </Button>
            </div>
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      <main id="main-content" className="flex-1">
        <ErrorBoundary>
          <TransitionOutlet />
        </ErrorBoundary>
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
            <div>
              <Brand />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
                One trusted platform connecting volunteers, NGOs and companies to create verified social impact across India.
              </p>
            </div>
            {FOOTER_COLUMNS.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <p className="text-[13px] font-semibold text-text">{column.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.to + link.label}>
                      <Link to={link.to} className="text-[13px] text-muted transition-colors hover:text-text">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 sm:flex-row sm:items-center">
            <p className="text-xs text-faint">© {new Date().getFullYear()} Sahayog Technologies Pvt. Ltd. All rights reserved.</p>
            <p className="text-xs text-faint">Made with care for communities across India.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
