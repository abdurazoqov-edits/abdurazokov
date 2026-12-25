import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface NavbarProps {
  visible: boolean;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Skills', href: '#skills' },
  { label: 'Cards', href: '#cards' },
  { label: 'Social', href: '#social' },
];

export function Navbar({ visible }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3 pointer-events-none'
      } ${
        scrolled || mobileOpen
          ? 'bg-[#050507]/88 backdrop-blur-md border-b border-white/[0.08]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-6">
        <a
          href="#home"
          className="inline-flex items-center gap-2.5 sm:gap-3 font-display text-sm sm:text-base font-black tracking-[0.06em] uppercase text-white whitespace-nowrap shrink-0 hover:text-zinc-200 transition-colors group"
        >
          <span className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full shrink-0 flex items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute -inset-[2px] rounded-full border border-dashed border-sky-200/45 group-hover:border-sky-200/80 cyber-spin-slow"
            />
            <img
              src={PROFILE.avatarSrc}
              alt=""
              className="w-full h-full rounded-full object-cover object-[52%_48%] scale-105 grayscale contrast-125 brightness-95 border border-sky-200/45 bg-[#060b14]"
            />
          </span>
          <span>{PROFILE.fullName}</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 lg:gap-8"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 text-xs font-medium tracking-[0.08em] uppercase text-zinc-400 hover:text-white transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:bg-white after:transition-all after:duration-200 hover:after:w-full"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center shrink-0">
          <a
            href="#social"
            className="px-4 py-2 text-xs font-semibold tracking-[0.06em] uppercase text-[#050507] bg-[#F4F4F6] hover:bg-white rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Contact
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-zinc-200 hover:text-white hover:bg-white/10 transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden px-5 pb-5 pt-2 border-t border-white/[0.08] bg-[#050507]/95"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-sm font-medium tracking-[0.06em] uppercase text-zinc-300 hover:text-white border-b border-white/[0.05] transition-colors"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#social"
              onClick={() => setMobileOpen(false)}
              className="mt-4 py-3 px-4 text-center text-xs font-semibold tracking-[0.08em] uppercase text-[#050507] bg-[#F4F4F6] hover:bg-white rounded-md transition-colors"
            >
              Contact
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
