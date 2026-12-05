import { useState, type MouseEvent } from 'react';
import { Check, Copy, Lock } from 'lucide-react';
import { BLACK_CARDS, type BlackCardItem } from '../data/portfolioData';

function CenturionBlackCard({ card }: { card: BlackCardItem }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  const [copied, setCopied] = useState(false);

  const uid = card.id;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      mx: Math.round(px * 100),
      my: Math.round(py * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  };

  const handleCopyNumber = async () => {
    const digitsOnly = card.number.replace(/\s+/g, '');
    try {
      await navigator.clipboard.writeText(digitsOnly);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Matte Forged Black American Express Centurion Card — 1:1 layout match */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: tilt.active
            ? 'transform 90ms ease-out'
            : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative aspect-[1.583/1] w-full rounded-[18px] overflow-hidden border border-white/[0.16] bg-[#0B0C10] shadow-[0_24px_60px_rgba(0,0,0,0.85)] select-none"
      >
        {/* Dynamic metallic spotlight sheen */}
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle 260px at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,0.13), transparent 72%)`,
          }}
          className="absolute inset-0 z-10 pointer-events-none transition-opacity duration-200"
        />

        <svg
          viewBox="0 0 440 278"
          className="w-full h-full block"
          role="img"
          aria-label={`Black American Express ${card.network} card ${card.number} holder ${card.holder}`}
        >
          <defs>
            {/* Obsidian anodized titanium base gradient */}
            <linearGradient id={`${uid}-base`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1B1E26" />
              <stop offset="32%" stopColor="#0C0D11" />
              <stop offset="68%" stopColor="#171A21" />
              <stop offset="100%" stopColor="#08090C" />
            </linearGradient>

            {/* Brushed chrome text & emblem gradient */}
            <linearGradient id={`${uid}-silver`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#D6DCE6" />
              <stop offset="68%" stopColor="#8E96A5" />
              <stop offset="100%" stopColor="#E4E9F2" />
            </linearGradient>

            {/* EMV platinum metallic chip finish */}
            <linearGradient id={`${uid}-chip`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E6EAF2" />
              <stop offset="45%" stopColor="#939BA8" />
              <stop offset="75%" stopColor="#CFD5E0" />
              <stop offset="100%" stopColor="#777E8B" />
            </linearGradient>

            {/* Subtle engraved guilloche micro-wave background */}
            <pattern
              id={`${uid}-guilloche`}
              width="36"
              height="36"
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx="18"
                cy="18"
                r="17"
                fill="none"
                stroke="rgba(255,255,255,0.032)"
                strokeWidth="0.6"
              />
              <circle
                cx="18"
                cy="18"
                r="11"
                fill="none"
                stroke="rgba(255,255,255,0.024)"
                strokeWidth="0.5"
              />
              <path
                d="M0 18 Q9 8 18 18 T36 18 M18 0 Q8 9 18 18 T18 36"
                fill="none"
                stroke="rgba(255,255,255,0.025)"
                strokeWidth="0.55"
              />
            </pattern>

            {/* Baroque scroll loop border segment (horizontal) */}
            <pattern
              id={`${uid}-scroll-h`}
              width="16"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 5 C3 1, 6 1, 8 5 C10 9, 13 9, 16 5 M2 8 C5 2, 11 2, 14 8"
                fill="none"
                stroke="rgba(218,224,234,0.42)"
                strokeWidth="0.85"
              />
              <circle cx="8" cy="5" r="1.1" fill="rgba(218,224,234,0.34)" />
            </pattern>

            {/* Baroque scroll loop border segment (vertical) */}
            <pattern
              id={`${uid}-scroll-v`}
              width="10"
              height="16"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M5 0 C1 3, 1 6, 5 8 C9 10, 9 13, 5 16 M8 2 C2 5, 2 11, 8 14"
                fill="none"
                stroke="rgba(218,224,234,0.42)"
                strokeWidth="0.85"
              />
              <circle cx="5" cy="8" r="1.1" fill="rgba(218,224,234,0.34)" />
            </pattern>

            {/* Centurion oval clip */}
            <clipPath id={`${uid}-oval-clip`}>
              <ellipse cx="220" cy="126" rx="42" ry="52" />
            </clipPath>

            {/* Arched path centered inside MEMBER SINCE ribbon */}
            <path
              id={`${uid}-member-arc`}
              d="M 304 171 Q 348 155 392 171"
              fill="none"
            />
          </defs>

          {/* Card background + guilloche */}
          <rect x="0" y="0" width="440" height="278" rx="16" fill={`url(#${uid}-base)`} />
          <rect
            x="16"
            y="16"
            width="408"
            height="246"
            rx="8"
            fill={`url(#${uid}-guilloche)`}
          />

          {/* Ornate Baroque Border Frame (matching reference Amex filigree) */}
          <rect
            x="9"
            y="9"
            width="422"
            height="260"
            rx="10"
            fill="none"
            stroke="rgba(218,224,234,0.42)"
            strokeWidth="1"
          />
          <rect
            x="19"
            y="19"
            width="402"
            height="240"
            rx="6"
            fill="none"
            stroke="rgba(218,224,234,0.28)"
            strokeWidth="0.75"
          />
          {/* Repeating filigree strips along top, bottom, left, right frame channel */}
          <rect x="24" y="9.5" width="392" height="9" fill={`url(#${uid}-scroll-h)`} />
          <rect x="24" y="259.5" width="392" height="9" fill={`url(#${uid}-scroll-h)`} />
          <rect x="9.5" y="24" width="9" height="230" fill={`url(#${uid}-scroll-v)`} />
          <rect x="421.5" y="24" width="9" height="230" fill={`url(#${uid}-scroll-v)`} />

          {/* Corner Baroque Scroll Rosettes */}
          {[
            'translate(10,10)',
            'translate(430,10) scale(-1,1)',
            'translate(10,268) scale(1,-1)',
            'translate(430,268) scale(-1,-1)',
          ].map((tf, idx) => (
            <g key={idx} transform={tf}>
              <path
                d="M1 1 L15 1 C15 9, 9 15, 1 15 Z"
                fill="#0D0E13"
                stroke="rgba(228,234,242,0.55)"
                strokeWidth="0.85"
              />
              <path
                d="M3 11 C4 5, 8 4, 12 3 M4 7 C7 7, 8 9, 7 12"
                fill="none"
                stroke="rgba(228,234,242,0.65)"
                strokeWidth="0.9"
              />
              <circle cx="5.5" cy="5.5" r="1.4" fill="rgba(228,234,242,0.75)" />
            </g>
          ))}

          {/* Top-center: AMERICAN EXPRESS */}
          <text
            x="220"
            y="45"
            textAnchor="middle"
            fill={`url(#${uid}-silver)`}
            fontFamily="Archivo, system-ui, sans-serif"
            fontWeight="900"
            fontSize="18.5"
            letterSpacing="1.1"
          >
            AMERICAN EXPRESS
          </text>

          {/* Left EMV 8-pad Metallic Chip (positioned cleanly to match reference) */}
          <g transform="translate(46, 94)">
            <rect
              x="0"
              y="0"
              width="47"
              height="36"
              rx="4.5"
              fill={`url(#${uid}-chip)`}
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="0.7"
            />
            <rect
              x="16"
              y="9"
              width="15"
              height="18"
              rx="3"
              fill="none"
              stroke="rgba(20,24,32,0.55)"
              strokeWidth="0.9"
            />
            <path
              d="M0 12 H16 M0 24 H16 M31 12 H47 M31 24 H47 M19 0 V9 M28 0 V9 M19 27 V36 M28 27 V36"
              stroke="rgba(20,24,32,0.55)"
              strokeWidth="0.9"
            />
          </g>

          {/* Center Oval Roman Centurion Soldier Medallion (1:1 Amex icon composition) */}
          <g>
            {/* Outer medallion ring */}
            <ellipse
              cx="220"
              cy="126"
              rx="45"
              ry="55"
              fill="#07080B"
              stroke="rgba(228,234,244,0.55)"
              strokeWidth="1.2"
            />
            <ellipse
              cx="220"
              cy="126"
              rx="42.5"
              ry="52.5"
              fill="#0D0F14"
              stroke="rgba(228,234,244,0.28)"
              strokeDasharray="1.8 1.6"
              strokeWidth="0.8"
            />

            {/* Fine crosshatched medallion backdrop + Roman Centurion Bust facing right */}
            <g clipPath={`url(#${uid}-oval-clip)`}>
              {/* Engraved fine circular backdrop lines */}
              <ellipse
                cx="220"
                cy="126"
                rx="38"
                ry="48"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="0.6"
              />

              {/* Flowing back horsehair crest plumes */}
              <path
                d="M192 80 C176 92, 174 118, 178 145 L189 141 C186 120, 189 98, 204 86 Z"
                fill="#B8C0CE"
                stroke="#090A0E"
                strokeWidth="0.9"
              />
              <path
                d="M180 100 C183 114, 184 128, 182 142 M185 93 C188 109, 189 124, 186 139"
                fill="none"
                stroke="#181B22"
                strokeWidth="0.9"
              />

              {/* Top swept helmet crest (galea) */}
              <path
                d="M193 84 C210 68, 240 72, 248 92 C238 89, 224 91, 211 98 C202 95, 196 90, 193 84 Z"
                fill="#E8EDF6"
                stroke="#090A0E"
                strokeWidth="1"
              />
              {/* Crest feather shading ribs */}
              <path
                d="M203 79 L207 93 M213 76 L216 92 M223 76 L225 91 M233 79 L232 90 M241 84 L239 90"
                stroke="#181B22"
                strokeWidth="0.9"
              />

              {/* Helmet dome + visor + cheek guard */}
              <path
                d="M193 98 C201 87, 224 86, 236 99 L238 104 L214 106 C206 112, 206 125, 207 136 L195 135 C190 123, 189 109, 193 98 Z"
                fill="#D0D7E4"
                stroke="#090A0E"
                strokeWidth="1"
              />
              {/* Cheek & ear guard engraved plate */}
              <path
                d="M202 108 C209 108, 212 117, 209 128 L201 129 C197 121, 198 112, 202 108 Z"
                fill="#8E96A6"
                stroke="#090A0E"
                strokeWidth="0.85"
              />

              {/* Roman facial profile facing right: brow, eye, nose, lips, chin, jaw */}
              <path
                d="M214 104 L237 104 L236 109 L243 121 L237 123 L239 127 L236 130 L238 134 L234 140 C227 143, 219 142, 214 139 L210 155 L194 152 L201 132 L208 110 Z"
                fill={`url(#${uid}-silver)`}
                stroke="#090A0E"
                strokeWidth="0.95"
              />
              {/* Cheekbone, eye socket & neck sculptural cross-shading */}
              <path
                d="M210 120 C216 121, 222 124, 225 130 M205 137 C210 142, 212 148, 210 153 M201 141 L208 148"
                fill="none"
                stroke="#4B5260"
                strokeWidth="0.85"
                strokeLinecap="round"
              />
              {/* Eye brow ridge & eye shading */}
              <path
                d="M225 111 L234 111 M227 114 C230 113, 232 114, 233 115"
                stroke="#151820"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              {/* Lip line & jaw shadow */}
              <path
                d="M231 128 L237 128 M212 135 C219 138, 227 138, 233 135"
                fill="none"
                stroke="#232732"
                strokeWidth="0.9"
              />

              {/* Armored shoulders / cuirass cloak */}
              <path
                d="M178 168 C184 152, 197 145, 211 148 L226 154 C240 157, 252 165, 258 180 L176 180 Z"
                fill="#8F97A6"
                stroke="#090A0E"
                strokeWidth="1"
              />
              {/* Cloak drape & armor contour lines */}
              <path
                d="M188 158 C198 164, 212 167, 228 164 M194 166 C206 172, 220 174, 239 170 M208 148 L216 160 L226 154"
                fill="none"
                stroke="#181B22"
                strokeWidth="1"
              />
            </g>
          </g>

          {/* Right side: Contactless NFC arcs + 4-digit security code (matching "))) 7997") */}
          <g fill="none" stroke="rgba(222,228,238,0.82)" strokeWidth="1.75" strokeLinecap="round">
            <path d="M 303 127 a 4.5 4.5 0 0 0 0 -7" />
            <path d="M 307 129.5 a 8 8 0 0 0 0 -12" />
            <path d="M 311 132 a 11.5 11.5 0 0 0 0 -17" />
            <path d="M 315 134.5 a 15 15 0 0 0 0 -22" />
          </g>
          <text
            x="325"
            y="129"
            fill={`url(#${uid}-silver)`}
            fontFamily="JetBrains Mono, monospace"
            fontWeight="600"
            fontSize="16"
            letterSpacing="0.5"
          >
            {card.lastFour}
          </text>

          {/* Right arched ribbon banner: MEMBER SINCE + 24 (matching "MEMBER SINCE / 09") */}
          <g>
            <path
              d="M 302 164 Q 348 147 394 164 L 390 174 Q 348 158 306 174 Z"
              fill="rgba(255,255,255,0.05)"
              stroke="rgba(218,224,234,0.52)"
              strokeWidth="0.8"
            />
            <text
              fill="rgba(228,234,244,0.88)"
              fontFamily="Archivo, system-ui, sans-serif"
              fontWeight="700"
              fontSize="6.8"
              letterSpacing="1.1"
            >
              <textPath href={`#${uid}-member-arc`} startOffset="50%" textAnchor="middle">
                MEMBER SINCE
              </textPath>
            </text>
            <text
              x="348"
              y="188"
              textAnchor="middle"
              fill={`url(#${uid}-silver)`}
              fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
              fontWeight="600"
              fontSize="16"
            >
              {card.memberSince}
            </text>
          </g>

          {/* Engraved 16-digit Card Number cleanly across lower-mid titanium band */}
          <text
            data-testid={`card-number-${card.network.toLowerCase()}`}
            x="220"
            y="214"
            textAnchor="middle"
            fill={`url(#${uid}-silver)`}
            fontFamily="JetBrains Mono, monospace"
            fontWeight="600"
            fontSize="17.5"
            letterSpacing="2.4"
          >
            {card.number}
          </text>

          {/* Bottom-left: Cardholder А.А (matching reference bottom-left name slot) */}
          <text
            x="40"
            y="246"
            fill={`url(#${uid}-silver)`}
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="700"
            fontSize="16"
            letterSpacing="2"
          >
            {card.holder}
          </text>

          {/* Bottom-right: Engraved VISA / HUMO network mark + ® micro-mark */}
          <text
            x="400"
            y="246"
            textAnchor="end"
            fill={`url(#${uid}-silver)`}
            fontFamily="Archivo, system-ui, sans-serif"
            fontWeight="900"
            fontStyle={card.network === 'VISA' ? 'italic' : 'normal'}
            fontSize={card.network === 'VISA' ? '21' : '18'}
            letterSpacing={card.network === 'VISA' ? '-0.6' : '2'}
          >
            {card.network}
          </text>
          <text
            x="400"
            y="256"
            textAnchor="end"
            fill="rgba(218,224,234,0.45)"
            fontFamily="JetBrains Mono, monospace"
            fontSize="6"
            letterSpacing="0.8"
          >
            {card.edition}
          </text>
        </svg>
      </div>

      {/* Compact English action bar below card */}
      <div className="rounded-xl border border-white/[0.08] bg-[#08090C] px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-xs text-zinc-200 tabular-nums truncate">
            {card.number} · {card.holder} · {card.network}
          </p>
          <p className="text-[11px] text-zinc-500 truncate mt-0.5">{card.note}</p>
        </div>

        <button
          type="button"
          onClick={handleCopyNumber}
          aria-label={`Copy ${card.network} card number`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-md border border-white/[0.12] bg-white/[0.05] hover:bg-white/[0.12] text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-zinc-300" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export function BlackCardsSection() {
  return (
    <section
      id="cards"
      className="relative scroll-mt-16 bg-[#050507] border-t border-white/[0.08] py-14 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/[0.08]">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] uppercase text-zinc-400 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Centurion Black Edition</span>
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              Exclusive Black Cards
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md">
            Limited matte-black Centurion VISA and HUMO cards. Click Copy for instant transfer digits.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-7 lg:gap-9">
          {BLACK_CARDS.map((card) => (
            <CenturionBlackCard key={card.id} card={card} />
          ))}
        </div>
      </div>
    </section>
  );
}
