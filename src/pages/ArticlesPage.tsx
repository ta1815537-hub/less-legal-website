import React, { useState, useEffect, useMemo } from 'react';
import { PageRoute, ArticleSummary } from '../types';
import { Search, BookOpen, ArrowRight } from '../components/icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import { articleService } from '../services/articleService';
import { getDirectCloudImageUrl } from '../utils/adminStorage';
import { VipArticleLoader } from '../components/VipArticleLoader';

interface ArticlesPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

export const ArticlesPage: React.FC<ArticlesPageProps> = ({ onNavigate }) => {
  const { language, pick } = useLanguage();
  const isHindi = language === 'hi';
  const isBengali = language === 'bn';

  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  useEffect(() => {
    let isMounted = true;
    const unsubscribe = articleService.subscribeToPublicSummaries((updated) => {
      if (isMounted) {
        setArticles(updated);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    articles.forEach(a => {
      if (a.category) set.add(a.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    return articles.filter(a => {
      const matchCat = selectedCategory === 'ALL' || (a.category && a.category.toLowerCase() === selectedCategory.toLowerCase());
      const q = searchQuery.toLowerCase().trim();
      const matchQuery = !q || a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [articles, selectedCategory, searchQuery]);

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
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 space-y-5 text-[#111827]">

      {/* Header Bar ("Tips & Guides" + article count + search) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            {pick('Tips & Guides', 'संपादकीय लेख एवं साइबर सुरक्षा', 'সম্পাদকীয় নিবন্ধ ও সাইবার গাইড')}
          </h1>
          {!loading && (
            <p className="text-xs sm:text-sm text-[#64748B] mt-1">
              {filteredArticles.length}{' '}
              {pick(
                filteredArticles.length === 1 ? 'article found' : 'articles found',
                'लेख उपलब्ध',
                'টি নিবন্ধ পাওয়া গেছে'
              )}
            </p>
          )}
        </div>

        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B] pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={pick('Search guides...', 'लेख खोजें...', 'নিবন্ধ খুঁজুন...')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-[#111827] placeholder-[#94A3B8] outline-none focus:border-[#1DB96E] shadow-xs transition-colors"
          />
        </div>
      </div>

      {/* Single-Line Category Filter Tabs */}
      {categories.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                selectedCategory === cat
                  ? 'bg-[#1DB96E] text-white font-bold shadow-xs'
                  : 'bg-white text-[#475569] hover:text-[#16A34A] hover:border-emerald-300 border border-slate-200'
              }`}
            >
              {cat === 'ALL' ? pick('All Guides', 'सभी लेख', 'সব নিবন্ধ') : cat}
            </button>
          ))}
        </div>
      )}

      {/* Editorial Grid or Loading Skeletons */}
      {loading ? (
        <VipArticleLoader variant="editorial-grid" cardCount={6} />
      ) : filteredArticles.length === 0 ? (
        <div className="mod-card p-10 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-xs sm:text-sm text-[#64748B]">
            {pick('No matching editorial articles found.', 'कोई लेख नहीं मिला।', 'কোনো মিল থাকা নিবন্ধ পাওয়া যায়নি।')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredArticles.map((article) => (
            <article
              key={article.id}
              onClick={() => onNavigate('article-detail', { slug: article.slug || article.id })}
              className="mod-card group overflow-hidden cursor-pointer flex flex-col justify-between"
            >
              <div className="aspect-[16/9] bg-slate-100 overflow-hidden flex items-center justify-center border-b border-slate-100">
                {article.featuredImage ? (
                  <img
                    src={getDirectCloudImageUrl(article.featuredImage)}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <BookOpen className="w-8 h-8 text-slate-400" />
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3.5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="px-3 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] text-xs font-semibold truncate max-w-[160px]">
                      {article.category}
                    </span>
                    <span className="text-xs text-[#64748B] truncate">
                      {formatArticleDate(article.publishedAt || article.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="w-[3px] rounded-full bg-[#1DB96E] shrink-0 self-stretch my-0.5" />
                    <h3 className="font-display text-base font-bold text-[#111827] group-hover:text-[#16A34A] transition-colors line-clamp-2 leading-snug">
                      {article.title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-[13px] text-[#475569] line-clamp-2 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748B]">
                  <div className="flex items-center gap-2">
                    <span>{article.readingTime || pick('4 minute read', '4 मिनट पठन', '৪ মিনিট পাঠ')}</span>
                    {typeof article.viewCount === 'number' && article.viewCount > 0 && (
                      <>
                        <span aria-hidden="true">•</span>
                        <span>{article.viewCount.toLocaleString()} {pick('views', 'व्यूज', 'ভিউ')}</span>
                      </>
                    )}
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#1DB96E] group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
