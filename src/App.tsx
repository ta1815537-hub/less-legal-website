import React, { useState, useEffect } from 'react';
import { PageRoute } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HeaderAnnouncementTicker } from './components/HeaderAnnouncementTicker';
import { TouchGlassGlowEffect } from './components/TouchGlassGlowEffect';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { LanguageProvider } from './context/LanguageContext';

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
  return { route: 'home', params: {} };
};

export const App: React.FC = () => {
  const initialParsed = parseRouteFromPath(window.location.pathname, window.location.search);
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(initialParsed.route);
  const [routeParams, setRouteParams] = useState<any>(initialParsed.params);

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRouteFromPath(window.location.pathname, window.location.search);
      setCurrentRoute(parsed.route);
      setRouteParams(parsed.params);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (route: PageRoute, params?: any) => {
    setCurrentRoute(route);
    setRouteParams(params || {});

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
    } else if (route !== 'home') {
      targetPath = `/${route}`;
    }

    try {
      window.history.pushState({}, '', targetPath);
    } catch {}
  };

  const renderPage = () => {
    switch (currentRoute) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} />;
      case 'articles':
        return <ArticlesPage onNavigate={handleNavigate} />;
      case 'article-detail':
        return <ArticleDetailPage onNavigate={handleNavigate} slug={routeParams?.slug} />;
      case 'author':
        return <AuthorDetailPage authorSlug={routeParams?.authorSlug || 'anurag-gurauli'} onNavigate={handleNavigate} />;
      case 'tools':
        return <ToolsDirectoryPage onNavigate={handleNavigate} initialToolSlug={routeParams?.toolSlug} />;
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
      default:
        return <HomePage onNavigate={handleNavigate} />;
    }
  };

  return (
    <LanguageProvider>
      <div className="min-h-screen bg-[#F7F9FB] text-[#111827] flex flex-col relative selection:bg-[#1DB96E]/20 selection:text-[#065F46]">
        
        {/* Interactive Finger Touch / Pointer Glowing Ripple Effect */}
        <TouchGlassGlowEffect />

        {/* Navigation Bar */}
        <Navbar currentRoute={currentRoute} onNavigate={handleNavigate} />

        {/* Main Content Viewport */}
        <main className="flex-1 pt-[66px] sm:pt-[74px]">
          <HeaderAnnouncementTicker onNavigate={handleNavigate} />
          {renderPage()}
        </main>

        {/* Global Footer */}
        <Footer onNavigate={handleNavigate} />

        {/* Animated Auto-hiding Go To Top Floating Button */}
        <ScrollToTopButton />
      </div>
    </LanguageProvider>
  );
};
