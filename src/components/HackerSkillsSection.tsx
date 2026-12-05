import { useState } from 'react';
import {
  Terminal,
  Shield,
  Code2,
  Smartphone,
  Bot,
  Film,
  Camera,
  TrendingUp,
  ChevronRight,
} from 'lucide-react';
import { HACKER_DISCIPLINES, SHOWREEL_TAGS } from '../data/portfolioData';

const ICON_MAP: Record<string, typeof Shield> = {
  cybersecurity: Shield,
  'web-development': Code2,
  'mobile-apps': Smartphone,
  'bot-engineering': Bot,
  'ai-video': Film,
  'mobile-cinematography': Camera,
  'market-trading': TrendingUp,
};

export function HackerSkillsSection() {
  const [activeId, setActiveId] = useState<string>(HACKER_DISCIPLINES[0].id);

  const active =
    HACKER_DISCIPLINES.find((item) => item.id === activeId) ??
    HACKER_DISCIPLINES[0];

  return (
    <section
      id="skills"
      className="relative scroll-mt-16 bg-[#050507] border-t border-white/[0.08]"
    >
      {/* Compact showreel marquee strip */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden border-b border-white/[0.06] py-3 bg-[#08090C]"
      >
        <div className="flex w-max animate-marquee">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-7 pr-7">
              {SHOWREEL_TAGS.map((tag) => (
                <div
                  key={`${dup}-${tag}`}
                  className="flex items-center gap-7 font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-zinc-500 whitespace-nowrap"
                >
                  <span>{tag}</span>
                  <span className="text-emerald-400/50">/</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10 py-14 lg:py-20">
        {/* Compact English header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/[0.08]">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] uppercase text-emerald-400">
              root@abbos :: skills
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              Technical Arsenal
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md">
            Seven core disciplines spanning cybersecurity, full-stack engineering, AI motion, and trading.
          </p>
        </div>

        {/* Compact two-column hacker dossier (tight grid on mobile, no vertical bloat) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div
            role="tablist"
            aria-label="Technical disciplines"
            className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-1 gap-2"
          >
            {HACKER_DISCIPLINES.map((item) => {
              const Icon = ICON_MAP[item.id] ?? Terminal;
              const isSelected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(item.id)}
                  className={`group w-full text-left rounded-xl border px-3.5 py-2.5 sm:px-4 sm:py-3 transition-all duration-150 flex items-center justify-between gap-2.5 ${
                    isSelected
                      ? 'border-emerald-400/45 bg-[#0C1014] text-white'
                      : 'border-white/[0.08] bg-[#080A0D] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isSelected
                          ? 'text-emerald-400'
                          : 'text-zinc-500 group-hover:text-zinc-300'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-xs sm:text-sm font-bold tracking-tight truncate">
                        {item.title}
                      </p>
                      <p className="hidden sm:block font-mono text-[10px] text-zinc-500 truncate mt-0.5">
                        {item.index}. {item.code}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className={`hidden sm:block w-4 h-4 shrink-0 transition-transform ${
                      isSelected
                        ? 'text-emerald-400 translate-x-0.5'
                        : 'text-zinc-600 group-hover:text-zinc-400'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            aria-label={active.title}
            className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-[#090B0F] overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-white/[0.08] bg-[#06080B] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-[11px] sm:text-xs text-zinc-300 truncate">
                <Terminal className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span className="truncate">{active.command}</span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 shrink-0">
                {active.clearance}
              </span>
            </div>

            <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between gap-5">
              <div>
                <p className="font-mono text-[11px] text-emerald-400/90 tracking-[0.08em]">
                  {active.index}. {active.subtitle}
                </p>
                <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  {active.title}
                </h3>
                <p className="mt-3 text-sm text-zinc-300 leading-relaxed max-w-[60ch]">
                  {active.summary}
                </p>

                <ul className="mt-5 space-y-2">
                  {active.operations.map((op) => (
                    <li
                      key={op}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-300 leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="font-mono text-emerald-400 mt-0.5 shrink-0"
                      >
                        &gt;
                      </span>
                      <span>{op}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-white/[0.08]">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                  Stack
                </p>
                <p className="mt-1.5 font-mono text-xs text-zinc-200 leading-relaxed">
                  {active.arsenal.join('  ·  ')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
