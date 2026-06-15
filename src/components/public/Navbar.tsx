import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { Logo } from '../ui/Logo';
import { classNames } from '../../lib/utils';

interface NavbarProps {
  brandName?: string;
}

const NAV_LINKS = [
  { label: 'Lessons', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Book a lesson', href: '#booking' },
];

export function Navbar({ brandName = 'DriveWell' }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const onLinkClick = (href: string) => {
    setOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={classNames(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        scrolled ? 'py-3' : 'py-5'
      )}
    >
      <div className="container-page">
        <div
          className={classNames(
            'flex items-center justify-between rounded-2xl border border-white/60 px-4 py-2.5 transition-all duration-300 sm:px-5',
            scrolled
              ? 'glass shadow-card'
              : 'bg-white/40 backdrop-blur-md shadow-soft'
          )}
        >
          <Link to="/" className="flex items-center gap-2 ring-focus rounded-md">
            <Logo name={brandName} />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <button
                key={link.href}
                onClick={() => onLinkClick(link.href)}
                className="rounded-full px-4 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-white/80 hover:text-ink-900"
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/admin"
              className="hidden text-xs font-semibold text-ink-500 hover:text-ink-900 sm:inline-flex"
            >
              Staff sign in
            </Link>
            <button
              onClick={() => onLinkClick('#booking')}
              className="btn-primary px-5 py-2.5 text-sm"
            >
              Book a lesson
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => setOpen((v) => !v)}
              className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-800 shadow-soft md:hidden"
              aria-label="Toggle menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="mt-3 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card md:hidden animate-slide-up">
            <nav className="flex flex-col p-2">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.href}
                  onClick={() => onLinkClick(link.href)}
                  className="rounded-xl px-4 py-3 text-left text-sm font-medium text-ink-800 hover:bg-ink-50"
                >
                  {link.label}
                </button>
              ))}
              <Link
                to="/admin"
                className="rounded-xl px-4 py-3 text-left text-sm font-medium text-ink-500 hover:bg-ink-50"
              >
                Staff sign in
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
