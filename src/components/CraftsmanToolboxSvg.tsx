import React from 'react';
import { motion } from 'motion/react';

interface CraftsmanToolboxSvgProps {
  lidOpen: boolean;
  flashPulseKey?: number;
  size?: 'launcher' | 'stage' | 'compact';
  isHovered?: boolean;
  mouthRef?: React.RefObject<HTMLDivElement | null>;
}

/**
 * Custom multi-layered XML/SVG Craftsman Steel Cantilever Toolbox.
 * Features hinged upper lid, chrome latches, inner tool cavity with peeking tools,
 * metallic sheen sweep, and radial flash burst on open/close.
 */
export const CraftsmanToolboxSvg: React.FC<CraftsmanToolboxSvgProps> = ({
  lidOpen,
  flashPulseKey = 0,
  size = 'launcher',
  isHovered = false,
  mouthRef,
}) => {
  const isStage = size === 'stage';
  const isCompact = size === 'compact';

  return (
    <div
      className={`relative flex items-center justify-center select-none ${
        isStage
          ? 'w-[220px] h-[168px] sm:w-[270px] sm:h-[195px]'
          : isCompact
            ? 'w-[96px] h-[74px]'
            : 'w-[190px] h-[145px] sm:w-[235px] sm:h-[175px]'
      }`}
    >
      {/* Target anchor aligned to the open toolbox mouth for card launch/return */}
      <div
        ref={mouthRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-6 h-6"
      />

      {/* Multi-Layer Ambient Floor Shadow */}
      <motion.div
        aria-hidden="true"
        animate={{
          scaleX: lidOpen ? 1.12 : isHovered ? 1.07 : 0.98,
          opacity: lidOpen ? 0.36 : isHovered ? 0.42 : 0.28,
        }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute bottom-1.5 w-[82%] h-5 rounded-full bg-slate-950/45 blur-lg"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          scaleX: lidOpen ? 1.04 : isHovered ? 1.02 : 0.9,
          opacity: lidOpen ? 0.34 : isHovered ? 0.28 : 0.16,
        }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute bottom-0 w-[68%] h-4 rounded-full bg-[#1DB96E]/40 blur-md"
      />

      {/* Flash Burst Shockwave (Plays smoothly on Open & Close via flashPulseKey) */}
      {flashPulseKey > 0 && (
        <motion.div
          key={`flash-${flashPulseKey}`}
          aria-hidden="true"
          initial={{ scale: 0.15, opacity: 0.98 }}
          animate={{ scale: 2.45, opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 w-44 h-44 rounded-full z-20"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(110,231,183,0.78) 32%, rgba(29,185,110,0.28) 60%, rgba(16,185,129,0) 78%)',
          }}
        />
      )}

      {flashPulseKey > 0 && (
        <motion.div
          key={`ring-${flashPulseKey}`}
          aria-hidden="true"
          initial={{ scale: 0.22, opacity: 0.92 }}
          animate={{ scale: 2.2, opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-full border-2 border-[#34D399] z-20"
        />
      )}

      {flashPulseKey > 0 && (
        <motion.div
          key={`ring2-${flashPulseKey}`}
          aria-hidden="true"
          initial={{ scale: 0.18, opacity: 0.75 }}
          animate={{ scale: 2.6, opacity: 0 }}
          transition={{ duration: 1.0, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-full border border-emerald-300/80 z-20"
        />
      )}

      {/* Upward Light Cone From Inside Box When Lid Is Open */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          opacity: lidOpen ? 0.9 : 0,
          scaleY: lidOpen ? 1 : 0.15,
        }}
        transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'bottom center' }}
        className="pointer-events-none absolute left-1/2 top-[4%] -translate-x-1/2 w-[76%] h-[62%] z-[1]"
      >
        <div
          className="w-full h-full"
          style={{
            clipPath: 'polygon(16% 100%, 84% 100%, 100% 0%, 0% 0%)',
            background:
              'linear-gradient(to top, rgba(29,185,110,0.48) 0%, rgba(167,243,208,0.28) 52%, rgba(255,255,255,0) 100%)',
          }}
        />
      </motion.div>

      {/* Main Craftsman Steel Toolbox SVG */}
      <motion.svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 280 210"
        className="w-full h-full overflow-visible relative z-10 drop-shadow-[0_18px_30px_rgba(15,23,42,0.25)]"
        animate={{
          y: lidOpen ? 4 : isHovered ? -5 : [0, -3, 0],
          scale: lidOpen ? 1.03 : isHovered ? 1.05 : 1,
        }}
        transition={
          lidOpen || isHovered
            ? { type: 'spring', stiffness: 165, damping: 20, mass: 1.05 }
            : { duration: 4.0, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        <defs>
          {/* Steel Body Emerald-Charcoal Gradient */}
          <linearGradient id="tbBodyFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="48%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#090E1A" />
          </linearGradient>

          {/* Top Lid Brushed Emerald-Teal Steel Gradient */}
          <linearGradient id="tbLidSteel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1DB96E" />
            <stop offset="52%" stopColor="#159957" />
            <stop offset="100%" stopColor="#0F766E" />
          </linearGradient>

          {/* Lid Top Highlight */}
          <linearGradient id="tbLidTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#1DB96E" />
          </linearGradient>

          {/* Chrome Latch & Handle Metal */}
          <linearGradient id="tbChrome" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="45%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>

          {/* Inner Dark Cavity Glow */}
          <linearGradient id="tbCavity" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#020617" />
            <stop offset="70%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#065F46" />
          </linearGradient>

          {/* Gold-Mint Inner Aura */}
          <radialGradient id="tbInnerGlow" cx="50%" cy="65%" r="55%">
            <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#1DB96E" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#1DB96E" stopOpacity="0" />
          </radialGradient>

          {/* Lower Drawer Band */}
          <linearGradient id="tbDrawerBand" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="50%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
        </defs>

        {/* ================= 1. INNER OPEN CAVITY & PEEKING TOOLS ================= */}
        <g>
          {/* Back Rim Inside */}
          <rect x="36" y="76" width="208" height="24" rx="6" fill="url(#tbCavity)" stroke="#334155" strokeWidth="1.5" />
          {/* Inner Glow When Open */}
          <motion.ellipse
            cx="140"
            cy="88"
            rx="94"
            ry="18"
            fill="url(#tbInnerGlow)"
            initial={false}
            animate={{ opacity: lidOpen ? 1 : 0 }}
            transition={{ duration: 0.28 }}
          />

          {/* Subtle Tool Silhouettes Seated Inside Tray When Lid Opens */}
          <motion.g
            initial={false}
            animate={{
              y: lidOpen ? -6 : 6,
              opacity: lidOpen ? 1 : 0,
            }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Steel Wrench silhouette on left tray */}
            <path
              d="M64 88 L88 68 C90 63 96 62 100 65 L94 70 L97 73 L103 68 C105 72 103 78 97 79 L72 96 Z"
              fill="url(#tbChrome)"
              opacity="0.92"
            />
            {/* Screwdriver silhouette center */}
            <rect x="134" y="62" width="12" height="22" rx="4" fill="#F59E0B" />
            <rect x="138" y="82" width="4" height="14" fill="#E2E8F0" />
            {/* Steel Ruler / Caliper silhouette right */}
            <rect x="176" y="67" width="38" height="10" rx="2" transform="rotate(-12 176 67)" fill="url(#tbChrome)" opacity="0.9" />
            <line x1="184" y1="68" x2="185" y2="73" stroke="#334155" strokeWidth="1.5" />
            <line x1="192" y1="66" x2="193" y2="71" stroke="#334155" strokeWidth="1.5" />
            <line x1="200" y1="65" x2="201" y2="70" stroke="#334155" strokeWidth="1.5" />
          </motion.g>
        </g>

        {/* ================= 2. MAIN HEAVY-DUTY TOOLBOX BASE ================= */}
        <g>
          {/* Rubber Base Feet */}
          <rect x="44" y="178" width="26" height="8" rx="3" fill="#0F172A" />
          <rect x="210" y="178" width="26" height="8" rx="3" fill="#0F172A" />

          {/* Lower Steel Shell */}
          <rect
            x="30"
            y="88"
            width="220"
            height="92"
            rx="12"
            fill="url(#tbBodyFront)"
            stroke="#334155"
            strokeWidth="2"
          />

          {/* Brushed Top Lip Rim */}
          <rect x="32" y="88" width="216" height="11" rx="4" fill="#334155" />
          <line x1="36" y1="90" x2="244" y2="90" stroke="#94A3B8" strokeWidth="1" strokeOpacity="0.45" />

          {/* Structural Ribs / Embossed Channels */}
          <rect x="42" y="108" width="196" height="26" rx="5" fill="#1E293B" stroke="#475569" strokeWidth="1" strokeOpacity="0.45" />
          <rect x="42" y="142" width="196" height="28" rx="5" fill="url(#tbDrawerBand)" stroke="#475569" strokeWidth="1" strokeOpacity="0.55" />

          {/* Recessed Drawer Pull */}
          <rect x="108" y="150" width="64" height="10" rx="5" fill="#0F172A" stroke="#94A3B8" strokeWidth="1" strokeOpacity="0.5" />
          <rect x="116" y="153" width="48" height="4" rx="2" fill="url(#tbChrome)" opacity="0.85" />

          {/* Metallic Emblem Badge Plate */}
          <rect x="106" y="113" width="68" height="16" rx="4" fill="#064E3B" stroke="#34D399" strokeWidth="1.1" />
          <text
            x="140"
            y="124"
            textAnchor="middle"
            fill="#ECFDF5"
            fontSize="8.2"
            fontWeight="800"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.2"
          >
            TOOLKIT
          </text>

          {/* Corner Heavy Rivets */}
          <circle cx="42" cy="100" r="2.3" fill="#94A3B8" />
          <circle cx="238" cy="100" r="2.3" fill="#94A3B8" />
          <circle cx="42" cy="171" r="2.3" fill="#64748B" />
          <circle cx="238" cy="171" r="2.3" fill="#64748B" />
        </g>

        {/* ================= 3. HINGED TOP LID + ERGONOMIC HANDLE ================= */}
        <motion.g
          initial={false}
          animate={
            lidOpen
              ? { y: -28, rotate: -15, scaleY: 0.7 }
              : isHovered
                ? { y: -4, rotate: -2.5, scaleY: 0.96 }
                : { y: 0, rotate: 0, scaleY: 1 }
          }
          transition={{ type: 'spring', stiffness: 115, damping: 18, mass: 1.15 }}
          style={{ transformOrigin: '36px 86px' }}
        >
          {/* Steel Handle Brackets */}
          <path d="M98 44 L98 30 C98 22 104 18 112 18 L168 18 C176 18 182 22 182 30 L182 44" fill="none" stroke="url(#tbChrome)" strokeWidth="7" strokeLinecap="round" />
          {/* Rubberized Ergonomic Grip */}
          <rect x="114" y="12" width="52" height="12" rx="6" fill="#0F172A" stroke="#34D399" strokeWidth="1.2" />
          <line x1="124" y1="15" x2="124" y2="21" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="132" y1="15" x2="132" y2="21" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="140" y1="15" x2="140" y2="21" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="148" y1="15" x2="148" y2="21" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="156" y1="15" x2="156" y2="21" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />

          {/* Upper Lid Beveled Crown */}
          <path
            d="M42 42 L238 42 C245 42 250 47 250 54 L252 88 L28 88 L30 54 C30 47 35 42 42 42 Z"
            fill="url(#tbLidSteel)"
            stroke="#065F46"
            strokeWidth="2"
          />

          {/* Top Gloss Strip */}
          <path
            d="M44 45 L236 45 L242 54 L38 54 Z"
            fill="url(#tbLidTop)"
            opacity="0.7"
          />

          {/* Ribbed Strength Grooves on Lid */}
          <rect x="52" y="61" width="176" height="5" rx="2.5" fill="#064E3B" opacity="0.45" />
          <rect x="52" y="71" width="176" height="4" rx="2" fill="#A7F3D0" opacity="0.35" />

          {/* Dual Chrome Latches */}
          <motion.g
            initial={false}
            animate={{ y: lidOpen ? -7 : 0, rotate: lidOpen ? -14 : 0 }}
            transition={{ type: 'spring', stiffness: 155, damping: 18 }}
            style={{ transformOrigin: '72px 86px' }}
          >
            <rect x="63" y="78" width="18" height="20" rx="4" fill="url(#tbChrome)" stroke="#334155" strokeWidth="1.2" />
            <rect x="68" y="83" width="8" height="8" rx="2" fill="#0F172A" />
          </motion.g>

          <motion.g
            initial={false}
            animate={{ y: lidOpen ? -7 : 0, rotate: lidOpen ? 14 : 0 }}
            transition={{ type: 'spring', stiffness: 155, damping: 18 }}
            style={{ transformOrigin: '208px 86px' }}
          >
            <rect x="199" y="78" width="18" height="20" rx="4" fill="url(#tbChrome)" stroke="#334155" strokeWidth="1.2" />
            <rect x="204" y="83" width="8" height="8" rx="2" fill="#0F172A" />
          </motion.g>
        </motion.g>
      </motion.svg>
    </div>
  );
};
