import React, { useState, useEffect, useMemo, useRef } from 'react';
import { PageRoute, ArticleSummary } from '../types';
import {
  Search,
  X,
  Clock,
  ArrowUpRight,
  Home,
  BookOpen,
  Wrench,
  UserCheck,
  Info,
  Mail,
  ShieldCheck,
  Smartphone,
  Crown,
  Download,
  FileText,
  MessageSquare,
  Briefcase,
  Scale,
  Trash2,
  CornerDownRight,
} from './icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import { TOOLS_REGISTRY } from '../tools/toolRegistry';
import { articleService } from '../services/articleService';
import { adminStorage, UserStory } from '../utils/adminStorage';

export interface SearchNavigateParams {
  slug?: string;
  authorSlug?: string;
  toolSlug?: string;
  app?: 'less-legal' | 'aura';
  scrollTo?: string;
}

interface HeaderSmartSearchProps {
  onNavigate: (route: PageRoute, params?: SearchNavigateParams) => void;
  variant: 'desktop' | 'mobile-panel';
  autoFocus?: boolean;
  onClose?: () => void;
}

type SearchKind = 'page' | 'tool' | 'article' | 'opinion' | 'app' | 'legal';

interface SearchIndexItem {
  id: string;
  kind: SearchKind;
  title: string;
  titleHi: string;
  subtitle: string;
  subtitleHi: string;
  tags: string[];
  route: PageRoute;
  params?: SearchNavigateParams;
}

const RECENT_SEARCHES_KEY = 'lc_header_smart_recent_v1';

const STATIC_SEARCH_ITEMS: SearchIndexItem[] = [
  {
    id: 'page-home',
    kind: 'page',
    title: 'Home Dashboard & Highlights',
    titleHi: 'होम पेज और मुख्य हाइलाइट्स',
    subtitle: 'Featured apps, announcements & citizen stories',
    subtitleHi: 'मुख्य ऐप्स, घोषणाएं और नागरिक अनुभव',
    tags: ['home', 'main', 'dashboard', 'banner', 'promotion', 'less creation', 'होम', 'मुख्य'],
    route: 'home',
  },
  {
    id: 'page-less-legal',
    kind: 'app',
    title: 'Less Legal App — Download & Features',
    titleHi: 'लेस लीगल ऐप — डाउनलोड व सभी फीचर्स',
    subtitle: 'Bahi Khata, BNS Converter, Poster Hub, Case Diary, Offline Hindi',
    subtitleHi: 'बही खाता, BNS कन्वर्टर, पोस्टर हब, केस डायरी, ऑफलाइन हिंदी',
    tags: ['less legal', 'app', 'apk', 'play store', 'android', 'bahi khata', 'bns', 'poster hub', 'case diary', 'helpline', 'etiquette', 'glossary', 'डाउनलोड', 'ऐप'],
    route: 'download',
    params: { app: 'less-legal' },
  },
  {
    id: 'page-aura',
    kind: 'app',
    title: 'AURA (Aug Pro) App — Focus & Screen Time Blocker',
    titleHi: 'AURA ऐप — फोकस और स्क्रीन टाइम कंट्रोल',
    subtitle: 'Digital wellbeing, app blocker, study schedules & focus timer',
    subtitleHi: 'डिजिटल वेलबीइंग, ऐप ब्लॉकर, स्टडी शेड्यूल और फोकस टाइमर',
    tags: ['aura', 'aurablock', 'aug pro', 'focus', 'screen time', 'blocker', 'study', 'alarm', 'app', 'ओरा'],
    route: 'download',
    params: { app: 'aura' },
  },
  {
    id: 'page-premium',
    kind: 'app',
    title: '₹99 Lifetime Pass — Less Legal Pro Membership',
    titleHi: '₹99 लाइफटाइम पास — लेस लीगल प्रो मेंबरशिप',
    subtitle: 'One-time ₹99 pass inside Less Legal app via Razorpay',
    subtitleHi: 'लेस लीगल ऐप के अंदर एक बार ₹99 में लाइफटाइम पास',
    tags: ['99', '₹99', 'lifetime', 'pass', 'premium', 'pro', 'membership', 'claim', 'offer', 'razorpay', 'payment', 'पास', 'लाइफटाइम'],
    route: 'premium',
  },
  {
    id: 'page-features',
    kind: 'app',
    title: 'App Feature Directory & Utility Showcase',
    titleHi: 'ऐप फीचर डायरेक्टरी व यूटिलिटी शोकेस',
    subtitle: 'Detailed breakdown of Less Legal workflows and utilities',
    subtitleHi: 'लेस लीगल के सभी फीचर्स और टूल्स की जानकारी',
    tags: ['features', 'capabilities', 'tools list', 'bahi khata', 'bns', 'case', 'फीचर्स', 'विशेषताएं'],
    route: 'features',
  },
  {
    id: 'page-articles',
    kind: 'page',
    title: 'All Guides & Cyber Safety Articles',
    titleHi: 'सभी लेख व साइबर सुरक्षा गाइड',
    subtitle: '1930 helpline, digital arrest protection & practical legal guides',
    subtitleHi: '1930 हेल्पलाइन, डिजिटल अरेस्ट बचाव व व्यावहारिक गाइड',
    tags: ['articles', 'blog', 'guides', 'cyber', 'safety', '1930', 'digital arrest', 'scam', 'fraud', 'upi', 'police', 'लेख', 'गाइड', 'साइबर'],
    route: 'articles',
  },
  {
    id: 'page-tools',
    kind: 'page',
    title: '29+ On-Device Local Tools Directory',
    titleHi: '29+ ऑन-डिवाइस सुरक्षित टूल्स डायरेक्टरी',
    subtitle: 'PDF, Image, GST, EMI, Bigha Land Converter & QR — 100% private',
    subtitleHi: 'PDF, इमेज, GST, EMI, बीघा जमीन कन्वर्टर व QR — 100% सुरक्षित',
    tags: ['tools', 'utilities', 'pdf', 'image', 'calculator', 'qr', 'converter', 'offline', 'local', 'टूल्स', 'यूटिलिटी'],
    route: 'tools',
  },
  {
    id: 'page-opinions',
    kind: 'opinion',
    title: 'Citizen Stories & Public Opinions',
    titleHi: 'नागरिक अनुभव और पब्लिक राय',
    subtitle: 'Read real citizen feedback or share your own opinion',
    subtitleHi: 'लोगों की राय पढ़ें या अपना अनुभव साझा करें',
    tags: ['opinion', 'opinions', 'citizen', 'story', 'stories', 'review', 'reviews', 'feedback', 'voice', 'community', 'राय', 'अनुभव', 'प्रतिक्रिया'],
    route: 'home',
    params: { scrollTo: 'community-voices' },
  },
  {
    id: 'page-founder',
    kind: 'page',
    title: 'Founder — Anurag Gurauli',
    titleHi: 'संस्थापक — अनुराग गुरौली',
    subtitle: 'Story, vision & background behind Less Creation',
    subtitleHi: 'लेस क्रिएशन के संस्थापक का परिचय और विज़न',
    tags: ['founder', 'anurag', 'gurauli', 'owner', 'creator', 'ceo', 'developer', 'संस्थापक', 'अनुराग'],
    route: 'founder',
  },
  {
    id: 'page-about',
    kind: 'page',
    title: 'About Less Creation',
    titleHi: 'लेस क्रिएशन के बारे में',
    subtitle: 'Mission: Technology that makes difficult things simple',
    subtitleHi: 'मिशन: मुश्किल कामों को आसान बनाने वाली तकनीक',
    tags: ['about', 'mission', 'company', 'less creation', 'परिचय', 'बारे में'],
    route: 'about',
  },
  {
    id: 'page-advice-chat',
    kind: 'page',
    title: 'Advice Chat Room — Live 1-on-1 Guidance',
    titleHi: 'सलाह चैट रूम — लाइव सहायता डेस्क',
    subtitle: 'Verified Google login · Direct chat with Less Creation team',
    subtitleHi: 'सत्यापित Google लॉगिन · लेस क्रिएशन टीम से सीधी सलाह',
    tags: ['advice', 'chat', 'room', 'live', 'salah', 'guidance', 'cyber', 'help', '1930', 'सलाह', 'चैट', 'পরামর্শ'],
    route: 'advice-chat',
  },
  {
    id: 'page-contact',
    kind: 'page',
    title: 'Contact & Support (support@lesscreation.com)',
    titleHi: 'संपर्क एवं सहायता (support@lesscreation.com)',
    subtitle: 'Direct helpdesk, feedback & partnership inquiries',
    subtitleHi: 'सहायता, सुझाव और संपर्क के लिए लिखें',
    tags: ['contact', 'support', 'email', 'help', 'helpdesk', 'ticket', 'संपर्क', 'सहायता'],
    route: 'contact',
  },
  {
    id: 'page-careers',
    kind: 'page',
    title: 'Careers & Open Hiring Roles',
    titleHi: 'करियर व नियुक्ति (Careers)',
    subtitle: 'Join Less Creation team or submit application',
    subtitleHi: 'लेस क्रिएशन टीम से जुड़ें या आवेदन करें',
    tags: ['careers', 'jobs', 'hiring', 'intern', 'apply', 'work', 'करियर', 'नौकरी'],
    route: 'careers',
  },
  {
    id: 'legal-refund',
    kind: 'legal',
    title: 'Refund & Cancellation Policy (₹99 App Pass)',
    titleHi: 'रिफंड व रद्दीकरण नीति (₹99 ऐप पास)',
    subtitle: 'Clarification on ₹99 Less Legal app payment & refund eligibility',
    subtitleHi: '₹99 पेमेंट और रिफंड की पूरी जानकारी',
    tags: ['refund', 'cancel', 'cancellation', '99', 'payment', 'money back', 'razorpay', 'रिफंड', 'वापसी'],
    route: 'refund',
  },
  {
    id: 'legal-privacy',
    kind: 'legal',
    title: 'Website Privacy Policy',
    titleHi: 'वेबसाइट गोपनीयता नीति',
    subtitle: 'Zero-upload privacy standards for Less Creation website',
    subtitleHi: 'वेबसाइट और ऑन-डिवाइस टूल्स की प्राइवेसी नीति',
    tags: ['privacy', 'policy', 'website privacy', 'data', 'gdpr', 'गोपनीयता', 'प्राइवेसी'],
    route: 'privacy',
  },
  {
    id: 'legal-app-privacy',
    kind: 'legal',
    title: 'Less Legal App Privacy Policy',
    titleHi: 'लेस लीगल ऐप गोपनीयता नीति',
    subtitle: 'Data safety & permissions for Less Legal Android app',
    subtitleHi: 'लेस लीगल एंड्रॉयड ऐप की डेटा सुरक्षा नीति',
    tags: ['app privacy', 'less legal privacy', 'permissions', 'android privacy'],
    route: 'app-privacy',
  },
  {
    id: 'legal-terms',
    kind: 'legal',
    title: 'Terms & Conditions of Service',
    titleHi: 'सेवा की नियम और शर्तें',
    subtitle: 'Usage rules & guidelines for website and services',
    subtitleHi: 'वेबसाइट और सेवाओं के उपयोग की शर्तें',
    tags: ['terms', 'conditions', 'tos', 'rules', 'agreement', 'शर्तें'],
    route: 'terms',
  },
  {
    id: 'legal-disclaimer',
    kind: 'legal',
    title: 'Legal & Informational Disclaimer',
    titleHi: 'विधिक व सूचनात्मक अस्वीकरण',
    subtitle: 'Important scope and non-advisory clarification',
    subtitleHi: 'आवश्यक स्पष्टीकरण और अस्वीकरण',
    tags: ['disclaimer', 'notice', 'legal notice', 'अस्वीकरण'],
    route: 'disclaimer',
  },
  {
    id: 'legal-app-delete',
    kind: 'legal',
    title: 'Less Legal — Delete Account & Data',
    titleHi: 'लेस लीगल — खाता व डेटा डिलीट करें',
    subtitle: 'Request permanent account deletion for Less Legal',
    subtitleHi: 'लेस लीगल ऐप अकाउंट और डेटा हटाने की प्रक्रिया',
    tags: ['delete', 'account delete', 'remove data', 'less legal delete', 'डिलीट'],
    route: 'app-delete-account',
  },
  {
    id: 'legal-aura-privacy',
    kind: 'legal',
    title: 'AURA Privacy Policy (com.aurablock)',
    titleHi: 'AURA ऐप गोपनीयता नीति',
    subtitle: 'Google Play policy for AURA digital wellbeing app',
    subtitleHi: 'AURA ऐप की आधिकारिक प्राइवेसी पॉलिसी',
    tags: ['aura privacy', 'com.aurablock', 'aurablock', 'aura policy'],
    route: 'aura-privacy',
  },
  {
    id: 'legal-aura-terms',
    kind: 'legal',
    title: 'AURA Terms & Conditions',
    titleHi: 'AURA नियम और शर्तें',
    subtitle: 'Service terms for AURA focus & blocker app',
    subtitleHi: 'AURA ऐप की सेवा शर्तें',
    tags: ['aura terms', 'aura rules', 'com.aurablock terms'],
    route: 'aura-terms',
  },
  {
    id: 'legal-aura-delete',
    kind: 'legal',
    title: 'AURA Account & Data Deletion',
    titleHi: 'AURA खाता और डेटा डिलीट अनुरोध',
    subtitle: 'Delete AURA account & synced data permanently',
    subtitleHi: 'AURA ऐप का खाता व डेटा हमेशा के लिए हटाएं',
    tags: ['aura delete', 'delete aura', 'aura account removal', 'com.aurablock delete'],
    route: 'aura-delete-account',
  },
];

const QUICK_HINT_TAGS = [
  { label: 'Less Legal', labelHi: 'लेस लीगल', query: 'less legal' },
  { label: 'AURA', labelHi: 'AURA ऐप', query: 'aura' },
  { label: '₹99 Pass', labelHi: '₹99 पास', query: '99' },
  { label: 'PDF Tools', labelHi: 'PDF टूल्स', query: 'pdf' },
  { label: 'Bigha / Land', labelHi: 'बीघा / जमीन', query: 'bigha' },
  { label: 'GST / EMI', labelHi: 'GST / EMI', query: 'gst emi' },
  { label: 'Opinions', labelHi: 'नागरिक राय', query: 'opinion' },
  { label: 'Refund Policy', labelHi: 'रिफंड नीति', query: 'refund' },
];

const scoreCandidate = (queryRaw: string, item: SearchIndexItem): number => {
  const q = queryRaw.trim().toLowerCase();
  if (!q) return 0;

  const title = item.title.toLowerCase();
  const titleHi = item.titleHi.toLowerCase();
  const subtitle = item.subtitle.toLowerCase();
  const subtitleHi = item.subtitleHi.toLowerCase();
  const tagsJoined = item.tags.join(' ').toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);

  let score = 0;

  // Direct prefix boost (instant YouTube-style completion)
  if (title.startsWith(q) || titleHi.startsWith(q)) score += 140;
  else if (item.tags.some(t => t.toLowerCase().startsWith(q))) score += 120;
  else if (title.includes(` ${q}`) || titleHi.includes(` ${q}`)) score += 105;
  else if (title.includes(q) || titleHi.includes(q)) score += 90;

  // Token-by-token matching (supports hints in any order, e.g., "pdf small", "99 ref", "bigha ac")
  let matchedTokens = 0;
  for (const tok of tokens) {
    if (title.includes(tok) || titleHi.includes(tok)) {
      matchedTokens++;
      score += 35;
    } else if (item.tags.some(t => t.toLowerCase().includes(tok))) {
      matchedTokens++;
      score += 28;
    } else if (subtitle.includes(tok) || subtitleHi.includes(tok) || tagsJoined.includes(tok)) {
      matchedTokens++;
      score += 18;
    }
  }

  if (tokens.length > 1 && matchedTokens === tokens.length) {
    score += 45;
  }

  // Fuzzy character-sequence match when user writes abbreviated hints like "lgl", "df", "aur"
  if (score === 0 && q.length >= 2 && q.length <= 12) {
    const compactTarget = `${title} ${tagsJoined}`;
    let qi = 0;
    for (let i = 0; i < compactTarget.length && qi < q.length; i++) {
      if (compactTarget[i] === q[qi]) qi++;
    }
    if (qi === q.length) {
      score += 24;
    }
  }

  return score;
};

const renderHighlightedTitle = (text: string, query: string) => {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-emerald-100 text-[#065F46] font-extrabold rounded px-0.5">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
};

export const HeaderSmartSearch: React.FC<HeaderSmartSearchProps> = ({
  onNavigate,
  variant,
  autoFocus = false,
  onClose,
}) => {
  const { language, pick } = useLanguage();
  const isHindi = language === 'hi';
  const isBengali = language === 'bn';

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(variant === 'mobile-panel');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [stories, setStories] = useState<UserStory[]>(() => adminStorage.getApprovedUserStories());
  const [recentQueries, setRecentQueries] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync live Firestore articles & approved citizen stories once
  useEffect(() => {
    const unsubArticles = articleService.subscribeToPublicSummaries((list) => {
      setArticles(list);
    });
    const unsubStories = adminStorage.listenUserStories((all) => {
      const approved = all.filter((s) => s.status === 'approved');
      setStories(approved.length > 0 ? approved : adminStorage.getApprovedUserStories());
    });
    return () => {
      unsubArticles();
      unsubStories();
    };
  }, []);

  useEffect(() => {
    if (autoFocus) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [autoFocus]);

  // Press `/` shortcut anywhere outside inputs to focus desktop search
  useEffect(() => {
    if (variant !== 'desktop') return;
    const handleGlobalKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      const isEditable = tag === 'input' || tag === 'textarea' || (e.target as HTMLElement)?.isContentEditable;
      if (!isEditable && e.key === '/') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [variant]);

  // Outside click closes dropdown on desktop
  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        if (variant === 'desktop') setIsOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside, { passive: true });
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [isOpen, variant]);

  // Build unified search index across pages, tools, live articles, and live citizen opinions
  const searchIndex = useMemo<SearchIndexItem[]>(() => {
    const toolItems: SearchIndexItem[] = TOOLS_REGISTRY.map((t) => ({
      id: `tool-${t.id}`,
      kind: 'tool',
      title: t.name,
      titleHi: t.nameHi || t.name,
      subtitle: `${t.categoryLabel} • ${t.description}`,
      subtitleHi: `${t.categoryLabelHi || t.categoryLabel} • ${t.descriptionHi || t.description}`,
      tags: [...t.tags, t.slug, t.category, t.categoryLabel, t.categoryLabelHi || ''],
      route: 'tools',
      params: { toolSlug: t.slug },
    }));

    const articleItems: SearchIndexItem[] = articles.map((a) => ({
      id: `art-${a.id}`,
      kind: 'article',
      title: a.title,
      titleHi: a.title,
      subtitle: `${a.category} • ${a.excerpt || ''}`,
      subtitleHi: `${a.category} • ${a.excerpt || ''}`,
      tags: [...(a.tags || []), a.category, a.slug, a.author || '', 'article', 'guide', 'लेख'],
      route: 'article-detail',
      params: { slug: a.slug },
    }));

    const opinionItems: SearchIndexItem[] = stories.map((s) => ({
      id: `op-${s.id}`,
      kind: 'opinion',
      title: `${s.authorName}${s.city ? ` (${s.city})` : ''} — Citizen Story`,
      titleHi: `${s.authorName}${s.city ? ` (${s.city})` : ''} — नागरिक राय`,
      subtitle: s.story,
      subtitleHi: s.story,
      tags: [s.authorName, s.authorRole, s.city || '', 'opinion', 'story', 'citizen', 'feedback', 'review', 'राय', 'अनुभव'],
      route: 'home',
      params: { scrollTo: 'community-voices' },
    }));

    return [...STATIC_SEARCH_ITEMS, ...toolItems, ...articleItems, ...opinionItems];
  }, [articles, stories]);

  const rankedSuggestions = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    return searchIndex
      .map((item) => ({ item, score: scoreCandidate(q, item) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 9)
      .map((entry) => entry.item);
  }, [query, searchIndex]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  const saveRecentSearch = (text: string) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    try {
      const updated = [cleaned, ...recentQueries.filter((r) => r.toLowerCase() !== cleaned.toLowerCase())].slice(0, 5);
      setRecentQueries(updated);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch {}
  };

  const handleSelectItem = (item: SearchIndexItem) => {
    saveRecentSearch(isHindi ? item.titleHi : item.title);
    setQuery('');
    setIsOpen(false);
    onNavigate(item.route, item.params);
    if (onClose) onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (rankedSuggestions.length > 0) {
        setActiveIndex((prev) => (prev + 1) % rankedSuggestions.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (rankedSuggestions.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? rankedSuggestions.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && rankedSuggestions[activeIndex]) {
        handleSelectItem(rankedSuggestions[activeIndex]);
      } else if (rankedSuggestions.length > 0) {
        handleSelectItem(rankedSuggestions[0]);
      } else if (query.trim()) {
        saveRecentSearch(query.trim());
        setIsOpen(false);
        onNavigate('articles');
        if (onClose) onClose();
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
      if (onClose) onClose();
    }
  };

  const getKindVisual = (kind: SearchKind, itemId: string) => {
    if (itemId === 'page-home') return { icon: <Home className="w-3.5 h-3.5" />, badge: pick('Page', 'होम', 'হোম'), cls: 'bg-slate-100 text-slate-700' };
    if (itemId === 'page-founder') return { icon: <UserCheck className="w-3.5 h-3.5" />, badge: pick('Founder', 'संस्थापक', 'প্রতিষ্ঠাতা'), cls: 'bg-emerald-50 text-[#16A34A]' };
    if (itemId === 'page-about') return { icon: <Info className="w-3.5 h-3.5" />, badge: pick('Page', 'परिचय', 'পরিচিতি'), cls: 'bg-slate-100 text-slate-700' };
    if (itemId === 'page-contact') return { icon: <Mail className="w-3.5 h-3.5" />, badge: pick('Support', 'संपर्क', 'যোগাযোগ'), cls: 'bg-blue-50 text-blue-600' };
    if (itemId === 'page-careers') return { icon: <Briefcase className="w-3.5 h-3.5" />, badge: pick('Careers', 'करियर', 'ক্যারিয়ার'), cls: 'bg-amber-50 text-amber-700' };
    if (itemId === 'page-premium') return { icon: <Crown className="w-3.5 h-3.5" />, badge: '₹99 Pass', cls: 'bg-amber-50 text-amber-700' };
    if (itemId.includes('delete')) return { icon: <Trash2 className="w-3.5 h-3.5" />, badge: pick('Account', 'डिलीट', 'অ্যাকাউন্ট'), cls: 'bg-red-50 text-red-600' };
    if (itemId === 'legal-refund') return { icon: <Scale className="w-3.5 h-3.5" />, badge: pick('Policy', 'नीति', 'নীতি'), cls: 'bg-red-50 text-red-600' };

    switch (kind) {
      case 'tool':
        return { icon: <Wrench className="w-3.5 h-3.5" />, badge: pick('Tool', 'टूल', 'টুল'), cls: 'bg-[#ECFDF5] text-[#16A34A]' };
      case 'article':
        return { icon: <BookOpen className="w-3.5 h-3.5" />, badge: pick('Guide', 'गाइड', 'গাইড'), cls: 'bg-[#E0F2FE] text-[#2563EB]' };
      case 'opinion':
        return { icon: <MessageSquare className="w-3.5 h-3.5" />, badge: pick('Opinion', 'राय', 'মতামত'), cls: 'bg-purple-50 text-purple-700' };
      case 'app':
        return { icon: <Smartphone className="w-3.5 h-3.5" />, badge: pick('App', 'ऐप', 'অ্যাপ'), cls: 'bg-emerald-50 text-[#16A34A]' };
      case 'legal':
        return { icon: <ShieldCheck className="w-3.5 h-3.5" />, badge: pick('Legal', 'कानूनी', 'আইনি'), cls: 'bg-slate-100 text-slate-700' };
      default:
        return { icon: <FileText className="w-3.5 h-3.5" />, badge: pick('Page', 'पेज', 'পেজ'), cls: 'bg-slate-100 text-slate-700' };
    }
  };

  const renderSuggestionsDropdown = () => (
    <div
      className={`${
        variant === 'desktop'
          ? 'absolute right-0 top-full mt-2 w-[360px] xl:w-[440px] max-h-[72vh] rounded-2xl bg-white border border-slate-200/95 shadow-[0_24px_60px_rgba(15,23,42,0.18)]'
          : 'mt-2 w-full max-h-[65vh] rounded-xl bg-white border border-slate-200/95 shadow-lg'
      } overflow-y-auto z-[80]`}
    >
      {query.trim() ? (
        <div className="p-2">
          <div className="px-2.5 py-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <span>
              {rankedSuggestions.length > 0
                ? pick(
                    `${rankedSuggestions.length} Instant Suggestions`,
                    `${rankedSuggestions.length} त्वरित सुझाव`,
                    `${rankedSuggestions.length}টি তাৎক্ষণিক ফলাফল`
                  )
                : pick('No Exact Hint Match', 'कोई सीधा परिणाम नहीं', 'কোনো সরাসরি মিল নেই')}
            </span>
            <span className="font-mono text-[9px] text-slate-400">↑↓ Enter</span>
          </div>

          {rankedSuggestions.length > 0 ? (
            <div className="space-y-0.5">
              {rankedSuggestions.map((item, idx) => {
                const visual = getKindVisual(item.kind, item.id);
                const displayTitle = isHindi ? item.titleHi : item.title;
                const displaySub = isHindi ? item.subtitleHi : item.subtitle;
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectItem(item)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#ECFDF5] border border-emerald-200'
                        : 'hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${visual.cls}`}>
                        {visual.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-[13px] font-semibold text-[#111827] truncate">
                          {renderHighlightedTitle(displayTitle, query)}
                        </div>
                        <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {displaySub}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap ${visual.cls}`}>
                        {visual.badge}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-4 text-center space-y-2">
              <p className="text-xs font-semibold text-[#111827]">
                {pick(`No instant match for "${query}"`, `"${query}" के लिए सीधे मिलान नहीं मिला`, `"${query}"-এর কোনো সরাসরি মিল পাওয়া যায়নি`)}
              </p>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('articles');
                    setIsOpen(false);
                    if (onClose) onClose();
                  }}
                  className="px-3 py-1 rounded-lg bg-[#ECFDF5] text-[#16A34A] text-[11px] font-bold cursor-pointer hover:bg-[#D1FAE5]"
                >
                  {pick('Browse All Guides', 'सभी गाइड देखें', 'সব নিবন্ধ দেখুন')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('tools');
                    setIsOpen(false);
                    if (onClose) onClose();
                  }}
                  className="px-3 py-1 rounded-lg bg-[#E0F2FE] text-[#2563EB] text-[11px] font-bold cursor-pointer hover:bg-sky-200"
                >
                  {pick('Browse 29+ Tools', 'सभी 29+ टूल्स खोलें', 'সব ২৯+ টুলস দেখুন')}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-3 space-y-3">
          {recentQueries.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#1DB96E]" />
                  <span>{pick('Recent Searches', 'हाल की खोज', 'সাম্প্রতিক অনুসন্ধান')}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRecentQueries([]);
                    try {
                      localStorage.removeItem(RECENT_SEARCHES_KEY);
                    } catch {}
                  }}
                  className="text-[10px] font-semibold text-slate-400 hover:text-red-500 cursor-pointer"
                >
                  {pick('Clear', 'साफ़ करें', 'মুছে ফেলুন')}
                </button>
              </div>
              <div className="space-y-0.5">
                {recentQueries.map((rec) => (
                  <button
                    key={rec}
                    type="button"
                    onClick={() => setQuery(rec)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 text-xs font-medium text-[#334155] flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{rec}</span>
                    </span>
                    <CornerDownRight className="w-3 h-3 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="px-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              {pick('Instant Hint Tags (Type Any Hint)', 'झटपट टैग्स (एक शब्द लिखकर भी खोजें)', 'দ্রুত ট্যাগ (যেকোনো শব্দ লিখুন)')}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_HINT_TAGS.map((tag) => (
                <button
                  key={tag.query}
                  type="button"
                  onClick={() => {
                    setQuery(tag.query);
                    inputRef.current?.focus();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] hover:bg-[#ECFDF5] text-[#334155] hover:text-[#16A34A] border border-slate-200 hover:border-emerald-300 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isHindi ? tag.labelHi : tag.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onNavigate('download', { app: 'less-legal' });
                if (onClose) onClose();
              }}
              className="px-2 py-1.5 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#15803D] text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3 h-3 shrink-0" />
              <span>Less Legal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onNavigate('tools');
                if (onClose) onClose();
              }}
              className="px-2 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 text-[#334155] border border-slate-200 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Wrench className="w-3 h-3 shrink-0 text-[#1DB96E]" />
              <span>{pick('29+ Tools', '29+ टूल्स', '২৯+ টুলস')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onNavigate('home', { scrollTo: 'community-voices' });
                if (onClose) onClose();
              }}
              className="px-2 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 text-[#334155] border border-slate-200 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <MessageSquare className="w-3 h-3 shrink-0 text-purple-600" />
              <span>{pick('Opinions', 'नागरिक राय', 'মতামত')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (variant === 'mobile-panel') {
    return (
      <div ref={containerRef} className="w-full">
        <div className="flex items-center gap-2 bg-[#F8FAFC] border border-emerald-300 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-[#1DB96E]/25">
          <Search className="w-4 h-4 text-[#1DB96E] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={pick(
              'Type hint: pdf, 99, aura, refund, opinion...',
              'हिंट लिखें: pdf, 99, bigha, aura, राय...',
              'খুঁজুন: pdf, 99, aura, refund, মতামত...'
            )}
            className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#111827] placeholder-[#94A3B8] focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-md text-slate-400 hover:text-[#111827] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-md text-slate-400 hover:text-[#111827] cursor-pointer"
              aria-label="Close search"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>
        {isOpen && renderSuggestionsDropdown()}
      </div>
    );
  }

  // Desktop & Tablet inline smart search input inside Navbar
  return (
    <div ref={containerRef} className="relative hidden sm:block">
      <div
        className={`flex items-center gap-1.5 rounded-xl border transition-all duration-200 px-2.5 py-1.5 ${
          isOpen
            ? 'w-44 md:w-52 lg:w-44 xl:w-60 bg-white border-[#1DB96E] ring-2 ring-[#1DB96E]/15 shadow-xs'
            : 'w-36 md:w-48 lg:w-36 xl:w-52 bg-[#F8FAFC] border-slate-200 hover:border-emerald-300'
        }`}
      >
        <Search className={`w-3.5 h-3.5 shrink-0 ${isOpen ? 'text-[#1DB96E]' : 'text-[#64748B]'}`} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={pick('Search guides, tools...', 'खोजें (टैग/हिंट)...', 'খুঁজুন (টুলস, নিবন্ধ)...')}
          className="w-full bg-transparent text-xs font-medium text-[#111827] placeholder-[#94A3B8] focus:outline-none min-w-0"
          aria-label={pick('Instant Smart Search', 'स्मार्ट सर्च', 'স্মার্ট সার্চ')}
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="p-0.5 rounded text-slate-400 hover:text-[#111827] cursor-pointer shrink-0"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 rounded bg-slate-200/70 text-[9px] font-mono font-bold text-slate-500 shrink-0">
            /
          </kbd>
        )}
      </div>

      {isOpen && renderSuggestionsDropdown()}
    </div>
  );
};
