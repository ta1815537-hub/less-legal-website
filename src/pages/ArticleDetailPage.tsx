import React, { useState, useEffect } from 'react';
import { PageRoute, Article } from '../types';
import { AlertTriangle } from '../components/icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import { articleService } from '../services/articleService';
import { ArticleRenderer } from '../components/ArticleRenderer';
import { VipArticleLoader } from '../components/VipArticleLoader';

interface ArticleDetailPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
  slug?: string;
}

export const ArticleDetailPage: React.FC<ArticleDetailPageProps> = ({ onNavigate, slug }) => {
  const { pick } = useLanguage();

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [userVote, setUserVote] = useState<'yes' | 'no' | null>(null);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    const effectiveSlug = slug || '';

    if (!effectiveSlug) {
      setArticle(null);
      setLoading(false);
      return;
    }

    articleService.getArticleBySlugOrId(effectiveSlug).then((fetched) => {
      if (isMounted) {
        setArticle(fetched);
        setLoading(false);
      }
    }).catch(() => {
      if (isMounted) {
        setArticle(null);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleVote = async (type: 'yes' | 'no') => {
    if (!article || feedbackSubmitted) return;
    setUserVote(type);
    setFeedbackSubmitted(true);
    setArticle((prev) =>
      prev
        ? {
            ...prev,
            usefulYesCount: (prev.usefulYesCount || 0) + (type === 'yes' ? 1 : 0),
            usefulNoCount: (prev.usefulNoCount || 0) + (type === 'no' ? 1 : 0),
          }
        : prev
    );
    await articleService.voteArticleUseful(article.id, type === 'yes');
  };

  if (loading) {
    return <VipArticleLoader variant="reader" />;
  }

  if (!article) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center space-y-4 text-[#111827] pb-28">
        <div className="mod-card max-w-md p-6 space-y-4">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
          <h2 className="font-display text-lg font-bold text-[#111827]">
            {pick('Article Not Found', 'लेख नहीं मिला', 'নিবন্ধটি পাওয়া যায়নি')}
          </h2>
          <p className="text-xs text-[#475569]">
            {pick('The requested article could not be found.', 'यह लेख हटाया जा चुका है या इसका लिंक अमान्य है।', 'অনুরোধকৃত নিবন্ধটি পাওয়া যায়নি বা লিংকটি অকার্যকর।')}
          </p>
          <button
            onClick={() => onNavigate('articles')}
            className="px-4 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shadow-xs"
          >
            <span>{pick('Browse Articles', 'सभी लेख देखें', 'সব নিবন্ধ দেখুন')}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <ArticleRenderer
      title={article.title}
      excerpt={article.excerpt}
      content={article.content}
      category={article.category}
      publishedAt={article.publishedAt}
      createdAt={article.createdAt}
      readingTime={article.readingTime}
      featuredImage={article.featuredImage}
      tags={article.tags}
      onBack={() => onNavigate('articles')}
      feedbackSystem={{
        usefulYesCount: article.usefulYesCount || 0,
        usefulNoCount: article.usefulNoCount || 0,
        userVote,
        feedbackSubmitted,
        onVote: handleVote
      }}
    />
  );
};
