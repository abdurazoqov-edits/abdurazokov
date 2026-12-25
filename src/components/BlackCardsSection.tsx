import { useState, type MouseEvent } from 'react';
import { Check, Copy, Lock } from 'lucide-react';
import { BLACK_CARDS, type BlackCardItem } from '../data/portfolioData';
import visaPlate from '../assets/images/centurion_black_visa_plate_1798217462056.jpg';
import humoPlate from '../assets/images/centurion_black_humo_plate_1798217467632.jpg';

interface CardPlateLayout {
  plateSrc: string;
  nfcCenterY: number;
  nfcTextY: number;
  nfcStartX: number;
  ribbonArcPath: string;
  memberSinceY: number;
  numberY: number;
  bottomRowY: number;
  editionY: number;
  plateScale: string;
}

const CARD_LAYOUTS: Record<'VISA' | 'HUMO', CardPlateLayout> = {
  VISA: {
    plateSrc: visaPlate,
    nfcCenterY: 189,
    nfcTextY: 196,
    nfcStartX: 446,
    ribbonArcPath: 'M 389 278.5 Q 415 280.5 440 274 Q 465 280.5 491 278.5',
    memberSinceY: 307,
    numberY: 336,
    bottomRowY: 363,
    editionY: 373,
    plateScale: 'scale-[1.032]',
  },
  HUMO: {
    plateSrc: humoPlate,
    nfcCenterY: 186,
    nfcTextY: 193,
    nfcStartX: 446,
    ribbonArcPath: 'M 389 274 Q 415 276 440 269.5 Q 465 276 491 274',
    memberSinceY: 302,
    numberY: 331,
    bottomRowY: 358,
    editionY: 368,
    plateScale: 'scale-[1.028]',
  },
};

function CenturionBlackCard({ card }: { card: BlackCardItem }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  const [copied, setCopied] = useState(false);

  const uid = card.id;
  const layout = CARD_LAYOUTS[card.network];

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 9,
      ry: (px - 0.5) * 11,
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
      {/* Photorealistic Forged Metal American Express Centurion Plate + Laser-Etched Exact Data */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: tilt.active
            ? 'transform 90ms ease-out'
            : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative aspect-[1264/848] w-full rounded-[4.8%/7.1%] overflow-hidden bg-[#06070A] ring-1 ring-white/[0.16] shadow-[0_26px_64px_rgba(0,0,0,0.88)] select-none"
      >
        {/* Generated photorealistic engraved titanium card plate */}
        <img
          src={layout.plateSrc}
          alt={`Black American Express ${card.network} titanium card`}
          draggable={false}
          className={`absolute inset-0 w-full h-full object-cover ${layout.plateScale} pointer-events-none select-none`}
        />

        {/* Subtle anodized vignette to ground edges without altering the plate artwork */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none shadow-[inset_0_0_24px_rgba(0,0,0,0.65)] rounded-[4.8%/7.1%]"
        />

        {/* Dynamic metallic spotlight sheen */}
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle 280px at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,0.14), transparent 72%)`,
          }}
          className="absolute inset-0 z-20 pointer-events-none transition-opacity duration-200"
        />

        {/* Precision Laser-Etched Data Overlay (1:1 aligned to each plate's engraved landmarks) */}
        <svg
          viewBox="0 0 600 400"
          className="absolute inset-0 z-10 w-full h-full pointer-events-none"
          role="img"
          aria-label={`Black American Express ${card.network} card ${card.number} holder ${card.holder}`}
        >
          <defs>
            {/* Brushed platinum metallic engraving gradient */}
            <linearGradient id={`${uid}-silver`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="32%" stopColor="#DCE2EC" />
              <stop offset="68%" stopColor="#9DA6B6" />
              <stop offset="100%" stopColor="#EAEFF8" />
            </linearGradient>

            {/* Subtle laser-etched micro-shadow */}
            <filter id={`${uid}-etch`} x="-10%" y="-20%" width="120%" height="150%">
              <feDropShadow dx="0" dy="1.1" stdDeviation="1.1" floodColor="#000000" floodOpacity="0.92" />
              <feDropShadow dx="0" dy="-0.3" stdDeviation="0.4" floodColor="#FFFFFF" floodOpacity="0.18" />
            </filter>

            {/* Soft dark feathered band behind the 16-digit number & bottom row for razor-sharp legibility */}
            <linearGradient id={`${uid}-lower-scrim`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#050608" stopOpacity="0" />
              <stop offset="28%" stopColor="#050608" stopOpacity="0.72" />
              <stop offset="72%" stopColor="#050608" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#050608" stopOpacity="0" />
            </linearGradient>

            {/* Subtle dark patch behind corner network mark so tiny plate micro-symbols never clash */}
            <radialGradient id={`${uid}-corner-scrim`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#050608" stopOpacity="0.92" />
              <stop offset="62%" stopColor="#050608" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#050608" stopOpacity="0" />
            </radialGradient>

            {/* Soft blend over the right-middle blank dark slot */}
            <radialGradient id={`${uid}-nfc-scrim`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#06070A" stopOpacity="0.88" />
              <stop offset="68%" stopColor="#06070A" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#06070A" stopOpacity="0" />
            </radialGradient>

            {/* Curved baseline centered inside the engraved ribbon */}
            <path id={`${uid}-member-arc`} d={layout.ribbonArcPath} fill="none" />
          </defs>

          {/* Soft feathered scrim behind the right-middle NFC slot */}
          <ellipse cx="496" cy={layout.nfcCenterY} rx="62" ry="26" fill={`url(#${uid}-nfc-scrim)`} />

          {/* Contactless NFC arcs + 4-digit code (matches authentic Amex right slot) */}
          <g
            fill="none"
            stroke={`url(#${uid}-silver)`}
            strokeWidth="2.1"
            strokeLinecap="round"
            filter={`url(#${uid}-etch)`}
          >
            <path d={`M ${layout.nfcStartX} ${layout.nfcCenterY + 4.5} a 5.5 5.5 0 0 0 0 -9`} />
            <path d={`M ${layout.nfcStartX + 5.2} ${layout.nfcCenterY + 7.5} a 9.5 9.5 0 0 0 0 -15`} />
            <path d={`M ${layout.nfcStartX + 10.4} ${layout.nfcCenterY + 10.5} a 13.5 13.5 0 0 0 0 -21`} />
            <path d={`M ${layout.nfcStartX + 15.6} ${layout.nfcCenterY + 13.5} a 17.5 17.5 0 0 0 0 -27`} />
          </g>
          <text
            x={layout.nfcStartX + 28}
            y={layout.nfcTextY}
            fill={`url(#${uid}-silver)`}
            filter={`url(#${uid}-etch)`}
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
            fontSize="21"
            letterSpacing="0.8"
          >
            {card.lastFour}
          </text>

          {/* Engraved MEMBER SINCE inside the authentic plate ribbon + year right below */}
          <text
            fill={`url(#${uid}-silver)`}
            filter={`url(#${uid}-etch)`}
            fontFamily="Archivo, system-ui, sans-serif"
            fontWeight="800"
            fontSize="8.6"
            letterSpacing="1.35"
          >
            <textPath href={`#${uid}-member-arc`} startOffset="50%" textAnchor="middle">
              MEMBER SINCE
            </textPath>
          </text>
          <text
            x="440"
            y={layout.memberSinceY}
            textAnchor="middle"
            fill={`url(#${uid}-silver)`}
            filter={`url(#${uid}-etch)`}
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="700"
            fontSize="21"
            letterSpacing="0.8"
          >
            {card.memberSince}
          </text>

          {/* Feathered dark engraving band across the lower guilloche (keeps filigree borders crisp) */}
          <rect
            x="44"
            y={layout.numberY - 29}
            width="512"
            height="68"
            rx="16"
            fill={`url(#${uid}-lower-scrim)`}
          />
          <ellipse
            cx="516"
            cy={layout.bottomRowY - 5}
            rx="54"
            ry="24"
            fill={`url(#${uid}-corner-scrim)`}
          />

          {/* Exact 16-digit laser-etched card number */}
          <text
            data-testid={`card-number-${card.network.toLowerCase()}`}
            x="300"
            y={layout.numberY}
            textAnchor="middle"
            fill={`url(#${uid}-silver)`}
            filter={`url(#${uid}-etch)`}
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
            fontSize="24.5"
            letterSpacing="3.2"
          >
            {card.number}
          </text>

          {/* Bottom-left exact cardholder А.А */}
          <text
            x="58"
            y={layout.bottomRowY}
            fill={`url(#${uid}-silver)`}
            filter={`url(#${uid}-etch)`}
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="800"
            fontSize="22"
            letterSpacing="2.4"
          >
            {card.holder}
          </text>

          {/* Bottom-right exact network mark (VISA / HUMO) */}
          <text
            x="540"
            y={layout.bottomRowY}
            textAnchor="end"
            fill={`url(#${uid}-silver)`}
            filter={`url(#${uid}-etch)`}
            fontFamily="Archivo, system-ui, sans-serif"
            fontWeight="900"
            fontStyle={card.network === 'VISA' ? 'italic' : 'normal'}
            fontSize={card.network === 'VISA' ? '26' : '22.5'}
            letterSpacing={card.network === 'VISA' ? '-0.6' : '2.2'}
          >
            {card.network}
          </text>
          <text
            x="540"
            y={layout.editionY}
            textAnchor="end"
            fill="rgba(226,232,240,0.68)"
            fontFamily="JetBrains Mono, monospace"
            fontSize="6.6"
            letterSpacing="0.9"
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
            Limited forged-metal Centurion VISA and HUMO cards. Click Copy for instant transfer digits.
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
