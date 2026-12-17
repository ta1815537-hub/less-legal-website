import React, { useEffect, useState } from 'react';
import { adminStorage, FestivalThemeId, SiteAppConfig } from '../utils/adminStorage';

interface ParticleSpec {
  id: number;
  leftPct: number;
  durationSec: number;
  delaySec: number;
  sizePx: number;
  variant: number;
}

// Deterministic evenly-spaced particle seeds across viewport width (16 lightweight GPU nodes)
const PARTICLES: ParticleSpec[] = [
  { id: 0, leftPct: 4, durationSec: 11.5, delaySec: -2.1, sizePx: 30, variant: 0 },
  { id: 1, leftPct: 10, durationSec: 13.2, delaySec: -7.4, sizePx: 26, variant: 1 },
  { id: 2, leftPct: 17, durationSec: 10.8, delaySec: -4.2, sizePx: 34, variant: 2 },
  { id: 3, leftPct: 24, durationSec: 14.0, delaySec: -9.6, sizePx: 24, variant: 3 },
  { id: 4, leftPct: 31, durationSec: 12.1, delaySec: -1.3, sizePx: 32, variant: 0 },
  { id: 5, leftPct: 38, durationSec: 11.0, delaySec: -5.8, sizePx: 28, variant: 1 },
  { id: 6, leftPct: 46, durationSec: 13.6, delaySec: -10.5, sizePx: 26, variant: 2 },
  { id: 7, leftPct: 53, durationSec: 10.5, delaySec: -3.4, sizePx: 34, variant: 3 },
  { id: 8, leftPct: 60, durationSec: 12.8, delaySec: -6.9, sizePx: 28, variant: 0 },
  { id: 9, leftPct: 67, durationSec: 11.6, delaySec: -0.8, sizePx: 30, variant: 1 },
  { id: 10, leftPct: 74, durationSec: 14.2, delaySec: -8.3, sizePx: 26, variant: 2 },
  { id: 11, leftPct: 81, durationSec: 10.9, delaySec: -4.9, sizePx: 32, variant: 3 },
  { id: 12, leftPct: 88, durationSec: 12.5, delaySec: -11.2, sizePx: 28, variant: 0 },
  { id: 13, leftPct: 94, durationSec: 13.0, delaySec: -2.7, sizePx: 24, variant: 1 },
  { id: 14, leftPct: 14, durationSec: 15.0, delaySec: -12.0, sizePx: 22, variant: 2 },
  { id: 15, leftPct: 78, durationSec: 14.8, delaySec: -6.1, sizePx: 24, variant: 3 },
];

// --- Crisp Inline XML/SVG Festive Artwork ---

const DiyaSvg: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <circle cx="24" cy="14" r="11" fill="#FDE68A" fillOpacity="0.45" />
    <g className="lc-fest-flame">
      <path
        d="M24 5C24 5 29.5 12.2 29.5 16.5C29.5 19.6 27 22 24 22C21 22 18.5 19.6 18.5 16.5C18.5 12.2 24 5 24 5Z"
        fill="#F97316"
      />
      <path
        d="M24 9.5C24 9.5 27.2 14.2 27.2 16.8C27.2 18.7 25.8 20.2 24 20.2C22.2 20.2 20.8 18.7 20.8 16.8C20.8 14.2 24 9.5 24 9.5Z"
        fill="#FACC15"
      />
    </g>
    <path
      d="M8 25C8 25 14 23 24 23C34 23 40 25 40 25C39 32.5 32.5 37 24 37C15.5 37 9 32.5 8 25Z"
      fill="#B45309"
      stroke="#78350F"
      strokeWidth="1.5"
    />
    <path
      d="M11 26.2C14.8 27.4 19.2 28 24 28C28.8 28 33.2 27.4 37 26.2"
      stroke="#FCD34D"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <ellipse cx="24" cy="24.5" rx="11.5" ry="2.2" fill="#F59E0B" />
  </svg>
);

const SkyLanternSvg: React.FC<{ size: number; color?: string }> = ({ size, color = '#F97316' }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path
      d="M15 8L24 5L33 8L37 26L30 37H18L11 26L15 8Z"
      fill={color}
      stroke="#7C2D12"
      strokeWidth="1.4"
    />
    <path d="M19 8L24 6L29 8L31 37H17L19 8Z" fill="#FDE68A" fillOpacity="0.45" />
    <ellipse cx="24" cy="36" rx="4.5" ry="2.2" fill="#FEF08A" />
    <line x1="24" y1="38" x2="24" y2="43" stroke="#9A3412" strokeWidth="1.5" />
  </svg>
);

const SparkleStarSvg: React.FC<{ size: number; color?: string }> = ({ size, color = '#F59E0B' }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
    <path
      d="M18 2L21.5 14.5L34 18L21.5 21.5L18 34L14.5 21.5L2 18L14.5 14.5L18 2Z"
      fill={color}
      fillOpacity="0.9"
    />
    <circle cx="18" cy="18" r="3" fill="#FFFBEB" />
  </svg>
);

const ChristmasTreeSvg: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <polygon points="24,3 25.8,7.2 30.2,7.5 26.8,10.3 27.9,14.6 24,12.2 20.1,14.6 21.2,10.3 17.8,7.5 22.2,7.2" fill="#FACC15" />
    <polygon points="24,11 14,22 34,22" fill="#16A34A" stroke="#14532D" strokeWidth="1.2" strokeLinejoin="round" />
    <polygon points="24,18 11,30 37,30" fill="#15803D" stroke="#14532D" strokeWidth="1.2" strokeLinejoin="round" />
    <polygon points="24,25 8,38 40,38" fill="#166534" stroke="#14532D" strokeWidth="1.2" strokeLinejoin="round" />
    <rect x="21" y="38" width="6" height="6" rx="1" fill="#78350F" />
    <circle cx="21" cy="20" r="1.8" fill="#EF4444" />
    <circle cx="28" cy="26" r="1.8" fill="#FACC15" />
    <circle cx="17" cy="33" r="1.8" fill="#38BDF8" />
    <circle cx="29" cy="34" r="1.8" fill="#EF4444" />
  </svg>
);

const GiftBoxSvg: React.FC<{ size: number; boxColor?: string; ribbonColor?: string }> = ({
  size,
  boxColor = '#DC2626',
  ribbonColor = '#FACC15',
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <rect x="9" y="19" width="30" height="22" rx="3" fill={boxColor} stroke="#7F1D1D" strokeWidth="1.3" />
    <rect x="7" y="14" width="34" height="7" rx="2" fill={boxColor} stroke="#7F1D1D" strokeWidth="1.3" />
    <rect x="21.5" y="14" width="5" height="27" fill={ribbonColor} />
    <path d="M24 14C20 10 14 9 15 13C15.8 15.5 24 14 24 14Z" fill={ribbonColor} />
    <path d="M24 14C28 10 34 9 33 13C32.2 15.5 24 14 24 14Z" fill={ribbonColor} />
  </svg>
);

const SnowflakeSvg: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
    <g stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round">
      <line x1="18" y1="3" x2="18" y2="33" />
      <line x1="5" y1="10.5" x2="31" y2="25.5" />
      <line x1="31" y1="10.5" x2="5" y2="25.5" />
    </g>
    <circle cx="18" cy="18" r="3" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
  </svg>
);

const JingleBellSvg: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <path d="M20 7C14 7 11 12 11 19V26L8 29H32L29 26V19C29 12 26 7 20 7Z" fill="#FACC15" stroke="#B45309" strokeWidth="1.4" />
    <circle cx="20" cy="31.5" r="2.8" fill="#D97706" />
    <path d="M16 7C16 5 24 5 24 7" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const GulalSplashSvg: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
    <path
      d="M22 6C26 6 28 11 32 10C36 9 39 14 36 18C34 21 39 25 35 29C31 33 27 30 24 34C21 38 15 36 14 31C13 27 7 27 8 22C9 17 13 17 13 12C13 8 18 6 22 6Z"
      fill={color}
      fillOpacity="0.86"
    />
    <circle cx="8" cy="10" r="2.3" fill={color} fillOpacity="0.7" />
    <circle cx="37" cy="34" r="2.6" fill={color} fillOpacity="0.7" />
    <circle cx="22" cy="21" r="4.5" fill="#FFFFFF" fillOpacity="0.25" />
  </svg>
);

const KiteSvg: React.FC<{ size: number; color1: string; color2: string }> = ({ size, color1, color2 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <polygon points="24,4 40,20 24,36 8,20" fill={color1} stroke="#0F172A" strokeWidth="1.2" />
    <polygon points="24,4 40,20 24,20" fill={color2} />
    <polygon points="24,20 8,20 24,36" fill={color2} fillOpacity="0.85" />
    <polygon points="24,36 20,42 28,42" fill={color1} />
    <path d="M24 42C21 45 27 46 23 48" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const FlowerPetalSvg: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
    <circle cx="18" cy="10" r="5" fill={color} />
    <circle cx="26" cy="18" r="5" fill={color} />
    <circle cx="18" cy="26" r="5" fill={color} />
    <circle cx="10" cy="18" r="5" fill={color} />
    <circle cx="18" cy="18" r="4.2" fill="#FACC15" />
  </svg>
);

const CrescentLanternSvg: React.FC<{ size: number; isMoon?: boolean }> = ({ size, isMoon }) =>
  isMoon ? (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M25.5 7.5A12.5 12.5 0 1 0 32.5 29.5A10.2 10.2 0 0 1 25.5 7.5Z"
        fill="#F59E0B"
        stroke="#B45309"
        strokeWidth="1.3"
      />
      <polygon points="29,12 30.3,15 33.5,15.3 31,17.3 31.8,20.5 29,18.8 26.2,20.5 27,17.3 24.5,15.3 27.7,15" fill="#FACC15" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <line x1="20" y1="2" x2="20" y2="8" stroke="#92400E" strokeWidth="1.5" />
      <polygon points="15,9 25,9 29,18 25,31 15,31 11,18" fill="#059669" stroke="#D97706" strokeWidth="1.5" />
      <polygon points="17,12 23,12 25,18 23,28 17,28 15,18" fill="#FEF08A" fillOpacity="0.8" />
    </svg>
  );

function renderFestivalParticle(theme: FestivalThemeId, variant: number, size: number) {
  switch (theme) {
    case 'diwali':
      if (variant === 0 || variant === 2) return <DiyaSvg size={size + 6} />;
      if (variant === 1) return <SkyLanternSvg size={size + 4} color="#F97316" />;
      return <SparkleStarSvg size={size - 2} color="#F59E0B" />;

    case 'christmas':
      if (variant === 0) return <ChristmasTreeSvg size={size + 6} />;
      if (variant === 1) return <GiftBoxSvg size={size + 2} boxColor="#DC2626" ribbonColor="#FACC15" />;
      if (variant === 2) return <SnowflakeSvg size={size - 2} />;
      return variant === 3 ? <GiftBoxSvg size={size} boxColor="#16A34A" ribbonColor="#FFFFFF" /> : <JingleBellSvg size={size} />;

    case 'holi': {
      const holiColors = ['#EC4899', '#8B5CF6', '#F59E0B', '#10B981', '#06B6D4'];
      return <GulalSplashSvg size={size + 2} color={holiColors[variant % holiColors.length]} />;
    }

    case 'navratri':
      if (variant === 0 || variant === 2) return <DiyaSvg size={size + 4} />;
      return <FlowerPetalSvg size={size} color={variant === 1 ? '#E11D48' : '#F97316'} />;

    case 'makar_sankranti':
      if (variant === 3) return <SparkleStarSvg size={size} color="#F59E0B" />;
      return (
        <KiteSvg
          size={size + 6}
          color1={['#0284C7', '#EC4899', '#16A34A'][variant % 3]}
          color2={['#FACC15', '#F97316', '#FFFFFF'][variant % 3]}
        />
      );

    case 'national_day': {
      const triColors = ['#FF9933', '#138808', '#1D4ED8', '#FF9933'];
      return variant === 2 ? (
        <SparkleStarSvg size={size} color="#1D4ED8" />
      ) : (
        <FlowerPetalSvg size={size} color={triColors[variant % triColors.length]} />
      );
    }

    case 'eid':
      return <CrescentLanternSvg size={size + 4} isMoon={variant % 2 === 0} />;

    default:
      return null;
  }
}

export const FestivalCelebrationLayer: React.FC = () => {
  const [config, setConfig] = useState<SiteAppConfig>(() => adminStorage.getSiteAppConfig());

  useEffect(() => {
    adminStorage.fetchSiteAppConfigFromCloud(false).catch(() => {});
    const unsub = adminStorage.subscribeToSiteAppConfig((updated) => {
      setConfig(updated);
    });
    return () => unsub();
  }, []);

  const theme: FestivalThemeId = config.festivalTheme || 'none';
  const effectsEnabled = config.festivalEffectsEnabled !== false;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (theme && theme !== 'none') {
      document.documentElement.setAttribute('data-festival', theme);
    } else {
      document.documentElement.removeAttribute('data-festival');
    }
    return () => {
      document.documentElement.removeAttribute('data-festival');
    };
  }, [theme]);

  if (theme === 'none') return null;

  const isRisingTheme = theme === 'diwali' || theme === 'navratri' || theme === 'makar_sankranti' || theme === 'eid';

  const auraBackground: Record<Exclude<FestivalThemeId, 'none'>, string> = {
    diwali:
      'radial-gradient(circle at 12% 10%, rgba(245, 158, 11, 0.16), transparent 42%), radial-gradient(circle at 88% 12%, rgba(234, 88, 12, 0.14), transparent 40%)',
    christmas:
      'radial-gradient(circle at 12% 10%, rgba(220, 38, 38, 0.12), transparent 40%), radial-gradient(circle at 88% 12%, rgba(14, 165, 233, 0.16), transparent 44%)',
    holi:
      'radial-gradient(circle at 12% 10%, rgba(236, 72, 153, 0.15), transparent 40%), radial-gradient(circle at 88% 12%, rgba(139, 92, 246, 0.15), transparent 42%), radial-gradient(circle at 50% 90%, rgba(245, 158, 11, 0.10), transparent 45%)',
    navratri:
      'radial-gradient(circle at 15% 10%, rgba(225, 29, 72, 0.13), transparent 42%), radial-gradient(circle at 85% 12%, rgba(245, 158, 11, 0.15), transparent 42%)',
    makar_sankranti:
      'radial-gradient(circle at 15% 10%, rgba(2, 132, 199, 0.14), transparent 42%), radial-gradient(circle at 85% 10%, rgba(245, 158, 11, 0.14), transparent 42%)',
    national_day:
      'linear-gradient(180deg, rgba(255, 153, 51, 0.10) 0%, rgba(255, 255, 255, 0) 22%, rgba(19, 136, 8, 0.08) 100%)',
    eid:
      'radial-gradient(circle at 15% 10%, rgba(5, 150, 105, 0.14), transparent 42%), radial-gradient(circle at 85% 12%, rgba(217, 119, 6, 0.14), transparent 42%)',
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45] overflow-hidden select-none"
    >
      {/* Subtle Ambient Festival Color Wash Across Entire Website */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ background: auraBackground[theme] }}
      />

      {/* Full-Screen Animated Flying / Floating Festive Elements */}
      {effectsEnabled &&
        PARTICLES.map((p) => (
          <div
            key={`${theme}-${p.id}`}
            style={{
              left: `${p.leftPct}%`,
              ['--dur' as string]: `${p.durationSec}s`,
              animationDelay: `${p.delaySec}s`,
            }}
            className={`absolute top-0 ${isRisingTheme ? 'lc-fest-float-up' : 'lc-fest-drift-down'}`}
          >
            {renderFestivalParticle(theme, p.variant, p.sizePx)}
          </div>
        ))}
    </div>
  );
};
