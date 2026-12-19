import React, { useState, useEffect, useRef } from 'react';
import { PageRoute } from '../types';
import {
  ChevronLeft,
  ChevronDown,
  Globe,
  Lock,
  Home,
  BookOpen,
  Wrench,
  UserCheck,
  Info,
  Mail,
  Search,
  X,
  Check,
  UserPlus,
  MessageSquare,
} from './icons/XmlIcons';
import { LTLogo } from './LTLogo';
import { HeaderSmartSearch } from './HeaderSmartSearch';
import { GurudevPortraitFrame } from './GurudevPortraitFrame';
import { motion, AnimatePresence, useScroll } from 'motion/react';
import { useLanguage, Language } from '../context/LanguageContext';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute, params?: any) => void;
  pcSidebarOpen?: boolean;
  onTogglePcSidebar?: () => void;
  onOpenToolbox?: () => void;
  showHomeHeaderOptions?: boolean;
}

const LANGUAGE_OPTIONS: { code: Language; label: string; shortLabel: string; nativeSub: string }[] = [
  { code: 'hi', label: 'हिन्दी', shortLabel: 'हिन्दी', nativeSub: 'Hindi' },
  { code: 'en', label: 'English', shortLabel: 'English', nativeSub: 'English' },
  { code: 'bn', label: 'বাংলা', shortLabel: 'বাংলা', nativeSub: 'Bengali' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  pcSidebarOpen = true,
  onTogglePcSidebar,
  showHomeHeaderOptions = true,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const { language, setLanguage, pick } = useLanguage();
  const { scrollYProgress } = useScroll();

  const langDropdownRef = useRef<HTMLDivElement>(null);

  // 10 consecutive clicks guard for discreet Admin Lock icon
  const adminClickCountRef = useRef<number>(0);
  const adminResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetAdminClickGuard = () => {
    adminClickCountRef.current = 0;
    if (adminResetTimerRef.current) {
      clearTimeout(adminResetTimerRef.current);
      adminResetTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!mobileMenuOpen) {
      resetAdminClickGuard();
      return;
    }
    const handleOutsideTap = (e: MouseEvent | TouchEvent) => {
      const target = e.target as HTMLElement;
      const drawer = document.getElementById('mobile-nav-drawer');
      const toggleBtn = document.getElementById('nav-mobile-toggle-btn');
      if (drawer && !drawer.contains(target) && toggleBtn && !toggleBtn.contains(target)) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('pointerdown', handleOutsideTap, { passive: true });
    return () => window.removeEventListener('pointerdown', handleOutsideTap);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!langMenuOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside, { passive: true });
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [langMenuOpen]);

  useEffect(() => {
    return () => resetAdminClickGuard();
  }, []);

  const handleNavClick = (route: PageRoute, params?: any) => {
    resetAdminClickGuard();
    onNavigate(route, params);
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    setLangMenuOpen(false);
  };

  const handleSelectLanguage = (code: Language) => {
    setLanguage(code);
    setLangMenuOpen(false);
  };

  const handleAdminLockClick = () => {
    const nextCount = adminClickCountRef.current + 1;
    adminClickCountRef.current = nextCount;

    if (adminResetTimerRef.current) {
      clearTimeout(adminResetTimerRef.current);
    }

    if (nextCount >= 10) {
      resetAdminClickGuard();
      handleNavClick('admin');
      return;
    }

    adminResetTimerRef.current = setTimeout(() => {
      adminClickCountRef.current = 0;
      adminResetTimerRef.current = null;
    }, 4500);
  };

  const handleMenuToggleClick = () => {
    setMobileSearchOpen(false);
    setLangMenuOpen(false);
    if (typeof window !== 'undefined' && window.innerWidth >= 1024 && onTogglePcSidebar) {
      onTogglePcSidebar();
    } else {
      setMobileMenuOpen((prev) => !prev);
    }
  };

  const currentLangObj = LANGUAGE_OPTIONS.find((l) => l.code === language) || LANGUAGE_OPTIONS[0];

  const desktopNavLinks: { label: string; route: PageRoute; icon: React.ReactNode }[] = [
    { label: pick('Home', 'होम', 'হোম'), route: 'home', icon: <Home className="w-3.5 h-3.5 shrink-0" /> },
    { label: pick('Join', 'जुड़ें', 'যোগ দিন'), route: 'join', icon: <UserPlus className="w-3.5 h-3.5 shrink-0" /> },
    { label: pick('Advice Room', 'सलाह रूम', 'পরামর্শ রুম'), route: 'advice-chat', icon: <MessageSquare className="w-3.5 h-3.5 shrink-0" /> },
    { label: pick('Articles', 'लेख', 'নিবন্ধ'), route: 'articles', icon: <BookOpen className="w-3.5 h-3.5 shrink-0" /> },
    { label: pick('Tools', 'टूल्स', 'টুলস'), route: 'tools', icon: <Wrench className="w-3.5 h-3.5 shrink-0" /> },
    { label: pick('Founder', 'संस्थापक', 'প্রতিষ্ঠাতা'), route: 'founder', icon: <UserCheck className="w-3.5 h-3.5 shrink-0" /> },
    { label: pick('About', 'परिचय', 'পরিচিতি'), route: 'about', icon: <Info className="w-3.5 h-3.5 shrink-0" /> },
    { label: pick('Contact', 'संपर्क', 'যোগাযোগ'), route: 'contact', icon: <Mail className="w-3.5 h-3.5 shrink-0" /> },
  ];

  return (
    <>
      {/* Mint-Green Scroll Progress Indicator */}
      <motion.div
        style={{ scaleX: scrollYProgress, transformOrigin: '0%' }}
        className="fixed left-0 right-0 top-0 h-[2.5px] z-[70] bg-gradient-to-r from-[#1DB96E] to-[#16A34A] transition-all duration-300"
      />

      {/* Crisp White Floating Navigation Header */}
      <header className="fixed top-2 sm:top-2.5 left-0 right-0 z-50 px-3 sm:px-6 lg:px-5 transition-all duration-300 pointer-events-none">
        <div className="max-w-7xl lg:max-w-[1600px] mx-auto relative rounded-xl sm:rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/95 shadow-[0_12px_32px_-6px_rgba(15,23,42,0.14),0_4px_12px_-2px_rgba(29,185,110,0.08)] px-3 sm:px-4 lg:px-5 py-2 pointer-events-auto transition-all">
          <div className="flex items-center justify-between gap-2 relative z-10">
            {/* BRAND ZONE with 3-Line Menu Trigger */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                id="nav-mobile-toggle-btn"
                onClick={handleMenuToggleClick}
                className={`p-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                  pcSidebarOpen
                    ? 'text-[#111827] lg:text-[#16A34A] lg:bg-[#ECFDF5]/80 lg:border-emerald-200/80 border-transparent hover:bg-emerald-50 hover:border-emerald-200'
                    : 'text-[#111827] hover:bg-emerald-50 border-transparent hover:border-emerald-200'
                }`}
                aria-label="Toggle navigation panel"
                title={pick('Toggle Side Panel', 'पैनल खोलें/बंद करें', 'প্যানেল টগল করুন')}
              >
                <div className="w-4 h-3.5 relative flex flex-col justify-between items-center">
                  <span className={`w-4 h-0.5 rounded-full bg-current transition-all duration-200 origin-left ${mobileMenuOpen ? 'rotate-45 translate-x-0.5 -translate-y-0.5' : ''}`} />
                  <span className={`w-4 h-0.5 rounded-full bg-current transition-all duration-150 ${mobileMenuOpen ? 'opacity-0' : 'opacity-100'}`} />
                  <span className={`w-4 h-0.5 rounded-full bg-current transition-all duration-200 origin-left ${mobileMenuOpen ? '-rotate-45 translate-x-0.5 translate-y-0.5' : ''}`} />
                </div>
              </button>

              <a
                href="/"
                onClick={(e) => { e.preventDefault(); handleNavClick('home'); }}
                className="flex items-center gap-2 text-left group focus:outline-none cursor-pointer shrink-0"
              >
                <LTLogo className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
                <motion.span
                  animate={{ backgroundPosition: ['200% 0%', '-200% 0%'] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
                  style={{
                    backgroundImage:
                      'linear-gradient(110deg, #065F46 0%, #15803D 22%, #1DB96E 38%, #A7F3D0 48%, #22C55E 58%, #047857 78%, #065F46 100%)',
                    backgroundSize: '220% 100%',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                  }}
                  className="font-display text-[15px] sm:text-[16.5px] font-extrabold tracking-tight leading-none whitespace-nowrap"
                >
                  Less Creation
                </motion.span>
              </a>
            </div>

            {/* DESKTOP NAV LINKS (Crisp Single-Line Fits 1024px+ Cleanly) */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
              {desktopNavLinks.map((item) => {
                const isActive =
                  currentRoute === item.route ||
                  (item.route === 'articles' && (currentRoute === 'article-detail' || currentRoute === 'author'));
                return (
                  <a
                    key={item.route}
                    href={`/${item.route === 'home' ? '' : item.route}`}
                    onClick={(e) => { e.preventDefault(); handleNavClick(item.route); }}
                    className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[12px] xl:text-[13px] font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 shrink-0 ${
                      isActive
                        ? 'text-[#16A34A] bg-[#ECFDF5] border border-emerald-200/80'
                        : 'text-[#334155] hover:text-[#111827] hover:bg-slate-100/80 border border-transparent'
                    }`}
                  >
                    <span className={`hidden xl:inline-flex ${isActive ? 'text-[#1DB96E]' : 'text-[#64748B]'}`}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>

            {/* RIGHT ACTIONS: Smart Search + 3-Language Picker (EN / हिन्दी / বাংলা) */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <HeaderSmartSearch variant="desktop" onNavigate={handleNavClick} />

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLangMenuOpen(false);
                  setMobileSearchOpen((prev) => !prev);
                }}
                className={`sm:hidden p-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                  mobileSearchOpen
                    ? 'bg-[#ECFDF5] text-[#16A34A] border-emerald-200'
                    : 'text-[#475569] hover:text-[#16A34A] hover:bg-emerald-50 border-transparent hover:border-emerald-200'
                }`}
                aria-label={pick('Search', 'खोजें', 'খুঁজুন')}
                title={pick('Instant Search', 'स्मार्ट सर्च', 'স্মার্ট সার্চ')}
              >
                {mobileSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
              </button>

              {/* 3-Language Selector Dropdown */}
              <div ref={langDropdownRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setMobileSearchOpen(false);
                    setLangMenuOpen((prev) => !prev);
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#111827] hover:text-[#16A34A] hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap bg-[#F8FAFC] shrink-0"
                  title="Select Language (English / हिन्दी / বাংলা)"
                  aria-expanded={langMenuOpen}
                >
                  <Globe className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
                  <span>{currentLangObj.shortLabel}</span>
                  <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${langMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {langMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.14 }}
                      className="absolute right-0 top-full mt-2 w-44 rounded-xl bg-white border border-slate-200/95 shadow-[0_18px_44px_rgba(15,23,42,0.16)] p-1.5 z-[90] space-y-0.5"
                    >
                      {LANGUAGE_OPTIONS.map((opt) => {
                        const active = language === opt.code;
                        return (
                          <button
                            key={opt.code}
                            type="button"
                            onClick={() => handleSelectLanguage(opt.code)}
                            className={`w-full px-3 py-2 rounded-lg text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#ECFDF5] text-[#16A34A] font-bold'
                                : 'text-[#334155] hover:bg-slate-50 hover:text-[#111827] font-semibold'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span>{opt.label}</span>
                              <span className="text-[10px] text-slate-400 font-normal">({opt.nativeSub})</span>
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* MOBILE & TABLET TACTILE OPTION BUTTON GRID (Hides Smoothly Together With Ticker on Scroll & On Inner Pages) */}
          <AnimatePresence initial={false}>
            {currentRoute === 'home' && showHomeHeaderOptions && (
              <motion.div
                key="header-option-cards"
                initial={{ height: 0, opacity: 0, y: -6 }}
                animate={{ height: 'auto', opacity: 1, y: 0 }}
                exit={{ height: 0, opacity: 0, y: -6 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="lg:hidden overflow-hidden will-change-transform"
              >
                <nav
                  aria-label="Primary quick navigation"
                  className="grid grid-cols-6 sm:grid-cols-5 items-center gap-1.5 pt-2 mt-2 border-t border-slate-100/90"
                >
                  {desktopNavLinks
                    .filter((item) => item.route !== 'tools' && item.route !== 'articles' && item.route !== 'advice-chat')
                    .map((item, idx) => {
                      const isActive = currentRoute === item.route;
                      return (
                        <a
                          key={item.route}
                          href={`/${item.route === 'home' ? '' : item.route}`}
                          onClick={(e) => { e.preventDefault(); handleNavClick(item.route); }}
                          className={`${
                            idx < 3 ? 'col-span-2 sm:col-span-1' : 'col-span-3 sm:col-span-1'
                          } px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 min-w-0 border ${
                            isActive
                              ? 'text-[#065F46] bg-gradient-to-b from-[#ECFDF5] to-[#D1FAE5]/75 border-[#1DB96E]/55 shadow-[0_4px_10px_-2px_rgba(29,185,110,0.24),inset_0_1px_0_rgba(255,255,255,0.9)]'
                              : 'text-[#1E293B] bg-gradient-to-b from-white to-[#F8FAFC] hover:to-[#ECFDF5] border-slate-200/95 hover:border-emerald-300 shadow-[0_3px_8px_-2px_rgba(15,23,42,0.09),inset_0_1px_0_rgba(255,255,255,0.95)]'
                          }`}
                        >
                          <span className={`shrink-0 ${isActive ? 'text-[#16A34A]' : 'text-[#1DB96E]'}`}>
                            {item.icon}
                          </span>
                          <span className="truncate">{item.label}</span>
                        </a>
                      );
                    })}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile Expandable Header Search Panel */}
        <AnimatePresence>
          {mobileSearchOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="fixed inset-0 z-40 bg-slate-900/25 backdrop-blur-[1px] pointer-events-auto sm:hidden"
                onClick={() => setMobileSearchOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-7xl mx-auto mt-2 p-3 rounded-xl bg-white border border-slate-200/95 shadow-[0_20px_50px_rgba(15,23,42,0.16)] relative z-50 pointer-events-auto sm:hidden"
              >
                <HeaderSmartSearch
                  variant="mobile-panel"
                  autoFocus
                  onNavigate={handleNavClick}
                  onClose={() => setMobileSearchOpen(false)}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Mobile & Tablet 3-Line Side Panel (Opens High Near Top — Gurudev Frame & Admin Lock Only) */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="fixed inset-0 z-[75] bg-slate-900/45 backdrop-blur-xs cursor-pointer pointer-events-auto lg:hidden"
                onClick={() => setMobileMenuOpen(false)}
              />

              <motion.aside
                id="mobile-nav-drawer"
                initial={{ opacity: 0, x: -24, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -24, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                aria-label={pick('Revered Gurudev', 'परम पूज्य गुरुदेव', 'পরম পূজ্য গুরুদেব')}
                className="lg:hidden fixed top-2 sm:top-2.5 left-2 sm:left-4 z-[80] w-[min(340px,calc(100vw-16px))] sm:w-[356px] max-h-[calc(100dvh-18px-env(safe-area-inset-bottom,0px))] flex flex-col rounded-2xl bg-gradient-to-b from-[#FFFDF8] via-white to-[#FFFBF2] border border-amber-300/60 shadow-[0_24px_64px_rgba(15,23,42,0.28),0_8px_24px_rgba(180,83,9,0.14)] overflow-hidden pointer-events-auto"
              >
                {/* Minimal Top Header */}
                <div className="px-3.5 py-2 border-b border-amber-200/60 bg-gradient-to-r from-[#FFFBEB] via-[#FFFDF7] to-white flex items-center justify-between gap-2 shrink-0">
                  <span className="text-[11px] font-extrabold tracking-wide text-[#92400E] whitespace-nowrap truncate">
                    {pick('Revered Gurudev', 'परम पूज्य गुरुदेव', 'পরম পূজ্য গুরুদেব')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg text-amber-900/70 hover:text-amber-950 hover:bg-amber-100/70 transition-colors cursor-pointer shrink-0"
                    aria-label={pick('Close panel', 'पैनल बंद करें', 'প্যানেল বন্ধ করুন')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Premium Sacred Frame Content */}
                <div className="flex-1 overflow-y-auto px-2.5 pt-2.5 pb-1.5">
                  <GurudevPortraitFrame />
                </div>

                {/* Discreet Admin Lock Footer Only (10-tap secret guard preserved) */}
                <div className="px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] border-t border-amber-200/50 bg-[#FFFDF7] flex items-center justify-end shrink-0">
                  <button
                    type="button"
                    onClick={handleAdminLockClick}
                    className="opacity-30 hover:opacity-70 transition-opacity p-1.5 rounded-lg text-amber-900/80 focus:outline-none cursor-pointer"
                    aria-label="System Lock"
                  >
                    <Lock className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </header>

      {/* =====================================================================
          PC / DESKTOP PERMANENT SIDE PANEL (HIGHER POSITION — GURUDEV & LOCK ONLY)
         ===================================================================== */}
      {pcSidebarOpen && currentRoute !== 'admin' && (
        <aside
          aria-label={pick('Revered Gurudev', 'परम पूज्य गुरुदेव', 'পরম পূজ্য গুরুদেব')}
          className="hidden lg:flex flex-col fixed top-[62px] xl:top-[64px] left-3 xl:left-4 bottom-[calc(env(safe-area-inset-bottom,0px)+12px)] w-[276px] xl:w-[300px] z-30 rounded-2xl bg-gradient-to-b from-[#FFFDF8] via-white to-[#FFFBF2] backdrop-blur-xl border border-amber-300/60 shadow-[0_16px_40px_-10px_rgba(15,23,42,0.16),0_6px_18px_-6px_rgba(180,83,9,0.12)] overflow-hidden pointer-events-auto"
        >
          {/* Minimal Top Header */}
          <div className="px-3.5 py-2 border-b border-amber-200/60 flex items-center justify-between gap-2 bg-gradient-to-r from-[#FFFBEB] via-[#FFFDF7] to-white shrink-0">
            <span className="text-[11px] font-extrabold tracking-wide text-[#92400E] whitespace-nowrap truncate">
              {pick('Revered Gurudev', 'परम पूज्य गुरुदेव', 'পরম পূজ্য গুরুদেব')}
            </span>

            {onTogglePcSidebar && (
              <button
                type="button"
                onClick={onTogglePcSidebar}
                className="p-1 rounded-lg text-amber-900/60 hover:text-amber-950 hover:bg-amber-100/70 transition-colors cursor-pointer shrink-0"
                aria-label={pick('Collapse side panel', 'पैनल छुपाएं', 'প্যানেল লুকান')}
                title={pick('Collapse panel', 'छोटा करें', 'ছোট করুন')}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Premium Sacred Frame Content */}
          <div className="flex-1 overflow-y-auto px-2.5 pt-3 pb-2 flex flex-col justify-start">
            <GurudevPortraitFrame />
          </div>

          {/* Discreet Admin Lock Footer Only (10-tap secret guard preserved) */}
          <div className="px-3 py-2 border-t border-amber-200/50 bg-[#FFFDF7] flex items-center justify-end shrink-0">
            <button
              type="button"
              onClick={handleAdminLockClick}
              className="opacity-30 hover:opacity-70 transition-opacity p-1.5 rounded-lg text-amber-900/80 focus:outline-none cursor-pointer"
              aria-label="System Lock"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      )}
    </>
  );
};
