import React, { useState, useEffect } from 'react';
import { Clock, PenTool, ArrowUp, ThumbsUp, ThumbsDown, Share2, Copy, Check } from './icons/XmlIcons';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { getDirectCloudImageUrl } from '../utils/adminStorage';

interface ArticleRendererProps {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  publishedAt?: string;
  createdAt?: string;
  readingTime?: string;
  featuredImage?: string;
  tags?: string[];
  onBack?: () => void;
  feedbackSystem?: {
    usefulYesCount: number;
    usefulNoCount: number;
    userVote: 'yes' | 'no' | null;
    feedbackSubmitted: boolean;
    onVote: (type: 'yes' | 'no') => void;
  };
  socialShareSystem?: {
    currentUrl: string;
    onCopyLink: () => void;
    copiedShare: boolean;
    onShareWhatsApp: () => void;
    onShareTelegram: () => void;
    onShareX: () => void;
  };
}

/**
 * Safely parses inline star emphasis (****bold****, ***bold***, **bold**)
 * and hash emphasis (###bold###, ####bold####) into bold dark-black <strong> React nodes.
 */
function renderInlineFormatting(text: string): React.ReactNode[] {
  if (!text) return [];
  const parts: React.ReactNode[] = [];
  const regex = /(?:(\*{2,4})([^\n*]+?)\1|(#{3,4})([^\n#]+?)\3)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const content = (match[2] || match[4] || '').trim();
    parts.push(
      <strong key={`b-${keyCounter++}`} className="font-extrabold text-[#111827]">
        {content}
      </strong>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : [text];
}

/**
 * Renders structured editorial text: headings (# / ## / ###), bullet lines,
 * standalone ****Heading**** paragraphs, and inline ****bold**** / **bold** segments.
 */
function renderFormattedContent(rawContent: string): React.ReactNode {
  if (!rawContent) return null;
  const blocks = rawContent.split(/\r?\n\r?\n/);

  return blocks.map((block, bIdx) => {
    const trimmed = block.trim();
    if (!trimmed) return null;

    const lines = trimmed.split(/\r?\n/);

    // Check if the block is a markdown bullet list
    const isBulletList = lines.every((l) => /^[-•*]\s+/.test(l.trim()) && !/^\*{2,}/.test(l.trim()));
    if (isBulletList) {
      return (
        <ul key={`ul-${bIdx}`} className="space-y-2 pl-5 list-disc marker:text-[#1DB96E]">
          {lines.map((line, lIdx) => {
            const cleanLine = line.trim().replace(/^[-•*]\s+/, '');
            return (
              <li key={`li-${bIdx}-${lIdx}`} className="text-[#334155] leading-relaxed">
                {renderInlineFormatting(cleanLine)}
              </li>
            );
          })}
        </ul>
      );
    }

    return (
      <div key={`p-${bIdx}`} className="space-y-2">
        {lines.map((line, lIdx) => {
          const t = line.trim();
          if (!t) return null;

          // Enclosed ### Headline ### or standard markdown headings
          const enclosedH3 = t.match(/^###\s*(.+?)\s*###$/);
          if (enclosedH3) {
            return (
              <h3 key={`eh3-${bIdx}-${lIdx}`} className="font-display text-base sm:text-lg font-extrabold text-[#111827] pt-2">
                {renderInlineFormatting(enclosedH3[1])}
              </h3>
            );
          }
          const h3 = t.match(/^###\s+(.+)$/);
          if (h3) {
            return (
              <h3 key={`h3-${bIdx}-${lIdx}`} className="font-display text-base sm:text-lg font-extrabold text-[#111827] pt-2">
                {renderInlineFormatting(h3[1])}
              </h3>
            );
          }
          const h2 = t.match(/^##\s+(.+)$/);
          if (h2) {
            return (
              <h2 key={`h2-${bIdx}-${lIdx}`} className="font-display text-lg sm:text-xl font-extrabold text-[#111827] pt-2">
                {renderInlineFormatting(h2[1])}
              </h2>
            );
          }
          const h1 = t.match(/^#\s+(.+)$/);
          if (h1) {
            return (
              <h2 key={`h1-${bIdx}-${lIdx}`} className="font-display text-xl sm:text-2xl font-extrabold text-[#111827] pt-2">
                {renderInlineFormatting(h1[1])}
              </h2>
            );
          }

          // Bullet line inside mixed block
          if (/^[-•]\s+/.test(t)) {
            return (
              <div key={`bl-${bIdx}-${lIdx}`} className="flex items-start gap-2.5 pl-1">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#1DB96E] mt-2 shrink-0" />
                <span className="text-[#334155] leading-relaxed">
                  {renderInlineFormatting(t.replace(/^[-•]\s+/, ''))}
                </span>
              </div>
            );
          }

          // Standard line with bold emphasis
          return (
            <p key={`ln-${bIdx}-${lIdx}`} className="text-[#334155] leading-relaxed">
              {renderInlineFormatting(line)}
            </p>
          );
        })}
      </div>
    );
  });
}

export const ArticleRenderer: React.FC<ArticleRendererProps> = ({
  title,
  excerpt,
  content,
  category,
  publishedAt,
  createdAt,
  readingTime,
  featuredImage,
  tags,
  feedbackSystem,
  socialShareSystem
}) => {
  const { language, pick } = useLanguage();
  const isHindi = language === 'hi';
  const isBengali = language === 'bn';
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const formatArticleDate = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      const locale = isBengali ? 'bn-IN' : isHindi ? 'hi-IN' : 'en-US';
      return date.toLocaleDateString(locale, {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 text-[#111827] space-y-6">
      {/* Main White Reading Card */}
      <div className="rounded-2xl bg-white border border-slate-200/85 shadow-[0_8px_30px_rgba(15,23,42,0.06)] p-5 sm:p-8 space-y-6">
        {/* Article Title Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-3 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] font-semibold text-xs whitespace-nowrap">
              {category}
            </span>
            <span className="flex items-center gap-1.5 whitespace-nowrap font-medium text-xs text-[#64748B]">
              <Clock className="w-3.5 h-3.5 text-[#1DB96E]" />
              {readingTime || pick('4 minute read', '4 मिनट पठन', '৪ মিনিট পাঠ')}
            </span>
          </div>

          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="w-1 rounded-full bg-[#1DB96E] shrink-0 self-stretch my-1" />
            <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#111827] leading-snug">
              {title}
            </h1>
          </div>

          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed bg-[#F8FAFC] border border-slate-200/70 rounded-xl p-4 italic">
            {renderInlineFormatting(excerpt)}
          </p>

          <div className="flex items-center gap-2 pt-1 text-xs text-[#64748B] font-medium">
            <PenTool className="w-3.5 h-3.5 text-[#1DB96E]" />
            <span className="text-[#111827] font-semibold">Advocate Anurag Gurauli</span>
            <span>•</span>
            <span>{formatArticleDate(publishedAt || createdAt)}</span>
          </div>
        </header>

        {/* Featured Image */}
        {featuredImage && (
          <div className="rounded-xl overflow-hidden border border-slate-200/80 max-h-[380px] w-full bg-slate-100 flex items-center justify-center">
            <img
              src={getDirectCloudImageUrl(featuredImage)}
              alt={title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Formatted Content Body (****bold**** rendered cleanly in dark bold black) */}
        <article className="max-w-none text-sm sm:text-[15.5px] leading-relaxed text-[#334155] space-y-4 font-normal">
          {renderFormattedContent(content)}
        </article>

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="pt-5 border-t border-slate-100 flex flex-wrap gap-2">
            {tags.map((tag, idx) => (
              <span key={idx} className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[11px] font-mono text-[#64748B]">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Social Share Bar */}
      {socialShareSystem && (
        <div className="mod-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#111827]">
            <Share2 className="w-4 h-4 text-[#1DB96E]" />
            <span>{pick("Share this guide", "इस लेख को साझा करें", "এই নিবন্ধটি শেয়ার করুন")}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={socialShareSystem.onShareWhatsApp}
              className="px-3 py-1.5 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-emerald-200 text-[#15803D] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              WhatsApp
            </button>
            <button
              onClick={socialShareSystem.onShareTelegram}
              className="px-3 py-1.5 rounded-lg bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-sky-200 text-[#0369A1] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Telegram
            </button>
            <button
              onClick={socialShareSystem.onShareX}
              className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-[#111827] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              𝕏
            </button>
            <button
              onClick={socialShareSystem.onCopyLink}
              className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-[#334155] text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              {socialShareSystem.copiedShare ? <Check className="w-3.5 h-3.5 text-[#1DB96E]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>
                {socialShareSystem.copiedShare
                  ? pick('Copied', 'कॉपी हुआ', 'কপি হয়েছে')
                  : pick('Copy', 'लिंक कॉपी', 'কপি')}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Helpful Vote Section */}
      <div className="mod-card p-6 text-center space-y-3">
        <h3 className="font-display text-xs sm:text-sm font-bold text-[#111827]">
          {pick("Was this cyber guide helpful?", "क्या यह विधिक मार्गदर्शिका आपके लिए उपयोगी रही?", "এই সাইবার নির্দেশিকাটি কি আপনার জন্য সহায়ক ছিল?")}
        </h3>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => feedbackSystem?.onVote('yes')}
            className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap transition-colors ${
              feedbackSystem?.userVote === 'yes'
                ? 'bg-[#1DB96E] border-[#1DB96E] text-white shadow-xs'
                : 'bg-[#F8FAFC] hover:bg-[#ECFDF5] border-slate-200 text-[#334155] hover:text-[#16A34A] hover:border-emerald-300'
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>{pick("Yes, Helpful", "हाँ, उपयोगी", "হ্যাঁ, উপকারী")}</span>
            {feedbackSystem && feedbackSystem.usefulYesCount > 0 && (
              <span className="text-[10px] font-mono opacity-85">({feedbackSystem.usefulYesCount})</span>
            )}
          </button>
          <button
            onClick={() => feedbackSystem?.onVote('no')}
            className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap transition-colors ${
              feedbackSystem?.userVote === 'no'
                ? 'bg-slate-800 border-slate-800 text-white'
                : 'bg-[#F8FAFC] hover:bg-slate-100 border-slate-200 text-[#64748B] hover:text-[#111827]'
            }`}
          >
            <ThumbsDown className="w-3.5 h-3.5" />
            <span>{pick("Needs Detail", "सुधार चाहिए", "আরও বিস্তারিত প্রয়োজন")}</span>
            {feedbackSystem && feedbackSystem.usefulNoCount > 0 && (
              <span className="text-[10px] font-mono opacity-85">({feedbackSystem.usefulNoCount})</span>
            )}
          </button>
        </div>
      </div>

      {/* Scroll to Top FAB */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-16 sm:bottom-8 right-4 sm:right-6 p-3 rounded-2xl bg-[#1DB96E] text-white shadow-lg hover:bg-[#16A34A] transition-all z-40 cursor-pointer active:scale-95"
            aria-label="Scroll to top"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
