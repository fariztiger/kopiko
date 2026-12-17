import { useMemo } from "react";
import { QRCodeSVG } from "qrcode.react";

/* --------------------------------- Cup ------------------------------------ */

export function CoffeeCup({
  size = 56,
  steam = true,
  className = "",
  cup = "#ffffff",
  coffee = "#5b3420",
}: {
  size?: number;
  steam?: boolean;
  className?: string;
  cup?: string;
  coffee?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden>
      {steam && (
        <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity="0.8">
          <path className="bmc-steam" style={{ animationDelay: "0s" }} d="M22 20c-3-3 3-5 0-9" />
          <path className="bmc-steam" style={{ animationDelay: ".6s" }} d="M32 20c-3-3 3-5 0-9" />
          <path className="bmc-steam" style={{ animationDelay: "1.2s" }} d="M42 20c-3-3 3-5 0-9" />
        </g>
      )}
      <path d="M48 28h4a6 6 0 0 1 0 12h-5" stroke={cup} strokeWidth="4" strokeLinecap="round" />
      <path d="M12 26h38v12a16 16 0 0 1-16 16h-6A16 16 0 0 1 12 38V26Z" fill={cup} />
      <path d="M12 26h38v3H12z" fill={coffee} opacity="0.9" />
      <ellipse cx="31" cy="27.5" rx="19" ry="3" fill={coffee} />
      <path d="M26 24.8c2 1.4 6 1.4 8 0" stroke="#c98b5a" strokeWidth="1.4" strokeLinecap="round" />
      <rect x="16" y="57" width="30" height="3" rx="1.5" fill="currentColor" opacity="0.2" />
    </svg>
  );
}

/* ------------------------------- Confetti --------------------------------- */

export function Confetti({ colors }: { colors: string[] }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => ({
        left: Math.random() * 100,
        dx: (Math.random() - 0.5) * 160,
        rot: (Math.random() - 0.5) * 900,
        delay: Math.random() * 0.5,
        dur: 1.8 + Math.random() * 1.6,
        w: 5 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        color: colors[i % colors.length],
        round: Math.random() > 0.7,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          className="absolute top-0"
          style={
            {
              left: `${p.left}%`,
              width: p.w,
              height: p.round ? p.w : p.h,
              background: p.color,
              borderRadius: p.round ? 999 : 2,
              "--dx": `${p.dx}px`,
              "--rot": `${p.rot}deg`,
              animation: `bmc-confetti ${p.dur}s ${p.delay}s cubic-bezier(.2,.6,.3,1) both`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/* -------------------------------- Icons ----------------------------------- */

type IconProps = { className?: string };
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

export const IconCopy = ({ className = "h-4 w-4" }: IconProps) => (
  <svg {...base} className={className}>
    <rect x="9" y="9" width="12" height="12" rx="2.5" />
    <path d="M5 15V6a2 2 0 0 1 2-2h8" />
  </svg>
);
export const IconCheck = ({ className = "h-4 w-4" }: IconProps) => (
  <svg {...base} strokeWidth={2.6} className={className}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
export const IconArrow = ({ className = "h-4 w-4" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const IconBack = ({ className = "h-4 w-4" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const IconClose = ({ className = "h-4 w-4" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const IconExternal = ({ className = "h-4 w-4" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);
export const IconRefresh = ({ className = "h-4 w-4" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />
  </svg>
);
export const IconShield = ({ className = "h-4 w-4" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);
export const IconAlert = ({ className = "h-4 w-4" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M12 3 2 20h20L12 3Z" />
    <path d="M12 10v4M12 17.5v.01" />
  </svg>
);
export const IconCode = ({ className = "h-4 w-4" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
  </svg>
);
export const IconWallet = ({ className = "h-4 w-4" }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M3 7a2 2 0 0 1 2-2h12v4" />
    <path d="M3 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2Z" />
    <circle cx="16.5" cy="14.5" r="1" fill="currentColor" />
  </svg>
);
export const IconPhone = ({ className = "h-4 w-4" }: IconProps) => (
  <svg {...base} className={className}>
    <rect x="6" y="2.5" width="12" height="19" rx="3" />
    <path d="M11 18.5h2" />
  </svg>
);

/* ------------------------------ Coin badge -------------------------------- */

export function CoinBadge({ color, glyph, size = 28 }: { color: string; glyph: string; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.5,
        background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 70%, #000))`,
        boxShadow: `0 4px 12px -3px ${color}`,
      }}
    >
      {glyph}
    </span>
  );
}

function coinDataUri(color: string, glyph: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><circle cx='32' cy='32' r='30' fill='${color}' stroke='white' stroke-width='4'/><text x='32' y='43' font-family='Arial' font-weight='700' font-size='32' text-anchor='middle' fill='white'>${glyph}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/* ---------------------------- Scannable QR frame -------------------------- */

export function QRFrame({
  value,
  size = 188,
  color,
  glyph,
  accent,
  scan = true,
}: {
  value: string;
  size?: number;
  color?: string;
  glyph?: string;
  accent: string;
  scan?: boolean;
}) {
  const corner = "absolute h-6 w-6 border-[3px]";
  return (
    <div className="relative inline-block rounded-3xl bg-white p-4 shadow-xl shadow-black/5 ring-1 ring-black/5">
      <span className={`${corner} left-1.5 top-1.5 rounded-tl-2xl border-b-0 border-r-0`} style={{ borderColor: accent }} />
      <span className={`${corner} right-1.5 top-1.5 rounded-tr-2xl border-b-0 border-l-0`} style={{ borderColor: accent }} />
      <span className={`${corner} bottom-1.5 left-1.5 rounded-bl-2xl border-r-0 border-t-0`} style={{ borderColor: accent }} />
      <span className={`${corner} bottom-1.5 right-1.5 rounded-br-2xl border-l-0 border-t-0`} style={{ borderColor: accent }} />
      <div className="relative">
        <QRCodeSVG
          value={value}
          size={size}
          level="H"
          bgColor="#ffffff"
          fgColor="#1c1410"
          marginSize={0}
          imageSettings={
            color && glyph
              ? { src: coinDataUri(color, glyph), height: size * 0.2, width: size * 0.2, excavate: true }
              : undefined
          }
        />
        {scan && (
          <span
            className="bmc-scan pointer-events-none absolute -inset-x-2 h-0.5 rounded-full"
            style={{ background: accent, boxShadow: `0 0 14px 2px ${accent}` }}
          />
        )}
      </div>
    </div>
  );
}
