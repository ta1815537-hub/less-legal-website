import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { ToolDefinition } from '../types';
import { TOOLS_REGISTRY, getLocalizedTool } from '../tools/toolRegistry';
import { useLanguage } from '../context/LanguageContext';
import { ToolDispatcher } from './tools/ToolDispatcher';
import { CraftsmanToolboxSvg } from './CraftsmanToolboxSvg';
import {
  ArrowLeft,
  ArrowRight,
  Search,
  Layers,
  Scissors,
  Minimize2,
  RotateCw,
  FileImage,
  FileSearch,
  Hash,
  Maximize2,
  Crop,
  RefreshCw,
  Sliders,
  Type,
  ArrowUpDown,
  Edit3,
  ListFilter,
  GitCompare,
  Link2,
  Percent,
  Calendar,
  Clock,
  CreditCard,
  Receipt,
  Tag,
  Compass,
  QrCode,
  Scan,
  Key,
  Code,
  Binary,
  Link,
  Palette,
  CheckSquare,
  Shuffle,
  FileCheck,
  CheckCircle,
  Scale,
  Hourglass,
  BookMarked,
  Wrench,
  X,
} from './icons/XmlIcons';

const TOOL_ICON_MAP: Record<string, React.ElementType> = {
  Layers,
  Scissors,
  Minimize2,
  RotateCw,
  FileImage,
  FileSearch,
  Hash,
  Maximize2,
  Crop,
  RefreshCw,
  Sliders,
  Type,
  ArrowUpDown,
  Edit3,
  ListFilter,
  Search,
  GitCompare,
  Link2,
  Percent,
  Calendar,
  Clock,
  CreditCard,
  Receipt,
  Tag,
  Compass,
  QrCode,
  Scan,
  Key,
  Code,
  Binary,
  Link,
  Palette,
  CheckSquare,
  Shuffle,
  FileCheck,
  CheckCircle,
  Scale,
  Hourglass,
  BookMarked,
  Wrench,
};

type StagePhase = 'measuring' | 'opening' | 'open' | 'closing';

interface CardVector {
  dx: number;
  dy: number;
}

const CATEGORY_ACCENTS: Record<string, string> = {
  pdf: 'bg-[#ECFDF5] text-[#16A34A] border-emerald-200/80',
  image: 'bg-[#EFF6FF] text-[#2563EB] border-blue-200/80',
  text: 'bg-[#F0FDF4] text-[#0D9488] border-teal-200/80',
  calculators: 'bg-[#FFFBEB] text-[#D97706] border-amber-200/80',
  'qr-digital': 'bg-[#F5F3FF] text-[#7C3AED] border-violet-200/80',
  productivity: 'bg-[#F8FAFC] text-[#334155] border-slate-200',
};

export interface CraftsmanToolboxLauncherProps {
  variant?: 'standalone' | 'panel' | 'stage-only';
  openSignal?: number;
  onRequestOpen?: () => void;
}

export const CraftsmanToolboxLauncher: React.FC<CraftsmanToolboxLauncherProps> = ({
  variant = 'standalone',
  openSignal = 0,
  onRequestOpen,
}) => {
  const { language, pick } = useLanguage();

  const [isCardHovered, setIsCardHovered] = useState(false);
  const [launcherFlashKey, setLauncherFlashKey] = useState(0);
  const [launcherLidPreview, setLauncherLidPreview] = useState(false);

  const [isStageMounted, setIsStageMounted] = useState(false);
  const [isStageFadingOut, setIsStageFadingOut] = useState(false);
  const [phase, setPhase] = useState<StagePhase>('measuring');
  const [lidOpen, setLidOpen] = useState(false);
  const [stageFlashKey, setStageFlashKey] = useState(0);
  const [vectors, setVectors] = useState<CardVector[] | null>(null);
  const [activeTool, setActiveTool] = useState<ToolDefinition | null>(null);

  const mouthRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const historyDepthRef = useRef<number>(0);
  const closedViaPopstateRef = useRef<boolean>(false);

  const isStageMountedRef = useRef(isStageMounted);
  isStageMountedRef.current = isStageMounted;
  const activeToolRef = useRef(activeTool);
  activeToolRef.current = activeTool;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  // Measure exact FLIP vectors from open toolbox mouth down into every 2-column grid slot
  useLayoutEffect(() => {
    if (!isStageMounted || activeTool || phase !== 'measuring') return;

    const mouthEl = mouthRef.current;
    const mouthRect = mouthEl?.getBoundingClientRect();

    const measured: CardVector[] = TOOLS_REGISTRY.map((_, idx) => {
      const slotEl = slotRefs.current[idx];
      const slotRect = slotEl?.getBoundingClientRect();
      if (mouthRect && slotRect && slotRect.width > 0) {
        const mouthCx = mouthRect.left + mouthRect.width / 2;
        const mouthCy = mouthRect.top + mouthRect.height / 2;
        const slotCx = slotRect.left + slotRect.width / 2;
        const slotCy = slotRect.top + slotRect.height / 2;
        return {
          dx: mouthCx - slotCx,
          dy: mouthCy - slotCy,
        };
      }
      // Deterministic fallback vector if layout measurement unavailable
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      return {
        dx: col === 0 ? 120 : -120,
        dy: -(row * 130 + 180),
      };
    });

    setVectors(measured);
    setPhase('opening');
    setLidOpen(true);
    setStageFlashKey((k) => k + 1);

    const openCompleteDelay = 380 + TOOLS_REGISTRY.length * 85 + 700;
    const t = setTimeout(() => {
      setPhase((curr) => (curr === 'opening' ? 'open' : curr));
    }, openCompleteDelay);
    timersRef.current.push(t);
  }, [isStageMounted, activeTool, phase]);

  // Body scroll lock while full-viewport toolbox workspace is mounted
  useEffect(() => {
    if (!isStageMounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isStageMounted]);

  const handleOpenToolbox = useCallback(() => {
    if (onRequestOpen) {
      setLauncherLidPreview(true);
      setLauncherFlashKey((k) => k + 1);
      setTimeout(() => setLauncherLidPreview(false), 260);
      onRequestOpen();
      return;
    }

    if (isStageMountedRef.current) return;
    clearAllTimers();
    setIsStageFadingOut(false);
    setLauncherLidPreview(true);
    setLauncherFlashKey((k) => k + 1);

    const openTimer = setTimeout(() => {
      setLauncherLidPreview(false);
      setVectors(null);
      setActiveTool(null);
      setLidOpen(false);
      setPhase('measuring');
      setIsStageMounted(true);

      try {
        window.history.pushState({ craftsmanToolbox: true }, '');
        historyDepthRef.current = 1;
        closedViaPopstateRef.current = false;
      } catch {}
    }, 260);

    timersRef.current.push(openTimer);
  }, [clearAllTimers, onRequestOpen]);

  const lastOpenSignalRef = useRef(openSignal);
  useEffect(() => {
    if (variant !== 'stage-only') return;
    if (openSignal > 0 && openSignal !== lastOpenSignalRef.current) {
      lastOpenSignalRef.current = openSignal;
      handleOpenToolbox();
    }
  }, [openSignal, variant, handleOpenToolbox]);

  const handleSelectTool = (tool: ToolDefinition) => {
    if (phase === 'closing') return;
    setActiveTool(tool);
    try {
      window.history.pushState({ craftsmanToolbox: true, toolSlug: tool.slug }, '');
      historyDepthRef.current = Math.max(1, historyDepthRef.current) + 1;
    } catch {}
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromTool = useCallback(() => {
    setActiveTool(null);
    if (historyDepthRef.current > 1) {
      historyDepthRef.current = 1;
      try {
        window.history.back();
      } catch {}
    }
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRequestClose = useCallback(() => {
    if (!isStageMountedRef.current || phaseRef.current === 'closing') return;

    clearAllTimers();
    setActiveTool(null);
    setPhase('closing');
    setLidOpen(true);

    // Smoothly scroll back to top so the user sees all tools glide back into the open toolbox
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

    const packInMs = Math.max(700, (TOOLS_REGISTRY.length - 1) * 48 + 640);
    const snapLidTimer = setTimeout(() => {
      setLidOpen(false);
      setStageFlashKey((k) => k + 1);
    }, packInMs);

    const fadeOutTimer = setTimeout(() => {
      setIsStageFadingOut(true);
    }, packInMs + 660);

    const exitTimer = setTimeout(() => {
      isStageMountedRef.current = false;
      setIsStageMounted(false);
      setIsStageFadingOut(false);
      setPhase('measuring');
      setVectors(null);

      if (!closedViaPopstateRef.current && historyDepthRef.current > 0) {
        const stepsBack = historyDepthRef.current;
        historyDepthRef.current = 0;
        try {
          window.history.go(-stepsBack);
        } catch {}
      } else {
        historyDepthRef.current = 0;
      }
      closedViaPopstateRef.current = false;
    }, packInMs + 1020);

    timersRef.current.push(snapLidTimer, fadeOutTimer, exitTimer);
  }, [clearAllTimers]);

  // Intercept Escape key & Browser Back button cleanly
  useEffect(() => {
    if (!isStageMounted) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeToolRef.current) {
          handleBackFromTool();
        } else {
          handleRequestClose();
        }
      }
    };

    const handlePopState = () => {
      if (!isStageMountedRef.current) return;
      if (activeToolRef.current) {
        historyDepthRef.current = 1;
        setActiveTool(null);
        return;
      }
      closedViaPopstateRef.current = true;
      historyDepthRef.current = 0;
      handleRequestClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isStageMounted, handleBackFromTool, handleRequestClose]);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const toolsCount = TOOLS_REGISTRY.length;

  return (
    <>
      {/* ========================================================================
          1. CRAFTSMAN TOOLBOX LAUNCHER (STANDALONE OR 3-LINE PANEL COMPACT CARD)
         ======================================================================== */}
      {variant === 'panel' && (
        <motion.button
          type="button"
          onClick={handleOpenToolbox}
          onMouseEnter={() => setIsCardHovered(true)}
          onMouseLeave={() => setIsCardHovered(false)}
          whileHover={{ y: -2, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          aria-label={pick(
            `Open Utility Toolbox with ${toolsCount} on-device tools`,
            `${toolsCount} ऑन-डिवाइस टूल्स वाला यूटिलिटी टूलबॉक्स खोलें`,
            `${toolsCount}টি অন-ডিভাইস টুলস সহ ইউটিলিটি টুলবক্স খুলুন`
          )}
          className="w-full rounded-2xl bg-gradient-to-br from-[#ECFDF5]/90 via-white to-[#F0FDF4] border border-emerald-200/90 hover:border-[#1DB96E] p-3 shadow-[0_8px_22px_-6px_rgba(29,185,110,0.20),0_3px_10px_-3px_rgba(15,23,42,0.08)] hover:shadow-[0_14px_28px_-6px_rgba(29,185,110,0.30)] cursor-pointer group flex items-center gap-2.5 text-left transition-colors relative overflow-hidden"
        >
          <div className="shrink-0 relative flex items-center justify-center rounded-xl bg-white/95 border border-emerald-100 p-1 shadow-xs">
            <CraftsmanToolboxSvg
              lidOpen={launcherLidPreview}
              flashPulseKey={launcherFlashKey}
              isHovered={isCardHovered}
              size="compact"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#16A34A]">
              <Wrench className="w-3 h-3 shrink-0" />
              <span>{pick('Toolbox', 'टूलबॉक्स', 'টুলবক্স')}</span>
            </div>
            <div className="font-display text-[13px] font-extrabold text-[#111827] group-hover:text-[#065F46] leading-tight">
              {pick('Utility Box', 'यूटिलिटी टूल्स', 'ইউটিলিটি বক্স')}
            </div>
            <div className="text-[11px] font-semibold text-[#475569] flex items-center gap-1">
              <span>{toolsCount}+ {pick('Tools Inside', 'टूल्स अंदर', 'টুলস')}</span>
              <ArrowRight className="w-3 h-3 text-[#1DB96E] group-hover:translate-x-0.5 transition-transform shrink-0" />
            </div>
          </div>
        </motion.button>
      )}

      {variant === 'standalone' && (
      <section
        id="utility-toolbox-launcher"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 w-full relative z-20 flex justify-center"
      >
        <motion.div
          role="button"
          tabIndex={0}
          onClick={handleOpenToolbox}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenToolbox();
            }
          }}
          onMouseEnter={() => setIsCardHovered(true)}
          onMouseLeave={() => setIsCardHovered(false)}
          whileHover={{ y: -3, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          aria-label={pick(
            `Open Utility Toolbox with ${toolsCount} on-device tools`,
            `${toolsCount} ऑन-डिवाइस टूल्स वाला यूटिलिटी टूलबॉक्स खोलें`,
            `${toolsCount}টি অন-ডিভাইস টুলস সহ ইউটিলিটি টুলবক্স খুলুন`
          )}
          className="relative w-full max-w-[300px] sm:max-w-[340px] rounded-[28px] bg-gradient-to-b from-white via-[#F8FAFC] to-[#ECFDF5]/80 border border-slate-200/90 hover:border-[#1DB96E]/70 px-6 py-5 sm:px-8 sm:py-6 shadow-[0_24px_56px_-14px_rgba(15,23,42,0.16),0_8px_26px_-6px_rgba(29,185,110,0.18)] hover:shadow-[0_32px_70px_-14px_rgba(29,185,110,0.32),0_14px_34px_-8px_rgba(15,23,42,0.18)] overflow-hidden cursor-pointer group flex items-center justify-center"
        >
          {/* Ambient Floor Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 w-56 h-24 rounded-full bg-[#1DB96E]/15 blur-2xl"
          />

          {/* Centered Large Animated XML Craftsman Toolbox SVG + Interactive Tap Hint */}
          <div className="relative z-10 flex items-center justify-center">
            <CraftsmanToolboxSvg
              lidOpen={launcherLidPreview}
              flashPulseKey={launcherFlashKey}
              isHovered={isCardHovered}
              size="launcher"
            />

            {/* Animated Tap/Click Target Ripple + Finger Pointer Hint */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-2 sm:right-3 bottom-1 sm:bottom-2 z-30 flex items-center justify-center"
            >
              {/* Concentric Expanding Click Pulse Ring */}
              <motion.span
                animate={{
                  scale: [0.5, 1.9],
                  opacity: [0.75, 0],
                }}
                transition={{
                  duration: 1.65,
                  repeat: Infinity,
                  repeatDelay: 0.35,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute w-9 h-9 rounded-full border-2 border-[#1DB96E] bg-[#1DB96E]/20"
              />
              <motion.span
                animate={{
                  scale: [0.4, 1.45],
                  opacity: [0.65, 0],
                }}
                transition={{
                  duration: 1.65,
                  delay: 0.22,
                  repeat: Infinity,
                  repeatDelay: 0.35,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute w-8 h-8 rounded-full border border-emerald-400"
              />

              {/* Crisp XML Tap Hand Icon with Press Motion */}
              <motion.div
                animate={{
                  y: [0, -6, 1, 0],
                  scale: [1, 1.04, 0.88, 1],
                }}
                transition={{
                  duration: 1.65,
                  repeat: Infinity,
                  repeatDelay: 0.35,
                  times: [0, 0.35, 0.55, 1],
                  ease: 'easeInOut',
                }}
                className="relative drop-shadow-[0_6px_12px_rgba(15,23,42,0.28)]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 36 36"
                  fill="none"
                  className="w-9 h-9 sm:w-10 sm:h-10"
                >
                  <path
                    d="M15.5 6.5C15.5 4.84315 16.8431 3.5 18.5 3.5C20.1569 3.5 21.5 4.84315 21.5 6.5V15.2C22.2 14.7 23.1 14.5 24 14.8C24.9 15.1 25.6 15.8 25.9 16.6C26.6 16.2 27.5 16.2 28.3 16.6C29.3 17.1 30 18.1 30 19.3V24.5C30 29.2 26.2 33 21.5 33H17.8C14.7 33 11.9 31.3 10.4 28.6L7.3 22.8C6.6 21.5 7 19.9 8.2 19C9.4 18.2 11 18.5 11.9 19.6L15.5 23.8V6.5Z"
                    fill="#FFFFFF"
                    stroke="#0F172A"
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                  />
                  <circle cx="18.5" cy="7.5" r="2" fill="#1DB96E" />
                </svg>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </section>
      )}

      {/* ========================================================================
          2. FULL-SCREEN FLY-OUT 2-COLUMN TOOLBOX STAGE (PORTAL)
         ======================================================================== */}
      {isStageMounted &&
        typeof document !== 'undefined' &&
        createPortal(
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={
              isStageFadingOut
                ? { opacity: 0, scale: 0.985 }
                : { opacity: 1, scale: 1 }
            }
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[130] bg-[#F7F9FB] text-[#111827] flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label={pick('Utility Toolbox Workspace', 'यूटिलिटी टूलबॉक्स वर्कस्पेस', 'ইউটিলিটি টুলবক্স ওয়ার্কস্পেস')}
          >
            {/* Subtle Dot Grid Background Matching Website */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 opacity-45"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1.5px 1.5px, rgba(29, 185, 110, 0.16) 1.5px, transparent 0)',
                backgroundSize: '28px 28px',
              }}
            />

            {/* Sticky Top Control Header */}
            <header className="relative z-30 shrink-0 bg-white/95 border-b border-slate-200/85 px-4 sm:px-6 lg:px-8 py-3 shadow-2xs">
              <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={activeTool ? handleBackFromTool : handleRequestClose}
                  disabled={phase === 'closing'}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#ECFDF5] border border-slate-200 hover:border-[#1DB96E]/45 text-[#111827] hover:text-[#16A34A] text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span>
                    {activeTool
                      ? pick('Back to Toolbox', 'बॉक्स में वापस', 'টুলবক্সে ফিরুন')
                      : pick('Pack & Exit', 'बॉक्स बंद करें', 'বক্স বন্ধ করুন')}
                  </span>
                </button>

                <div className="min-w-0 text-center hidden sm:block">
                  <div className="text-xs font-bold text-[#111827] truncate">
                    {activeTool
                      ? getLocalizedTool(activeTool, language).name
                      : pick(
                          `Craftsman Utility Kit · ${toolsCount} Tools`,
                          `मिस्त्री यूटिलिटी बॉक्स · ${toolsCount} टूल्स`,
                          `ইউটিলিটি টুলকিট · ${toolsCount}টি টুলস`
                        )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRequestClose}
                  disabled={phase === 'closing'}
                  aria-label={pick('Close toolbox', 'बंद करें', 'বন্ধ করুন')}
                  className="w-9 h-9 rounded-xl bg-[#F8FAFC] hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-[#475569] hover:text-rose-600 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Main Scrollable Stage Body (with generous bottom safe area pb-28) */}
            <div
              ref={scrollContainerRef}
              className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden pb-28"
            >
              {activeTool ? (
                <div className="pt-2">
                  <ToolDispatcher
                    tool={activeTool}
                    onBackToDirectory={handleBackFromTool}
                    onSelectTool={handleSelectTool}
                  />
                </div>
              ) : (
                <div className="max-w-4xl mx-auto px-3.5 sm:px-6 pt-5 sm:pt-7 space-y-6">
                  {/* Open Craftsman Toolbox Launchpad Anchor */}
                  <div className="flex flex-col items-center text-center space-y-2">
                    <CraftsmanToolboxSvg
                      lidOpen={lidOpen}
                      flashPulseKey={stageFlashKey}
                      size="stage"
                      mouthRef={mouthRef}
                    />

                    <div className="space-y-1">
                      <h2 className="font-display text-lg sm:text-2xl font-extrabold text-[#111827] tracking-tight">
                        {phase === 'closing'
                          ? pick('Packing All Tools Back Inside...', 'सभी टूल्स वापस बॉक्स में जा रहे हैं...', 'সব টুলস আবার বক্সে ফিরে যাচ্ছে...')
                          : pick(
                              `All ${toolsCount} On-Device Utilities Ready`,
                              `सभी ${toolsCount} सुरक्षित यूटिलिटी टूल्स तैयार हैं`,
                              `সব ${toolsCount}টি অন-ডিভাইস টুলস প্রস্তুত`
                            )}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#64748B]">
                        {phase === 'closing'
                          ? pick('Closing latches safely...', 'बॉक्स का ढक्कन बंद हो रहा है...', 'বক্সের ঢাকনা বন্ধ হচ্ছে...')
                          : pick(
                              'Tap any tool below to launch it instantly inside your browser',
                              'इस्तेमाल करने के लिए नीचे किसी भी टूल पर क्लिक करें',
                              'ব্যবহার করতে নিচের যেকোনো টুলে ক্লিক করুন'
                            )}
                      </p>
                    </div>
                  </div>

                  {/* Strictly 2-Column Top-to-Bottom Clean Card Grid */}
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 items-stretch">
                    {TOOLS_REGISTRY.map((tool, idx) => {
                      const ToolXmlIcon = TOOL_ICON_MAP[tool.iconName] || Wrench;
                      const loc = getLocalizedTool(tool, language);
                      const accentClasses =
                        CATEGORY_ACCENTS[tool.category] || CATEGORY_ACCENTS.productivity;
                      const vec = vectors?.[idx] || {
                        dx: idx % 2 === 0 ? 120 : -120,
                        dy: -(Math.floor(idx / 2) * 130 + 180),
                      };
                      const rotSign = idx % 2 === 0 ? -1 : 1;
                      const isClosing = phase === 'closing';
                      const openDelay = 0.34 + idx * 0.085;
                      const closeDelay = (TOOLS_REGISTRY.length - 1 - idx) * 0.048;

                      return (
                        <div
                          key={tool.id}
                          ref={(el) => {
                            slotRefs.current[idx] = el;
                          }}
                          className="h-full"
                        >
                          {vectors && (
                            <motion.button
                              type="button"
                              onClick={() => handleSelectTool(tool)}
                              disabled={isClosing}
                              initial={{
                                x: vec.dx,
                                y: vec.dy,
                                scale: 0.16,
                                rotate: rotSign * 18,
                                opacity: 0,
                              }}
                              animate={
                                isClosing
                                  ? {
                                      x: vec.dx,
                                      y: vec.dy,
                                      scale: 0.15,
                                      rotate: rotSign * -18,
                                      opacity: 0,
                                    }
                                  : {
                                      x: 0,
                                      y: 0,
                                      scale: 1,
                                      rotate: 0,
                                      opacity: 1,
                                    }
                              }
                              transition={
                                isClosing
                                  ? {
                                      delay: closeDelay,
                                      duration: 0.62,
                                      ease: [0.32, 0.04, 0.22, 1],
                                    }
                                  : {
                                      delay: openDelay,
                                      type: 'spring',
                                      stiffness: 120,
                                      damping: 18,
                                      mass: 0.95,
                                    }
                              }
                              whileHover={isClosing ? undefined : { y: -4, scale: 1.015 }}
                              whileTap={isClosing ? undefined : { scale: 0.97 }}
                              className="w-full h-full text-left rounded-2xl bg-gradient-to-b from-white to-[#F8FAFC]/90 border border-slate-200/90 hover:border-[#1DB96E] p-3.5 sm:p-5 shadow-[0_14px_30px_-10px_rgba(15,23,42,0.14),0_4px_12px_-4px_rgba(29,185,110,0.10)] hover:shadow-[0_24px_46px_-10px_rgba(29,185,110,0.28),0_10px_22px_-6px_rgba(15,23,42,0.16)] flex flex-col justify-between gap-3 cursor-pointer group will-change-transform transition-colors duration-200"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div
                                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border flex items-center justify-center shrink-0 shadow-[0_6px_14px_-4px_rgba(15,23,42,0.14)] ${accentClasses}`}
                                >
                                  <ToolXmlIcon className="w-5 h-5" />
                                </div>
                                <span className="w-7 h-7 rounded-lg bg-[#F8FAFC] group-hover:bg-[#ECFDF5] border border-slate-200/80 group-hover:border-[#1DB96E]/40 text-[#94A3B8] group-hover:text-[#16A34A] inline-flex items-center justify-center transition-colors shrink-0">
                                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                </span>
                              </div>

                              <h3 className="font-display text-[13px] sm:text-[15px] font-bold text-[#111827] group-hover:text-[#16A34A] transition-colors leading-snug line-clamp-2">
                                {loc.name}
                              </h3>
                            </motion.button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>,
          document.body
        )}
    </>
  );
};
