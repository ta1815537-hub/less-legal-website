import React, { useState, useEffect } from 'react';
import { PageRoute, Article } from '../types';
import { ArrowLeft, User, BookOpen, Clock, Eye, ChevronRight } from '../components/icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import { articleService, DEFAULT_AUTHOR } from '../services/articleService';

interface AuthorDetailPageProps {
  authorSlug: string;
  onNavigate: (route: PageRoute, params?: { slug?: string; tag?: string; category?: string; authorSlug?: string }) => void;
}

export const AuthorDetailPage: React.FC<AuthorDetailPageProps> = ({ authorSlug, onNavigate }) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    articleService.getPublicArticles({ authorSlug }).then((data) => {
      if (isMounted) {
        setArticles(data);
        setLoading(false);
      }
    });

    return () => { isMounted = false; };
  }, [authorSlug]);

  const author = DEFAULT_AUTHOR;

  return (
    <div className="relative pt-4 sm:pt-8 pb-28 text-[#111827]">
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Back Button */}
        <div>
          <button
            onClick={() => onNavigate('articles')}
            className="px-4 py-2 rounded-xl bg-white hover:bg-[#ECFDF5] border border-slate-200 hover:border-emerald-300 text-xs font-bold text-[#334155] hover:text-[#16A34A] inline-flex items-center gap-2 transition-all shadow-2xs cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 text-[#1DB96E]" />
            <span>{isHindi ? "सभी लेख (Back)" : "Back to Articles"}</span>
          </button>
        </div>

        {/* Author Profile Header Card */}
        <div className="mod-card p-6 sm:p-10 flex flex-col sm:flex-row items-center sm:items-start gap-8 text-center sm:text-left">
          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-center font-bold overflow-hidden shrink-0 shadow-xs">
            {author.image ? (
              <img src={author.image} alt={author.name} className="w-full h-full object-cover" />
            ) : (
              <User className="w-12 h-12 text-[#1DB96E]" />
            )}
          </div>

          <div className="space-y-4 flex-1">
            <div>
              <span className="px-3 py-1 rounded-full bg-[#E0F2FE] text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                Less Creation Author Profile
              </span>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#111827] mt-2">
                {author.name}
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-[#16A34A] mt-1">
                {author.role}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {author.bio}
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-6 pt-2 text-xs text-[#64748B]">
              <span className="flex items-center gap-1.5 font-bold text-[#111827]">
                <BookOpen className="w-4 h-4 text-[#1DB96E]" />
                {articles.length} Published Articles
              </span>
            </div>
          </div>
        </div>

        {/* Author Articles Grid */}
        <div className="space-y-5">
          <h3 className="font-display text-xl font-bold text-[#111827] border-b border-slate-200 pb-3">
            Articles Written &amp; Edited by {author.name}
          </h3>

          {loading ? (
            <div className="py-12 text-center text-sm font-semibold text-[#64748B]">
              Loading articles...
            </div>
          ) : articles.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#64748B]">
              No published articles found for this author.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {articles.map((article) => (
                <div
                  key={article.id}
                  onClick={() => onNavigate('article-detail', { slug: article.slug })}
                  className="mod-card group p-5 cursor-pointer space-y-3.5"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB]">
                      {article.category}
                    </span>
                    <span className="text-[#64748B] flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#1DB96E]" />
                      {article.readingTime}
                    </span>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="w-[3px] rounded-full bg-[#1DB96E] shrink-0 self-stretch my-0.5" />
                    <h4 className="font-display text-base sm:text-lg font-bold text-[#111827] group-hover:text-[#16A34A] transition-colors line-clamp-2">
                      {article.title}
                    </h4>
                  </div>

                  <p className="text-xs text-[#475569] line-clamp-3 leading-relaxed">
                    {article.excerpt}
                  </p>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748B]">
                    <span className="flex items-center gap-1 text-[#16A34A] font-semibold">
                      <Eye className="w-3 h-3" />
                      {article.viewCount} views
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#1DB96E]" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
