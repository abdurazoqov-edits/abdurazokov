import { PROFILE, SOCIAL_LINKS } from '../data/portfolioData';

function SocialBrandGlyph({ id }: { id: string }) {
  switch (id) {
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor" aria-hidden="true">
          <path d="M21.8 8.001a2.75 2.75 0 0 0-1.94-1.946C18.14 5.6 12 5.6 12 5.6s-6.14 0-7.86.455A2.75 2.75 0 0 0 2.2 8.001C1.75 9.73 1.75 12 1.75 12s0 2.27.45 3.999a2.75 2.75 0 0 0 1.94 1.946C5.86 18.4 12 18.4 12 18.4s6.14 0 7.86-.455a2.75 2.75 0 0 0 1.94-1.946C22.25 14.27 22.25 12 22.25 12s0-2.27-.45-3.999ZM10 14.85v-5.7L15.1 12 10 14.85Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'telegram-user':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor" aria-hidden="true">
          <path d="M20.665 3.717 2.935 10.554c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701-.314 4.692c.46 0 .663-.211.921-.46l2.211-2.15 4.599 3.397c.848.467 1.457.227 1.668-.785l3.019-14.228c.309-1.239-.473-1.8-1.282-1.434Z" />
        </svg>
      );
    case 'telegram-channel':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" />
          <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" />
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
          <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" />
          <path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1" />
        </svg>
      );
    case 'email':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor" aria-hidden="true">
          <path d="M3 5.75A1.75 1.75 0 0 1 4.75 4h14.5A1.75 1.75 0 0 1 21 5.75v1.02l-9 5.4-9-5.4V5.75Zm0 3.36V18.25c0 .966.784 1.75 1.75 1.75h14.5A1.75 1.75 0 0 0 21 18.25V9.11l-8.485 5.091a1 1 0 0 1-1.03 0L3 9.11Z" />
        </svg>
      );
    case 'linkedin':
    default:
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM20.44 13.02c0-3.03-1.62-4.77-4.08-4.77-1.88 0-2.72 1.03-3.19 1.76V8.5H9.8c.04.96 0 11 0 11h3.37v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.34 1.87-1.34 1.32 0 1.85 1 1.85 2.47v5.9h3.43v-6.48Z" />
        </svg>
      );
  }
}

export function SocialHubSection() {
  const orderedIds = [
    'youtube',
    'instagram',
    'telegram-user',
    'telegram-channel',
    'email',
    'linkedin',
  ];

  const orderedLinks = orderedIds
    .map((id) => SOCIAL_LINKS.find((item) => item.id === id))
    .filter((item): item is (typeof SOCIAL_LINKS)[number] => Boolean(item));

  return (
    <footer
      id="social"
      className="scroll-mt-16 bg-[#050507] border-t border-white/[0.08] py-12 lg:py-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] uppercase text-emerald-400">
              net@abbos :: connect
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Social &amp; Contact
            </h2>
          </div>

          {/* Sleek horizontal row of square bordered direct-link icon tiles */}
          <div
            role="list"
            aria-label="Social media and direct contact links"
            className="flex flex-wrap items-center gap-x-4 gap-y-4 sm:gap-4"
          >
            {orderedLinks.map((item) => {
              const isMail = item.url.startsWith('mailto:');
              return (
                <a
                  key={item.id}
                  href={item.url}
                  target={isMail ? undefined : '_blank'}
                  rel={isMail ? undefined : 'noreferrer'}
                  aria-label={`${item.platform} — ${item.handle}`}
                  title={`${item.platform}: ${item.handle}`}
                  className="group flex flex-col items-center gap-1.5 focus:outline-none"
                >
                  <span className="w-12 h-12 sm:w-14 sm:h-14 border border-white/55 group-hover:border-white bg-white/[0.04] group-hover:bg-white/[0.16] text-white flex items-center justify-center transition-all duration-150 group-hover:-translate-y-0.5">
                    <SocialBrandGlyph id={item.id} />
                  </span>
                  <span className="font-mono text-[9px] tracking-[0.02em] text-zinc-500 group-hover:text-zinc-200 transition-colors whitespace-nowrap">
                    {item.id === 'linkedin'
                      ? 'LinkedIn'
                      : item.id === 'email'
                        ? 'Email'
                        : item.id === 'youtube'
                          ? 'YouTube'
                          : item.handle}
                  </span>
                </a>
              );
            })}
          </div>
        </div>

        {/* Minimal 1-line footer */}
        <div className="mt-10 pt-5 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} {PROFILE.fullName}.</p>
          <div className="flex items-center gap-5">
            <a href="#home" className="hover:text-zinc-300 transition-colors">
              Home
            </a>
            <a href="#skills" className="hover:text-zinc-300 transition-colors">
              Skills
            </a>
            <a href="#cards" className="hover:text-zinc-300 transition-colors">
              Cards
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
