import React, { useState, useEffect, useRef } from 'react';
import { PageRoute } from '../types';
import {
  ChevronLeft,
  ChevronRight,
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
  Smartphone,
  ShieldCheck,
} from './icons/XmlIcons';
import { LTLogo } from './LTLogo';
import { HeaderSmartSearch } from './HeaderSmartSearch';
import { CraftsmanToolboxLauncher } from './CraftsmanToolboxLauncher';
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
  onOpenToolbox,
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

  // Exclude options already surfaced on Home header / footer so nothing repeats inside 3-line panel
  const PANEL_EXCLUDED_ROUTES = new Set<PageRoute>(['tools', 'join', 'founder', 'about', 'contact']);

  const panelNavLinks: { label: string; route: PageRoute; icon: React.ReactNode; accent?: string }[] = [
    ...desktopNavLinks.filter((item) => !PANEL_EXCLUDED_ROUTES.has(item.route)),
    { label: pick('Android Apps', 'एंड्रॉयड ऐप्स', 'অ্যান্ড্রয়েড অ্যাপ'), route: 'download', icon: <Smartphone className="w-3.5 h-3.5 shrink-0" /> },
    { label: pick('Member Portal', 'मेंबर डैशबोर्ड', 'মেম্বার পোর্টাল'), route: 'member-dashboard', icon: <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> },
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

        {/* Mobile & Tablet 3-Line Navigation Drawer (Includes Moved Craftsman Utility Toolbox) */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-xs cursor-pointer pointer-events-auto lg:hidden"
                onClick={() => setMobileMenuOpen(false)}
              />

              <motion.div
                id="mobile-nav-drawer"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="lg:hidden absolute top-full left-3 right-3 sm:left-6 sm:right-auto sm:w-80 mt-2 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-white border border-slate-200/90 shadow-[0_24px_60px_rgba(15,23,42,0.16)] space-y-2 z-50 max-h-[calc(100dvh-76px)] overflow-y-auto pointer-events-auto"
              >
                {/* Moved Craftsman Utility Toolbox Inside 3-Line Drawer */}
                <CraftsmanToolboxLauncher
                  variant="panel"
                  onRequestOpen={() => {
                    setMobileMenuOpen(false);
                    onOpenToolbox?.();
                  }}
                />

                <div className="flex flex-col space-y-0.5">
                  {panelNavLinks.map((link) => {
                    const isActive =
                      currentRoute === link.route ||
                      (link.route === 'articles' && (currentRoute === 'article-detail' || currentRoute === 'author'));
                    return (
                      <button
                        key={link.route}
                        onClick={() => handleNavClick(link.route)}
                        className={`w-full py-1.5 px-2.5 rounded-xl text-left text-xs sm:text-[13px] font-semibold flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-[#ECFDF5] text-[#16A34A] font-bold border border-emerald-200'
                            : 'text-[#334155] hover:bg-slate-50 hover:text-[#111827]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 whitespace-nowrap">
                          <span className={`w-6 h-6 rounded-lg inline-flex items-center justify-center ${
                            isActive ? 'bg-[#1DB96E]/15 text-[#16A34A]' : 'bg-slate-100 text-[#64748B]'
                          }`}>
                            {link.icon}
                          </span>
                          <span>{link.label}</span>
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>

                {/* Single-line 3-Language Selector inside Drawer */}
                <div className="pt-1.5 border-t border-slate-100 space-y-1.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {LANGUAGE_OPTIONS.map((opt) => {
                      const active = language === opt.code;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          onClick={() => handleSelectLanguage(opt.code)}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors border ${
                            active
                              ? 'bg-[#1DB96E] text-white border-[#1DB96E]'
                              : 'bg-[#F8FAFC] hover:bg-emerald-50 border-slate-200 text-[#111827]'
                          }`}
                        >
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Discreet secret Admin Lock Icon: requires 10 consecutive clicks */}
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[10px] font-mono font-medium text-slate-400 select-none">
                      Secure
                    </span>
                    <button
                      type="button"
                      onClick={handleAdminLockClick}
                      className="opacity-25 hover:opacity-60 transition-opacity p-1 rounded-lg text-slate-500 focus:outline-none cursor-pointer"
                      aria-label="System Lock"
                    >
                      <Lock className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>

      {/* =====================================================================
          PC / DESKTOP PERMANENT SIDE 3-LINE PANEL (VISIBLE SIDEBAR ON PC)
         ===================================================================== */}
      {pcSidebarOpen && currentRoute !== 'admin' && (
        <aside
          aria-label={pick('Desktop Quick Navigation Panel', 'डेस्कटॉप त्वरित नेविगेशन पैनल', 'ডেস্কটপ কুইক নেভিগেশন প্যানেল')}
          className="hidden lg:flex flex-col fixed top-[72px] left-3 xl:left-5 bottom-3 w-[244px] xl:w-[264px] z-30 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-[0_14px_36px_-10px_rgba(15,23,42,0.12),0_4px_14px_-4px_rgba(29,185,110,0.08)] overflow-hidden pointer-events-auto"
        >
          {/* Side Panel Top Header */}
          <div className="px-3.5 py-2.5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-[#ECFDF5]/70 via-white to-white shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-[#1DB96E] shadow-[0_0_8px_rgba(29,185,110,0.65)] shrink-0" />
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#065F46] truncate">
                {pick('Control Panel', 'त्वरित पैनल', 'কুইক প্যানেল')}
              </span>
            </div>

            {onTogglePcSidebar && (
              <button
                type="button"
                onClick={onTogglePcSidebar}
                className="p-1 rounded-lg text-slate-400 hover:text-[#16A34A] hover:bg-emerald-50 transition-colors cursor-pointer"
                aria-label={pick('Collapse side panel', 'पैनल छुपाएं', 'প্যানেল লুকান')}
                title={pick('Collapse panel', 'छोटा करें', 'ছোট করুন')}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Scrollable Body: Moved Utility Toolbox + Full XML-Icon Navigation */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
            {/* Moved Craftsman Utility Toolbox Inside PC Side Panel */}
            <CraftsmanToolboxLauncher
              variant="panel"
              onRequestOpen={onOpenToolbox}
            />

            <div className="space-y-1">
              {panelNavLinks.map((link) => {
                const isActive =
                  currentRoute === link.route ||
                  (link.route === 'articles' && (currentRoute === 'article-detail' || currentRoute === 'author'));
                return (
                  <button
                    key={link.route}
                    type="button"
                    onClick={() => handleNavClick(link.route)}
                    className={`w-full py-2 px-2.5 rounded-xl text-left text-[12.5px] font-semibold flex items-center justify-between transition-all cursor-pointer whitespace-nowrap group ${
                      isActive
                        ? 'bg-gradient-to-r from-[#ECFDF5] to-[#F0FDF4] text-[#065F46] font-bold border border-emerald-200/90 shadow-[0_3px_10px_-3px_rgba(29,185,110,0.2)]'
                        : 'text-[#334155] hover:bg-slate-50/95 hover:text-[#111827] border border-transparent hover:border-slate-200/70'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <span className={`w-6 h-6 rounded-lg inline-flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? 'bg-[#1DB96E] text-white shadow-xs'
                          : 'bg-[#F8FAFC] group-hover:bg-[#ECFDF5] text-[#64748B] group-hover:text-[#16A34A] border border-slate-200/80'
                      }`}>
                        {link.icon}
                      </span>
                      <span className="truncate">{link.label}</span>
                    </span>
                    <ChevronRight className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                      isActive ? 'text-[#16A34A]' : 'text-slate-300 group-hover:text-[#1DB96E] group-hover:translate-x-0.5'
                    }`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sticky Bottom Language Bar & Secure Lock */}
          <div className="px-3 py-2.5 border-t border-slate-100 bg-[#F8FAFC]/85 space-y-2 shrink-0">
            <div className="grid grid-cols-3 gap-1">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => handleSelectLanguage(opt.code)}
                    className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center cursor-pointer whitespace-nowrap transition-colors border ${
                      active
                        ? 'bg-[#1DB96E] text-white border-[#1DB96E] shadow-xs'
                        : 'bg-white hover:bg-emerald-50 border-slate-200 text-[#111827]'
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] font-mono font-medium text-slate-400 select-none">
                Secure
              </span>
              <button
                type="button"
                onClick={handleAdminLockClick}
                className="opacity-25 hover:opacity-60 transition-opacity p-1 rounded-lg text-slate-500 focus:outline-none cursor-pointer"
                aria-label="System Lock"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
};
