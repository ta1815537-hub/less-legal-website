import React, { useState, useEffect, useRef } from 'react';
import { PageRoute } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HeaderAnnouncementTicker } from './components/HeaderAnnouncementTicker';
import { TouchGlassGlowEffect } from './components/TouchGlassGlowEffect';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { FloatingSupportButton } from './components/FloatingSupportButton';
import { LanguageProvider } from './context/LanguageContext';
import { CraftsmanToolboxLauncher } from './components/CraftsmanToolboxLauncher';
import { FestivalCelebrationLayer } from './components/FestivalCelebrationLayer';
import { motion } from 'motion/react';
import { useWebsitePlateFlow } from './hooks/useWebsitePlateFlow';
import { adminStorage, SiteAppConfig } from './utils/adminStorage';

// Pages
import { HomePage } from './pages/HomePage';
import { ArticlesPage } from './pages/ArticlesPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { AuthorDetailPage } from './pages/AuthorDetailPage';
import { ToolsDirectoryPage } from './pages/ToolsDirectoryPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { FounderPage } from './pages/FounderPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { CareersPage } from './pages/CareersPage';
import { PremiumPage } from './pages/PremiumPage';
import { DownloadPage } from './pages/DownloadPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { AppPrivacyPolicyPage } from './pages/AppPrivacyPolicyPage';
import { AppDeleteAccountPage } from './pages/AppDeleteAccountPage';
import { AuraPrivacyPolicyPage } from './pages/AuraPrivacyPolicyPage';
import { AuraTermsPage } from './pages/AuraTermsPage';
import { AuraDeleteAccountPage } from './pages/AuraDeleteAccountPage';
import { TermsPage } from './pages/TermsPage';
import { RefundPolicyPage } from './pages/RefundPolicyPage';
import { DisclaimerPage } from './pages/DisclaimerPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { JoinVolunteerPage } from './pages/JoinVolunteerPage';
import { MemberDashboardPage } from './pages/MemberDashboardPage';
import { AdviceChatRoomPage } from './pages/AdviceChatRoomPage';

const parseRouteFromPath = (rawPath: string, rawSearch = ''): { route: PageRoute; params: any } => {
  const normalized = rawPath.replace(/^\/+|\/+$/g, '');
  const path = normalized.toLowerCase();
  if (path.startsWith('articles/')) {
    return { route: 'article-detail', params: { slug: normalized.slice('articles/'.length) } };
  }
  if (path.startsWith('author/')) {
    return { route: 'author', params: { authorSlug: normalized.slice('author/'.length) } };
  }
  if (path === 'aura/privacy-policy') return { route: 'aura-privacy', params: {} };
  if (path === 'aura/terms') return { route: 'aura-terms', params: {} };
  if (path === 'aura/delete-account') return { route: 'aura-delete-account', params: {} };
  if (path === 'articles') return { route: 'articles', params: {} };
  if (path === 'tools') {
    const searchParams = new URLSearchParams(rawSearch);
    const toolSlug = searchParams.get('tool') || undefined;
    return { route: 'tools', params: toolSlug ? { toolSlug } : {} };
  }
  if (path === 'features') return { route: 'features', params: {} };
  if (path === 'founder') return { route: 'founder', params: {} };
  if (path === 'about') return { route: 'about', params: {} };
  if (path === 'contact') return { route: 'contact', params: {} };
  if (path === 'careers') return { route: 'careers', params: {} };
  if (path === 'premium') return { route: 'premium', params: {} };
  if (path === 'download') return { route: 'download', params: {} };
  if (path === 'privacy') return { route: 'privacy', params: {} };
  if (path === 'app-privacy') return { route: 'app-privacy', params: {} };
  if (path === 'app-delete-account' || path === 'app-delete') return { route: 'app-delete-account', params: {} };
  if (path === 'terms') return { route: 'terms', params: {} };
  if (path === 'refund') return { route: 'refund', params: {} };
  if (path === 'disclaimer') return { route: 'disclaimer', params: {} };
  if (path === 'admin') return { route: 'admin', params: {} };
  if (path === 'join' || path === 'volunteer' || path === 'join-volunteer') return { route: 'join', params: {} };
  if (path === 'member-dashboard' || path === 'member') return { route: 'member-dashboard', params: {} };
  if (path === 'advice-chat' || path === 'advice-room' || path === 'advice') return { route: 'advice-chat', params: {} };
  return { route: 'home', params: {} };
};

export const App: React.FC = () => {
  const initialParsed = parseRouteFromPath(window.location.pathname, window.location.search);
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(initialParsed.route);
  const [routeParams, setRouteParams] = useState<any>(initialParsed.params);
  const [isFooterVisible, setIsFooterVisible] = useState(false);
  const [showHomeTicker, setShowHomeTicker] = useState(true);
  const [pcSidebarOpen, setPcSidebarOpen] = useState(true);
  const [toolboxOpenSignal, setToolboxOpenSignal] = useState(0);
  const [siteConfig, setSiteConfig] = useState<SiteAppConfig>(() => adminStorage.getSiteAppConfig());
  const handleOpenToolbox = () => setToolboxOpenSignal((s) => s + 1);
  const lastScrollYRef = useRef(0);
  const scrollDirAccumRef = useRef(0);
  const programmaticScrollUntilRef = useRef(0);
  const routeStackRef = useRef<Array<{ route: PageRoute; params: any }>>([]);

  useWebsitePlateFlow(currentRoute);

  useEffect(() => {
    const unsub = adminStorage.subscribeToSiteAppConfig((cfg) => {
      setSiteConfig(cfg);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (currentRoute !== 'home') {
      setShowHomeTicker(false);
      return;
    }

    lastScrollYRef.current = Math.max(0, window.scrollY || 0);
    scrollDirAccumRef.current = 0;
    setShowHomeTicker(true);

    let rafId = 0;
    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const currentY = Math.max(0, window.scrollY || 0);
        const step = currentY - lastScrollYRef.current;
        lastScrollYRef.current = currentY;

        if (Date.now() < programmaticScrollUntilRef.current) {
          scrollDirAccumRef.current = 0;
          return;
        }

        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        // Ignore bottom rubber-band bounce so ticker never pops back on its own
        if (maxScroll > 20 && currentY >= maxScroll - 4) {
          scrollDirAccumRef.current = 0;
          return;
        }

        if (Math.abs(step) < 1) return;

        // Accumulate deliberate directional movement (22px hysteresis stops jitter & self-pop)
        if ((step > 0 && scrollDirAccumRef.current < 0) || (step < 0 && scrollDirAccumRef.current > 0)) {
          scrollDirAccumRef.current = step;
        } else {
          scrollDirAccumRef.current += step;
        }

        if (scrollDirAccumRef.current >= 22 && currentY > 20) {
          // Scrolling down -> smoothly tuck ticker away under navbar for clean reading
          setShowHomeTicker(false);
          scrollDirAccumRef.current = 0;
        } else if (scrollDirAccumRef.current <= -22 || currentY <= 8) {
          // Scrolling up or back at top -> smoothly reveal ticker below navbar
          setShowHomeTicker(true);
          scrollDirAccumRef.current = 0;
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [currentRoute]);

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRouteFromPath(window.location.pathname, window.location.search);
      setCurrentRoute(parsed.route);
      setRouteParams(parsed.params);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (currentRoute !== 'home') {
      setIsFooterVisible(false);
      return;
    }

    const footerEl = document.getElementById('global-site-footer');
    if (!footerEl || typeof IntersectionObserver === 'undefined') {
      setIsFooterVisible(false);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsFooterVisible(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.03 }
    );

    observer.observe(footerEl);
    return () => observer.disconnect();
  }, [currentRoute]);

  const handleNavigate = (route: PageRoute, params?: any) => {
    if (route !== currentRoute || JSON.stringify(params || {}) !== JSON.stringify(routeParams || {})) {
      routeStackRef.current = [...routeStackRef.current.slice(-15), { route: currentRoute, params: routeParams }];
    }

    setCurrentRoute(route);
    setRouteParams(params || {});

    programmaticScrollUntilRef.current = Date.now() + 700;
    if (params?.scrollTo) {
      setTimeout(() => {
        const el = document.getElementById(params.scrollTo);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    let targetPath = '/';
    if (route === 'article-detail' && params?.slug) {
      targetPath = `/articles/${params.slug}`;
    } else if (route === 'author' && params?.authorSlug) {
      targetPath = `/author/${params.authorSlug}`;
    } else if (route === 'tools' && params?.toolSlug) {
      targetPath = `/tools?tool=${encodeURIComponent(params.toolSlug)}`;
    } else if (route === 'aura-privacy') {
      targetPath = '/aura/privacy-policy';
    } else if (route === 'aura-terms') {
      targetPath = '/aura/terms';
    } else if (route === 'aura-delete-account') {
      targetPath = '/aura/delete-account';
    } else if (route === 'join') {
      targetPath = '/join';
    } else if (route === 'member-dashboard') {
      targetPath = '/member-dashboard';
    } else if (route === 'advice-chat') {
      targetPath = '/advice-chat';
    } else if (route !== 'home') {
      targetPath = `/${route}`;
    }

    try {
      window.history.pushState({}, '', targetPath);
    } catch {}
  };

  const handleFloatingBack = () => {
    // If inside an active tool subview on /tools, return to tools directory first
    if (currentRoute === 'tools' && routeParams?.toolSlug) {
      handleNavigate('tools');
      return;
    }

    const previous = routeStackRef.current.pop();
    if (previous) {
      programmaticScrollUntilRef.current = Date.now() + 700;
      setCurrentRoute(previous.route);
      setRouteParams(previous.params || {});
      window.scrollTo({ top: 0, behavior: 'smooth' });
      let targetPath = '/';
      if (previous.route === 'article-detail' && previous.params?.slug) {
        targetPath = `/articles/${previous.params.slug}`;
      } else if (previous.route === 'author' && previous.params?.authorSlug) {
        targetPath = `/author/${previous.params.authorSlug}`;
      } else if (previous.route === 'tools' && previous.params?.toolSlug) {
        targetPath = `/tools?tool=${encodeURIComponent(previous.params.toolSlug)}`;
      } else if (previous.route === 'aura-privacy') {
        targetPath = '/aura/privacy-policy';
      } else if (previous.route === 'aura-terms') {
        targetPath = '/aura/terms';
      } else if (previous.route === 'aura-delete-account') {
        targetPath = '/aura/delete-account';
      } else if (previous.route === 'join') {
        targetPath = '/join';
      } else if (previous.route === 'member-dashboard') {
        targetPath = '/member-dashboard';
      } else if (previous.route === 'advice-chat') {
        targetPath = '/advice-chat';
      } else if (previous.route !== 'home') {
        targetPath = `/${previous.route}`;
      }
      try {
        window.history.pushState({}, '', targetPath);
      } catch {}
      return;
    }

    // Fallback sensible parent route
    if (currentRoute === 'article-detail' || currentRoute === 'author') {
      handleNavigate('articles');
    } else {
      handleNavigate('home');
    }
  };

  const renderPage = () => {
    switch (currentRoute) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} onOpenToolbox={handleOpenToolbox} />;
      case 'articles':
        return <ArticlesPage onNavigate={handleNavigate} />;
      case 'article-detail':
        return <ArticleDetailPage onNavigate={handleNavigate} slug={routeParams?.slug} />;
      case 'author':
        return <AuthorDetailPage authorSlug={routeParams?.authorSlug || 'anurag-gurauli'} onNavigate={handleNavigate} />;
      case 'tools':
        return (
          <ToolsDirectoryPage
            onNavigate={handleNavigate}
            initialToolSlug={routeParams?.toolSlug}
            onToolChange={(slug) => setRouteParams(slug ? { toolSlug: slug } : {})}
          />
        );
      case 'features':
        return <FeaturesPage onNavigate={handleNavigate} />;
      case 'founder':
        return <FounderPage onNavigate={handleNavigate} />;
      case 'about':
        return <AboutPage onNavigate={handleNavigate} />;
      case 'contact':
        return <ContactPage onNavigate={handleNavigate} />;
      case 'careers':
        return <CareersPage onNavigate={handleNavigate} />;
      case 'premium':
        return <PremiumPage onNavigate={handleNavigate} />;
      case 'download':
        return <DownloadPage onNavigate={handleNavigate} initialApp={routeParams?.app} />;
      case 'privacy':
        return <PrivacyPolicyPage onNavigate={handleNavigate} />;
      case 'app-privacy':
        return <AppPrivacyPolicyPage onNavigate={handleNavigate} />;
      case 'app-delete-account':
      case 'app-delete':
        return <AppDeleteAccountPage onNavigate={handleNavigate} />;
      case 'aura-privacy':
        return <AuraPrivacyPolicyPage onNavigate={handleNavigate} />;
      case 'aura-terms':
        return <AuraTermsPage onNavigate={handleNavigate} />;
      case 'aura-delete-account':
        return <AuraDeleteAccountPage onNavigate={handleNavigate} />;
      case 'terms':
        return <TermsPage onNavigate={handleNavigate} />;
      case 'refund':
        return <RefundPolicyPage onNavigate={handleNavigate} />;
      case 'disclaimer':
        return <DisclaimerPage onNavigate={handleNavigate} />;
      case 'admin':
        return <AdminDashboardPage onNavigate={handleNavigate} />;
      case 'join':
        return <JoinVolunteerPage onNavigate={handleNavigate} initialOption={routeParams?.option} />;
      case 'member-dashboard':
        return <MemberDashboardPage onNavigate={handleNavigate} welcomeMode={routeParams?.welcomeMode} />;
      case 'advice-chat':
        return <AdviceChatRoomPage onNavigate={handleNavigate} onBack={handleFloatingBack} />;
      default:
        return <HomePage onNavigate={handleNavigate} />;
    }
  };

  const isHome = currentRoute === 'home';
  const isAdviceChat = currentRoute === 'advice-chat';
  const isAdmin = currentRoute === 'admin';
  const hideFloatingControls = isAdviceChat || isAdmin || currentRoute === 'article-detail';
  const hasPcSidebar = pcSidebarOpen && !isAdviceChat && !isAdmin;
  const pcSidebarOffsetClass = hasPcSidebar ? 'lg:pl-[264px] xl:pl-[284px]' : '';
  const hasActiveTickerText = Boolean(
    (siteConfig.announcementTextEn || siteConfig.announcementTextHi || '').trim()
  );
  const isTickerEnabled = Boolean(siteConfig.announcementActive) && hasActiveTickerText;

  return (
    <LanguageProvider>
      <div className="min-h-screen bg-[#F7F9FB] text-[#111827] flex flex-col relative selection:bg-[#1DB96E]/20 selection:text-[#065F46]">
        {/* Interactive Finger Touch / Pointer Glowing Ripple Effect */}
        <TouchGlassGlowEffect />

        {/* Live Admin-Controlled Festival Celebration Theme & Flying Decorations */}
        <FestivalCelebrationLayer />

        {/* Always-Mounted Craftsman Utility Toolbox Portal (Launched from 3-Line Panel or Homepage Hub) */}
        <CraftsmanToolboxLauncher variant="stage-only" openSignal={toolboxOpenSignal} />

        {/* Navigation Bar + PC Docked Side Panel (Hidden in Full-Screen Advice Chat Room) */}
        {!isAdviceChat && (
          <Navbar
            currentRoute={currentRoute}
            onNavigate={handleNavigate}
            pcSidebarOpen={pcSidebarOpen}
            onTogglePcSidebar={() => setPcSidebarOpen((v) => !v)}
            onOpenToolbox={handleOpenToolbox}
            showHomeHeaderOptions={isHome && showHomeTicker}
          />
        )}

        {/* Announcement Ticker ONLY on Homepage when enabled in Admin: Fixed GPU Layer Below Navbar */}
        {isHome && isTickerEnabled && (
          <motion.div
            initial={false}
            animate={{
              y: showHomeTicker ? 0 : -110,
              opacity: showHomeTicker ? 1 : 0,
            }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden={!showHomeTicker}
            className={`fixed top-[152px] sm:top-[128px] lg:top-[84px] left-0 right-0 z-40 will-change-transform transition-[padding] duration-300 ${pcSidebarOffsetClass} ${
              showHomeTicker ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <HeaderAnnouncementTicker onNavigate={handleNavigate} />
          </motion.div>
        )}

        {/* Main Content Viewport (Auto-adjusts top space smoothly when Admin disables Announcement Ticker) */}
        <main
          className={
            isAdviceChat
              ? 'flex-1 h-[100dvh] overflow-hidden'
              : isAdmin
                ? 'flex-1 pt-[64px] sm:pt-[70px] transition-[padding] duration-300'
                : isHome
                  ? isTickerEnabled
                    ? `flex-1 pt-[208px] sm:pt-[182px] lg:pt-[136px] transition-[padding] duration-300 ${pcSidebarOffsetClass}`
                    : `flex-1 pt-[150px] sm:pt-[126px] lg:pt-[80px] transition-[padding] duration-300 ${pcSidebarOffsetClass}`
                  : `flex-1 pt-[76px] sm:pt-[82px] lg:pt-[80px] transition-[padding] duration-300 ${pcSidebarOffsetClass}`
          }
        >
          {renderPage()}
        </main>

        {/* Global Footer (Visible ONLY on Homepage; Hidden on All Inner Pages for Full-Detail View) */}
        {isHome && (
          <div className={`transition-[padding] duration-300 ${pcSidebarOffsetClass}`}>
            <Footer onNavigate={handleNavigate} />
          </div>
        )}

        {/* Realistic Floating WhatsApp Support Button (Hidden in Advice Chat, Admin, Article Detail & Footer Area) */}
        {!hideFloatingControls && (
          <FloatingSupportButton onNavigate={handleNavigate} visible={!isFooterVisible} />
        )}

        {/* Animated Auto-hiding Go To Top Floating Button (Hidden on Home, Article Reading & Advice Chat) */}
        {!isAdviceChat && currentRoute !== 'article-detail' && currentRoute !== 'home' && <ScrollToTopButton />}
      </div>
    </LanguageProvider>
  );
};
