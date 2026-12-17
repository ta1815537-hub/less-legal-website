import React, { useState, useEffect } from 'react';
import { 
  Article, ArticleStatus, ArticleCategory, ArticleAuthor 
} from '../types';
import { 
  BookOpen, Plus, Search, Filter, Edit3, Trash2, Copy, Eye, 
  Sparkles, CheckCircle2, Clock, AlertTriangle, RefreshCw, Save, 
  X, Tag, Calendar, User, Globe, Share2, Layers, PenTool,
  Check, ArrowLeft, ExternalLink, Type, List, ListOrdered, Quote, Code, Heading,
  Image as ImageIcon, Link as LinkIcon, ListTree, ThumbsUp, ThumbsDown
} from './icons/XmlIcons';
import { 
  articleService, DEFAULT_AUTHOR, DEFAULT_CATEGORIES 
} from '../services/articleService';
import { useLanguage } from '../context/LanguageContext';
import { getDirectCloudImageUrl, convertCloudStorageUrl } from '../utils/adminStorage';
import { ArticleRenderer } from './ArticleRenderer';
import { TableOfContents } from './TableOfContents';
import { extractTocFromContent, convertPastedHtmlToMarkdown } from '../utils/tocHelper';

interface AdminArticlesControlPanelProps {
  adminEmail?: string;
  onNavigate?: (route: any, params?: { slug?: string; tag?: string; category?: string; authorSlug?: string }) => void;
  onShowToast: (message: string, type: 'success' | 'error') => void;
}

export const AdminArticlesControlPanel: React.FC<AdminArticlesControlPanelProps> = ({ 
  adminEmail, 
  onNavigate,
  onShowToast 
}) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';

  // Section State
  const [activeSubTab, setActiveSubTab] = useState<'list' | 'editor'>('list');

  // Articles State
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  // Preview Modal State
  const [previewArticle, setPreviewArticle] = useState<Article | null>(null);

  // Form State
  const [formArticle, setFormArticle] = useState<Partial<Article>>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featuredImage: '',
    category: 'Digital Safety',
    tags: ['DigitalSafety'],
    authorId: DEFAULT_AUTHOR.id,
    authorName: DEFAULT_AUTHOR.name,
    authorRole: DEFAULT_AUTHOR.role,
    authorImage: DEFAULT_AUTHOR.image,
    authorBio: DEFAULT_AUTHOR.bio,
    authorSlug: DEFAULT_AUTHOR.slug,
    status: 'draft',
    isFeatured: false,
    seoTitle: '',
    seoDescription: '',
    canonicalUrl: '',
    publishedAt: new Date().toISOString().split('T')[0]
  });

  const [tagInput, setTagInput] = useState<string>('');

  // Load All Articles for Admin with real-time live updates
  const loadAdminArticles = async () => {
    setLoading(true);
    try {
      const data = await articleService.getAllArticlesForAdmin();
      setArticles(data);
    } catch (err) {
      console.error('Failed to load admin articles:', err);
    } finally {
      setLoading(false);
    }
  };

  const [isPurgingDemos, setIsPurgingDemos] = useState(false);
  const handlePurgeDemos = async () => {
    setIsPurgingDemos(true);
    try {
      const purged = await articleService.removeAllDemoArticles();
      onShowToast(
        isHindi 
          ? `डेमो लेख साफ़ कर दिए गए (${purged} हटाए गए)` 
          : `Demo articles purged (${purged} removed)`, 
        'success'
      );
      await loadAdminArticles();
    } catch (err) {
      console.error('Purge error:', err);
      onShowToast('Failed to purge demo articles', 'error');
    } finally {
      setIsPurgingDemos(false);
    }
  };

  useEffect(() => {
    // Run cleanup on mount to ensure demo articles never show
    articleService.removeAllDemoArticles().finally(() => {
      loadAdminArticles();
    });

    const unsubscribe = articleService.subscribeToArticles((data) => {
      setArticles(data);
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Title & Slug Auto-sync
  const handleTitleChange = (newTitle: string) => {
    let slugified = newTitle
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, ''); // strip leading/trailing hyphens

    if (!slugified || slugified === '-') {
      slugified = '';
    }

    setFormArticle(prev => ({
      ...prev,
      title: newTitle,
      slug: prev.id ? (prev.slug && prev.slug !== '-' ? prev.slug : slugified) : slugified,
      seoTitle: prev.seoTitle ? prev.seoTitle : `${newTitle} | Less Creation`
    }));
  };

  // Tag Management
  const handleAddTag = () => {
    if (!tagInput.trim()) return;
    const cleanTag = tagInput.trim().replace(/^#/, '').replace(/\s+/g, '');
    const currentTags = formArticle.tags || [];
    if (!currentTags.includes(cleanTag)) {
      setFormArticle(prev => ({ ...prev, tags: [...currentTags, cleanTag] }));
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormArticle(prev => ({
      ...prev,
      tags: (prev.tags || []).filter(t => t !== tagToRemove)
    }));
  };

  // Quick Content Formatting Insertion
  const handleInsertFormatting = (prefix: string, suffix = '') => {
    const textarea = document.getElementById('article-content-editor') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end) || 'Sample text';
    const replacement = `${prefix}${selectedText}${suffix}`;

    const newContent = text.substring(0, start) + replacement + text.substring(end);
    setFormArticle(prev => ({ ...prev, content: newContent }));

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selectedText.length);
    }, 50);
  };

  // Live Table of Contents computed automatically from content
  const editorToc = React.useMemo(() => {
    return extractTocFromContent(formArticle.content || '');
  }, [formArticle.content]);

  // Paste Event Handler: Automatically converts Google Docs / Word / Web HTML into clean TOC-ready Markdown
  const handleContentPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const html = e.clipboardData?.getData('text/html');
    if (!html) return;

    if (/<h[1-6]/i.test(html) || /<p/i.test(html) || /<blockquote/i.test(html) || /<ul|<ol/i.test(html)) {
      const converted = convertPastedHtmlToMarkdown(html);
      if (converted && converted.trim().length > 0) {
        e.preventDefault();
        const textarea = e.currentTarget;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = textarea.value;
        const newContent = text.substring(0, start) + converted + text.substring(end);
        setFormArticle(prev => ({ ...prev, content: newContent }));

        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(start + converted.length, start + converted.length);
        }, 50);
      }
    }
  };

  // Create New Article Trigger
  const handleCreateNew = () => {
    setFormArticle({
      id: undefined,
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      featuredImage: '',
      category: 'Digital Safety',
      tags: ['DigitalSafety'],
      authorId: DEFAULT_AUTHOR.id,
      authorName: DEFAULT_AUTHOR.name,
      authorRole: DEFAULT_AUTHOR.role,
      authorImage: DEFAULT_AUTHOR.image,
      authorBio: DEFAULT_AUTHOR.bio,
      authorSlug: DEFAULT_AUTHOR.slug,
      status: 'draft',
      isFeatured: false,
      seoTitle: '',
      seoDescription: '',
      canonicalUrl: '',
      publishedAt: new Date().toISOString().split('T')[0]
    });
    setActiveSubTab('editor');
  };

  // Edit Article Trigger
  const handleEdit = (art: Article) => {
    let dateStr = art.publishedAt || art.createdAt || new Date().toISOString();
    if (dateStr.includes('T')) {
      dateStr = dateStr.split('T')[0];
    }
    setFormArticle({
      ...art,
      publishedAt: dateStr
    });
    setActiveSubTab('editor');
  };

  // Duplicate Article
  const handleDuplicate = async (art: Article) => {
    const duplicated: Partial<Article> = {
      ...art,
      id: undefined,
      title: `${art.title} (Copy)`,
      slug: `${art.slug}-copy-${Date.now().toString(36).substring(2, 6)}`,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      publishedAt: new Date().toISOString().split('T')[0]
    };

    try {
      await articleService.saveArticle(duplicated);
      onShowToast(isHindi ? 'लेख की प्रतिलिपि बनाई गई' : 'Article duplicated as Draft', 'success');
      loadAdminArticles();
    } catch {
      onShowToast('Failed to duplicate article', 'error');
    }
  };

  // Delete Article Trigger
  const handleDelete = async (art: Article) => {
    const confirmDelete = window.confirm(
      isHindi 
        ? `क्या आप वाकई "${art.title}" को हटाना चाहते हैं?` 
        : `Are you sure you want to delete "${art.title}"?`
    );
    if (!confirmDelete) return;

    try {
      await articleService.deleteArticle(art.id);
      onShowToast(isHindi ? 'लेख सफलतापूर्वक हटा दिया गया' : 'Article deleted successfully', 'success');
      setArticles(prev => prev.filter(a => a.id !== art.id));
    } catch {
      onShowToast('Failed to delete article', 'error');
    }
  };

  // Save / Publish Article
  const handleSaveArticle = async (statusOverride?: ArticleStatus) => {
    if (!formArticle.title?.trim()) {
      onShowToast(isHindi ? 'कृपया लेख का शीर्षक दर्ज करें' : 'Please provide an article title', 'error');
      return;
    }

    if (!formArticle.content?.trim()) {
      onShowToast(isHindi ? 'कृपया लेख की सामग्री लिखें' : 'Article content cannot be empty', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const finalStatus = statusOverride || formArticle.status || 'draft';
      
      let finalPublishedAt = formArticle.publishedAt;
      if (!finalPublishedAt) {
        finalPublishedAt = new Date().toISOString();
      } else if (!finalPublishedAt.includes('T')) {
        finalPublishedAt = new Date(finalPublishedAt).toISOString();
      }

      const payload: Partial<Article> = {
        ...formArticle,
        status: finalStatus,
        publishedAt: finalPublishedAt,
        updatedBy: adminEmail || 'Admin'
      };

      await articleService.saveArticle(payload);
      onShowToast(
        finalStatus === 'published' 
          ? (isHindi ? 'लेख सफलतापूर्वक प्रकाशित हुआ!' : 'Article published successfully!') 
          : (isHindi ? 'ड्राफ्ट सहेजा गया!' : 'Draft saved successfully!'),
        'success'
      );

      await loadAdminArticles();
      setActiveSubTab('list');
    } catch (err) {
      console.error('Error saving article:', err);
      onShowToast(isHindi ? 'लेख सहेजने में त्रुटि हुई' : 'Failed to save article', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Filter Articles
  const filteredArticles = articles.filter(art => {
    const matchesSearch = 
      !searchQuery || 
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.slug.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || art.status === statusFilter;
    const matchesCategory = categoryFilter === 'ALL' || art.category.toLowerCase() === categoryFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="space-y-5 text-[#111827]">
      
      {/* TOP SUB-NAVIGATION HEADER */}
      <div className="mod-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#E8F8F0] border border-[#1DB96E]/30 flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4 text-[#16A34A]" />
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">
            {isHindi ? "संपादकीय लेख प्रबंधन" : "Articles Editorial Control"}
          </h2>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#E0F2FE] text-[#2563EB] font-bold whitespace-nowrap">
            {articles.length} {isHindi ? "कुल लेख" : "Total"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {activeSubTab === 'editor' ? (
            <button
              onClick={() => setActiveSubTab('list')}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC] text-xs font-bold text-[#111827] hover:bg-slate-100 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isHindi ? "लेख सूची" : "Back to List"}</span>
            </button>
          ) : (
            <button
              onClick={handleCreateNew}
              className="px-4 py-2 rounded-xl bg-[#1DB96E] text-white text-xs font-bold hover:bg-[#16A34A] transition-colors shadow-sm cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{isHindi ? "नया लेख लिखें" : "Create Article"}</span>
            </button>
          )}

          {activeSubTab === 'list' && (
            <button
              onClick={handlePurgeDemos}
              disabled={isPurgingDemos}
              className="px-3 py-2 rounded-xl border border-red-200 bg-[#FEF2F2] text-red-700 hover:bg-red-100 text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              title={isHindi ? "सभी डेमो और हार्डकोडेड लेख साफ़ करें" : "Purge demo articles from Database"}
            >
              <Trash2 className={`w-3.5 h-3.5 ${isPurgingDemos ? 'animate-spin text-red-600' : ''}`} />
              <span className="hidden sm:inline">{isHindi ? "डेमो हटाएं" : "Purge Demos"}</span>
            </button>
          )}

          <button
            onClick={loadAdminArticles}
            disabled={loading}
            className="p-2 rounded-xl border border-slate-200 bg-[#F8FAFC] text-[#475569] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#16A34A]' : ''}`} />
          </button>
        </div>
      </div>

      {/* SUB-VIEW 1: ARTICLE LIST */}
      {activeSubTab === 'list' && (
        <div className="space-y-4">
          
          {/* Filters Bar */}
          <div className="mod-card p-3.5 flex flex-col sm:flex-row items-center gap-2.5">
            <div className="relative w-full sm:flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isHindi ? "शीर्षक, श्रेणी या स्लग द्वारा खोजें..." : "Filter articles..."}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-[#111827] placeholder-[#64748B] focus:border-[#1DB96E] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-1/2 sm:w-auto px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-semibold text-[#111827] focus:border-[#1DB96E] focus:outline-none cursor-pointer"
              >
                <option value="ALL">{isHindi ? "सभी स्थितियां" : "All Status"}</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-1/2 sm:w-auto px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-semibold text-[#111827] focus:border-[#1DB96E] focus:outline-none cursor-pointer"
              >
                <option value="ALL">{isHindi ? "सभी श्रेणियां" : "All Categories"}</option>
                {DEFAULT_CATEGORIES.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* TABLE / LIST CONTAINER */}
          {loading ? (
            <div className="mod-card py-12 text-center text-xs text-[#64748B]">
              <RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#16A34A] mb-2" />
              Loading articles...
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="mod-card py-12 text-center space-y-2.5">
              <BookOpen className="w-8 h-8 text-[#64748B] mx-auto" />
              <p className="text-xs font-bold text-[#475569]">
                {isHindi ? "कोई लेख नहीं मिला" : "No articles found"}
              </p>
              <button
                onClick={handleCreateNew}
                className="px-4 py-2 rounded-xl bg-[#1DB96E] text-white text-xs font-bold hover:bg-[#16A34A] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isHindi ? "नया लेख बनाएं" : "Create your first article"}</span>
              </button>
            </div>
          ) : (
            <div className="mod-card overflow-hidden">
              
              {/* DESKTOP TABLE */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAFC] border-b border-slate-200 text-[#64748B] font-bold uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Title & Details</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">Feedback (👍/👎)</th>
                      <th className="py-3 px-3">Published Date</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredArticles.map((art) => {
                      const yesCount = art.usefulYesCount || 0;
                      const noCount = art.usefulNoCount || 0;
                      const totalVotes = yesCount + noCount;
                      const helpfulPct = totalVotes > 0 ? Math.round((yesCount / totalVotes) * 100) : null;
                      return (
                      <tr key={art.id} className="hover:bg-[#F8FAFC] transition-colors">
                        
                        <td className="py-3 px-4 max-w-sm">
                          <div className="flex items-center gap-3">
                            {/* Article Banner Thumbnail */}
                            <div className="w-14 aspect-video rounded-lg bg-[#F8FAFC] border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center">
                              {art.featuredImage ? (
                                <img
                                  src={getDirectCloudImageUrl(art.featuredImage)}
                                  alt=""
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-contain bg-[#F8FAFC]"
                                  onError={(e) => {
                                    (e.target as HTMLElement).style.display = 'none';
                                  }}
                                />
                              ) : (
                                <BookOpen className="w-4 h-4 text-[#64748B]" />
                              )}
                            </div>
                            <button
                              onClick={() => {
                                if (onNavigate) onNavigate('article-detail', { slug: art.slug });
                                else setPreviewArticle(art);
                              }}
                              className="text-left group/title block min-w-0 flex-1 focus:outline-none cursor-pointer"
                              title="Open Article in Reading Mode"
                            >
                              <div className="font-bold text-[#111827] group-hover/title:text-[#16A34A] transition-colors truncate">
                                {art.title}
                              </div>
                              <div className="text-[11px] font-mono text-[#64748B] truncate">
                                /{art.slug}
                              </div>
                            </button>
                          </div>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] font-bold text-[11px]">
                            {art.category}
                          </span>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase ${
                            art.status === 'published'
                              ? 'bg-[#E8F8F0] text-[#16A34A] border border-[#1DB96E]/30'
                              : 'bg-[#FFFBEB] text-amber-800 border border-amber-200'
                          }`}>
                            {art.status}
                          </span>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#ECFDF5] border border-emerald-200 text-[#15803D] font-mono text-[11px] font-bold tabular-nums"
                              title={isHindi ? 'पसंद (Helpful)' : 'Likes / Helpful'}
                            >
                              <ThumbsUp className="w-3 h-3 shrink-0" />
                              <span>{yesCount}</span>
                            </span>
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-mono text-[11px] font-bold tabular-nums"
                              title={isHindi ? 'सुधार चाहिए (Dislike)' : 'Dislikes / Needs Detail'}
                            >
                              <ThumbsDown className="w-3 h-3 shrink-0" />
                              <span>{noCount}</span>
                            </span>
                            {helpfulPct !== null && (
                              <span className="text-[10px] font-mono font-bold text-[#64748B] tabular-nums">
                                ({helpfulPct}%)
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap text-[#64748B] font-mono text-[11px]">
                          {art.publishedAt ? new Date(art.publishedAt).toLocaleDateString() : '—'}
                        </td>

                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {onNavigate && (
                              <button
                                onClick={() => onNavigate('article-detail', { slug: art.slug })}
                                className="p-1.5 rounded-lg hover:bg-[#E8F8F0] text-[#16A34A] cursor-pointer"
                                title="Open Live Full-Screen Reading Page"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <button
                              onClick={() => setPreviewArticle(art)}
                              className="p-1.5 rounded-lg hover:bg-slate-100 text-[#475569] hover:text-[#16A34A] cursor-pointer"
                              title="Preview in Modal"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleEdit(art)}
                              className="p-1.5 rounded-lg hover:bg-slate-100 text-[#475569] hover:text-[#16A34A] cursor-pointer"
                              title="Edit"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleDuplicate(art)}
                              className="p-1.5 rounded-lg hover:bg-slate-100 text-[#475569] hover:text-[#2563EB] cursor-pointer"
                              title="Duplicate"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleDelete(art)}
                              className="p-1.5 rounded-lg hover:bg-[#FEF2F2] text-[#64748B] hover:text-red-600 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>

                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* MOBILE COMPACT CARDS */}
              <div className="md:hidden divide-y divide-slate-100">
                {filteredArticles.map((art) => (
                  <div key={art.id} className="p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        {/* Mobile Thumbnail */}
                        <div className="w-14 aspect-video rounded-lg bg-[#F8FAFC] border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center">
                          {art.featuredImage ? (
                            <img
                              src={getDirectCloudImageUrl(art.featuredImage)}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-contain bg-[#F8FAFC]"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <BookOpen className="w-4 h-4 text-[#64748B]" />
                          )}
                        </div>
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E0F2FE] text-[#2563EB]">
                              {art.category}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              art.status === 'published' ? 'bg-[#E8F8F0] text-[#16A34A]' : 'bg-[#FFFBEB] text-amber-800'
                            }`}>
                              {art.status}
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              if (onNavigate) onNavigate('article-detail', { slug: art.slug });
                              else setPreviewArticle(art);
                            }}
                            className="font-bold text-xs text-[#111827] pt-0.5 text-left block w-full hover:text-[#16A34A] truncate cursor-pointer"
                          >
                            {art.title}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-[11px] text-[#64748B] gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono shrink-0">
                          {art.publishedAt ? new Date(art.publishedAt).toLocaleDateString() : '—'}
                        </span>
                        <div className="inline-flex items-center gap-1">
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#ECFDF5] border border-emerald-200 text-[#15803D] font-mono text-[10px] font-bold tabular-nums">
                            <ThumbsUp className="w-2.5 h-2.5" />
                            {art.usefulYesCount || 0}
                          </span>
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 font-mono text-[10px] font-bold tabular-nums">
                            <ThumbsDown className="w-2.5 h-2.5" />
                            {art.usefulNoCount || 0}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {onNavigate && (
                          <button
                            onClick={() => onNavigate('article-detail', { slug: art.slug })}
                            className="px-2.5 py-1 rounded-lg bg-[#E8F8F0] text-xs font-bold text-[#16A34A] flex items-center gap-1 whitespace-nowrap"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Live</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleEdit(art)}
                          className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs font-bold text-[#111827]"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDuplicate(art)}
                          className="p-1 text-[#64748B] hover:text-[#111827]"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(art)}
                          className="p-1 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>
      )}

      {/* SUB-VIEW 2: ARTICLE EDITOR */}
      {activeSubTab === 'editor' && (
        <div className="space-y-4">
          
          {/* Top Actions Bar */}
          <div className="mod-card flex flex-wrap items-center justify-between gap-2 p-3.5 bg-[#FFFFFF]">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="border-l-[3px] border-[#1DB96E] pl-2.5 text-xs font-extrabold text-[#111827] whitespace-nowrap">
                {formArticle.id ? (isHindi ? "लेख संपादित करें" : "Edit Article") : (isHindi ? "नया लेख रचना" : "Create New Article")}
              </span>
              {formArticle.id && (
                <div className="inline-flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#ECFDF5] border border-emerald-200 text-[#15803D] font-mono text-[11px] font-bold tabular-nums">
                    <ThumbsUp className="w-3 h-3" />
                    <span>{formArticle.usefulYesCount || 0}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-mono text-[11px] font-bold tabular-nums">
                    <ThumbsDown className="w-3 h-3" />
                    <span>{formArticle.usefulNoCount || 0}</span>
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleSaveArticle('draft')}
                disabled={isSaving}
                className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-xs font-bold text-[#475569] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isHindi ? "ड्राफ्ट सहेजें" : "Save Draft"}
              </button>

              <button
                onClick={() => handleSaveArticle('published')}
                disabled={isSaving}
                className="px-4 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white text-xs font-bold transition-colors shadow-xs cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? "Saving..." : (isHindi ? "प्रकाशित करें" : "Publish Article")}</span>
              </button>
            </div>
          </div>

          {/* 2-COLUMN RESPONSIVE EDITOR GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            
            {/* LEFT 8 COLS: CONTENT EDITING */}
            <div className="lg:col-span-8 space-y-4">
              
              {/* Title Input */}
              <div className="mod-card p-4 space-y-1.5">
                <label className="text-xs font-bold text-[#111827]">
                  {isHindi ? "लेख का शीर्षक (Title)*" : "Article Title*"}
                </label>
                <input
                  type="text"
                  value={formArticle.title || ''}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g., How to Safeguard Digital Banking Accounts"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-bold text-[#111827] focus:border-[#1DB96E] focus:ring-1 focus:ring-[#1DB96E] focus:outline-none"
                />
              </div>

              {/* Slug & Excerpt Card */}
              <div className="mod-card p-4 space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#111827]">
                    {isHindi ? "यूआरएल स्लग (URL Slug)*" : "URL Slug*"}
                  </label>
                  <input
                    type="text"
                    value={formArticle.slug || ''}
                    onChange={(e) => setFormArticle(prev => ({ ...prev, slug: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#475569] focus:border-[#1DB96E] focus:ring-1 focus:ring-[#1DB96E] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#111827]">
                    {isHindi ? "संक्षिप्त सारांश (Excerpt)*" : "Summary / Excerpt (1-2 sentences)*"}
                  </label>
                  <textarea
                    rows={2}
                    value={formArticle.excerpt || ''}
                    onChange={(e) => setFormArticle(prev => ({ ...prev, excerpt: e.target.value }))}
                    placeholder="Short introductory summary displayed in article cards and search results..."
                    className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569] focus:border-[#1DB96E] focus:ring-1 focus:ring-[#1DB96E] focus:outline-none resize-y"
                  />
                </div>
              </div>

              {/* Markdown Content Editor */}
              <div className="mod-card p-4 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <label className="text-xs font-bold text-[#111827]">
                    {isHindi ? "लेख की मुख्य सामग्री (Premium Editorial Content)*" : "Article Content (Premium Editorial Content)*"}
                  </label>
                  
                  <span className="text-[10px] text-[#64748B] font-mono">
                    Markdown Format Supported
                  </span>
                </div>
                
                {/* Premium Upgraded Editor Toolbar */}
                <div className="flex flex-wrap items-center gap-1 p-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-t-xl select-none">
                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('# ')}
                    className="h-7 px-2 text-[10px] font-extrabold rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:bg-[#E8F8F0] hover:text-[#1DB96E] hover:border-[#1DB96E]/30 transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    title="Heading 1 / Title"
                  >
                    <Heading className="w-3 h-3 text-[#64748B]" />
                    <span>H1</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('## ')}
                    className="h-7 px-2 text-[10px] font-extrabold rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:bg-[#E8F8F0] hover:text-[#1DB96E] hover:border-[#1DB96E]/30 transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    title="Heading 2 (Auto TOC Section - ## )"
                  >
                    <Heading className="w-3 h-3 text-[#64748B]" />
                    <span>H2</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('### ')}
                    className="h-7 px-2 text-[10px] font-extrabold rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:bg-[#E8F8F0] hover:text-[#1DB96E] hover:border-[#1DB96E]/30 transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    title="Heading 3 (Auto TOC Sub-section - ### )"
                  >
                    <Heading className="w-3 h-3 text-[#64748B]" />
                    <span>H3</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('#### ')}
                    className="h-7 px-2 text-[10px] font-extrabold rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:bg-[#E8F8F0] hover:text-[#1DB96E] hover:border-[#1DB96E]/30 transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    title="Heading 4 (Auto TOC Deep Sub-section - #### )"
                  >
                    <Heading className="w-3 h-3 text-[#64748B]" />
                    <span>H4</span>
                  </button>
                  
                  <div className="w-px h-4 bg-[#E2E8F0] mx-1 shrink-0" />
                  
                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('**', '**')}
                    className="h-7 w-7 text-xs font-bold rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:bg-[#E8F8F0] hover:text-[#1DB96E] transition-all flex items-center justify-center cursor-pointer"
                    title="Bold (**Text**)"
                  >
                    <span className="font-extrabold">B</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('*', '*')}
                    className="h-7 w-7 text-xs font-serif italic rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:bg-[#E8F8F0] hover:text-[#1DB96E] transition-all flex items-center justify-center cursor-pointer"
                    title="Italic (*Text*)"
                  >
                    <span>I</span>
                  </button>

                  <div className="w-px h-4 bg-[#E2E8F0] mx-1 shrink-0" />

                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('- ')}
                    className="h-7 w-7 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:bg-[#E8F8F0] hover:text-[#1DB96E] transition-all flex items-center justify-center cursor-pointer"
                    title="Bullet List (- Item)"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('1. ')}
                    className="h-7 w-7 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:bg-[#E8F8F0] hover:text-[#1DB96E] transition-all flex items-center justify-center cursor-pointer"
                    title="Numbered List (1. Item)"
                  >
                    <ListOrdered className="w-3.5 h-3.5" />
                  </button>

                  <div className="w-px h-4 bg-[#E2E8F0] mx-1 shrink-0" />

                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('> ')}
                    className="h-7 w-7 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:bg-[#E8F8F0] hover:text-[#1DB96E] transition-all flex items-center justify-center cursor-pointer"
                    title="Editorial Blockquote (> Quote)"
                  >
                    <Quote className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('> **महत्वपूर्ण सूचना:** ')}
                    className="h-7 px-2 text-[9px] font-black rounded-lg bg-[#FFFBEB] text-amber-700 border border-amber-200 hover:bg-amber-100 transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    title="Important Hindi Callout Box"
                  >
                    <AlertTriangle className="w-3 h-3 text-amber-500" />
                    <span>Note (Hi)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('> **Note:** ')}
                    className="h-7 px-2 text-[9px] font-black rounded-lg bg-[#E0F2FE] text-[#2563EB] border border-sky-200 hover:bg-sky-100 transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    title="Important English Callout Box"
                  >
                    <AlertTriangle className="w-3 h-3 text-[#2563EB]" />
                    <span>Note (En)</span>
                  </button>

                  <div className="w-px h-4 bg-[#E2E8F0] mx-1 shrink-0" />

                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('![Caption](', ')')}
                    className="h-7 w-7 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:bg-[#E8F8F0] hover:text-[#1DB96E] transition-all flex items-center justify-center cursor-pointer"
                    title="Insert Image (![Caption](Image URL))"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('[Label](', ')')}
                    className="h-7 w-7 rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:bg-[#E8F8F0] hover:text-[#1DB96E] transition-all flex items-center justify-center cursor-pointer"
                    title="Insert Link ([Label](URL))"
                  >
                    <LinkIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertFormatting('\n---\n')}
                    className="h-7 px-1.5 text-[10px] font-bold rounded-lg bg-[#FFFFFF] border border-[#E2E8F0] text-[#475569] hover:bg-[#E8F8F0] hover:text-[#1DB96E] transition-all flex items-center justify-center cursor-pointer"
                    title="Insert Section Divider (---)"
                  >
                    <span>---</span>
                  </button>
                </div>

                <textarea
                  id="article-content-editor"
                  rows={14}
                  value={formArticle.content || ''}
                  onChange={(e) => setFormArticle(prev => ({ ...prev, content: e.target.value }))}
                  onPaste={handleContentPaste}
                  placeholder="Write beautiful editorial article here... Use headings (## Section), callouts (> **Note:** text), bullets, and inline formatting tools above. Headings automatically build the Table of Contents."
                  className="w-full px-3.5 py-2.5 rounded-b-xl bg-[#F8FAFC] border border-t-0 border-[#E2E8F0] text-xs sm:text-sm font-mono text-[#111827] leading-relaxed focus:border-[#1DB96E] focus:ring-1 focus:ring-[#1DB96E] focus:outline-none resize-y"
                />
              </div>

              {/* LIVE TABLE OF CONTENTS (TOC) PREVIEW FOR ADMIN */}
              <div className="mod-card p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#111827] flex items-center gap-1.5">
                    <ListTree className="w-4 h-4 text-[#1DB96E]" />
                    <span>{isHindi ? "स्वचालित अनुक्रमणिका (Table of Contents Live Preview)" : "Automatic Table of Contents (Live Preview)"}</span>
                  </span>
                  <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#E8F8F0] text-[#16A34A] font-bold whitespace-nowrap">
                    {editorToc.length} {isHindi ? "हेडिंग्स पहचानी गईं" : "Headings detected"}
                  </span>
                </div>

                {editorToc.length > 0 ? (
                  <TableOfContents items={editorToc} variant="preview" />
                ) : (
                  <div className="p-3 rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] flex items-center gap-2.5 text-xs text-[#64748B]">
                    <Sparkles className="w-4 h-4 text-[#1DB96E] shrink-0" />
                    <span>
                      {isHindi 
                        ? "सुझाव: लेख में H2 (##) या H3 (###) हेडिंग्स लिखें — पाठकों के लिए स्वचालित विषय सूची अपने आप तैयार हो जाएगी।" 
                        : "Editorial Tip: Add H2 (##) and H3 (###) headings to your article — the dynamic Table of Contents will generate automatically."}
                    </span>
                  </div>
                )}
              </div>

            </div>

            {/* RIGHT 4 COLS: SETTINGS & METADATA */}
            <div className="lg:col-span-4 space-y-4">
              
              {/* PUBLICATION DATE PICKER */}
              <div className="mod-card p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#111827] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#1DB96E]" />
                    <span>{isHindi ? "प्रकाशन तिथि (Publish Date)" : "Publication Date"}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormArticle(prev => ({ ...prev, publishedAt: new Date().toISOString().split('T')[0] }))}
                    className="text-[10.5px] font-bold text-[#1DB96E] hover:text-[#16A34A] hover:underline whitespace-nowrap"
                  >
                    {isHindi ? "आज (Today)" : "Set Today"}
                  </button>
                </div>

                <input
                  type="date"
                  value={formArticle.publishedAt || ''}
                  onChange={(e) => setFormArticle(prev => ({ ...prev, publishedAt: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#111827] focus:border-[#1DB96E] focus:ring-1 focus:ring-[#1DB96E] focus:outline-none"
                />
                <p className="text-[10.5px] text-[#64748B]">
                  {isHindi 
                    ? "यह तारीख लेख के सबसे ऊपर प्रदर्शित होगी।" 
                    : "This date is prominently displayed at the top of the article."}
                </p>
              </div>

              {/* CATEGORY & FEATURED TOGGLE */}
              <div className="mod-card p-4 space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#111827]">
                    {isHindi ? "श्रेणी (Category)*" : "Category*"}
                  </label>
                  <select
                    value={formArticle.category || 'Digital Safety'}
                    onChange={(e) => setFormArticle(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#111827] focus:border-[#1DB96E] focus:ring-1 focus:ring-[#1DB96E] focus:outline-none"
                  >
                    {DEFAULT_CATEGORIES.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={!!formArticle.isFeatured}
                    onChange={(e) => setFormArticle(prev => ({ ...prev, isFeatured: e.target.checked }))}
                    className="rounded accent-[#1DB96E]"
                  />
                  <span className="text-xs font-bold text-[#111827] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>{isHindi ? "मुख्य लेख बनाएं (Feature on Top)" : "Feature as Top Article"}</span>
                  </span>
                </label>
              </div>

              {/* FEATURED / BANNER IMAGE URL WITH CLOUD DRIVE CONVERTER */}
              <div className="mod-card p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#111827] flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-[#1DB96E]" />
                    <span>{isHindi ? "कवर / बैनर छवि (Google Drive समर्थित)" : "Banner Image (Google Drive supported)"}</span>
                  </label>
                  {formArticle.featuredImage && (
                    <button
                      type="button"
                      onClick={() => setFormArticle(prev => ({ ...prev, featuredImage: '' }))}
                      className="text-[10px] font-bold text-rose-500 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      {isHindi ? "हटाएं" : "Clear"}
                    </button>
                  )}
                </div>

                <div className="relative">
                  <input
                    type="text"
                    value={formArticle.featuredImage || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormArticle(prev => ({ ...prev, featuredImage: val }));
                    }}
                    placeholder={isHindi ? "Google Drive लिंक या https://... इमेज URL" : "Paste Google Drive link or https://..."}
                    className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#111827] focus:border-[#1DB96E] focus:ring-1 focus:ring-[#1DB96E] focus:outline-none"
                  />
                </div>

                {/* Cloud Provider Detection Badge */}
                {formArticle.featuredImage && (
                  <div className="flex items-center gap-1.5 text-[11px] text-[#16A34A] font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
                    <span>
                      {formArticle.featuredImage.includes('drive.google.com') || formArticle.featuredImage.includes('googleusercontent.com')
                        ? (isHindi ? "Google Drive डायरेक्ट CDN लिंक सक्रिय" : "Google Drive Direct CDN converted")
                        : (isHindi ? "इमेज लिंक मान्य" : "Direct image link active")}
                    </span>
                  </div>
                )}

                {/* Live Banner Image Preview */}
                {formArticle.featuredImage && (
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                      {isHindi ? "लाइव बैनर प्रीव्यू" : "Live Banner Preview"}:
                    </div>
                    <div className="relative aspect-video rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-center">
                      <img
                        src={getDirectCloudImageUrl(formArticle.featuredImage)}
                        alt="Article Banner Preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain bg-[#F8FAFC]"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent && !parent.querySelector('.img-err-tip')) {
                            const errDiv = document.createElement('div');
                            errDiv.className = 'img-err-tip p-3 text-center text-[11px] text-amber-600 space-y-1';
                            errDiv.innerHTML = '<p class="font-bold">⚠️ छवि लोड नहीं हो सकी</p><p class="text-[10px] text-slate-400">कृपया गूगल ड्राइव में फाइल की शेयरिंग को "Anyone with the link can view" करें।</p>';
                            parent.appendChild(errDiv);
                          }
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Friendly instruction tip */}
                <p className="text-[10px] text-[#64748B] leading-relaxed bg-[#F8FAFC] p-2.5 rounded-xl border border-[#E2E8F0]">
                  💡 <strong>Google Drive टिप:</strong> {isHindi ? "गूगल ड्राइव में इमेज पर राइट-क्लिक करें > Share > General Access को 'Anyone with the link' पर सेट करें, फिर लिंक कॉपी करके यहां पेस्ट कर दें।" : "Right-click image in Google Drive > Share > Set 'Anyone with the link' can view > Copy Link and paste here."}
                </p>
              </div>

              {/* TAGS MANAGEMENT */}
              <div className="mod-card p-4 space-y-2.5">
                <label className="text-xs font-bold text-[#111827] flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-[#1DB96E]" />
                  <span>Tags</span>
                </label>

                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
                    placeholder="Add tag and press Enter"
                    className="flex-1 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#111827] focus:border-[#1DB96E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3 py-1.5 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(formArticle.tags || []).map((t) => (
                    <span key={t} className="px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[11px] font-bold flex items-center gap-1 whitespace-nowrap">
                      #{t}
                      <button type="button" onClick={() => handleRemoveTag(t)} className="hover:text-rose-500 cursor-pointer">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* AUTHOR ATTRIBUTION SETTINGS */}
              <div className="mod-card p-4 space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#E8F8F0] border border-[#1DB96E]/25 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4 text-[#1DB96E]" />
                  </div>
                  <div>
                    <span className="text-xs font-bold block text-[#111827]">
                      {formArticle.authorName || 'Less Creation Editorial'}
                    </span>
                    <span className="text-[10px] text-[#64748B] flex items-center gap-1 font-medium">
                      <PenTool className="w-2.5 h-2.5 text-[#1DB96E]" />
                      By Less Team
                    </span>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewArticle && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="max-w-4xl w-full h-[90vh] bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl overflow-hidden flex flex-col shadow-2xl">
            
            <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between shrink-0 bg-[#F8FAFC]">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#1DB96E]" />
                <span className="text-xs font-bold uppercase tracking-widest text-[#111827]">
                  {previewArticle.category} • Editorial Preview Mode
                </span>
              </div>
              <button
                onClick={() => setPreviewArticle(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#111827] hover:bg-[#E2E8F0]/50 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#FFFFFF]">
              <ArticleRenderer
                title={previewArticle.title}
                excerpt={previewArticle.excerpt}
                content={previewArticle.content}
                category={previewArticle.category}
                publishedAt={previewArticle.publishedAt}
                createdAt={previewArticle.createdAt}
                readingTime={previewArticle.readingTime || '5 min read'}
                featuredImage={previewArticle.featuredImage}
                tags={previewArticle.tags}
                onBack={undefined}
                feedbackSystem={{
                  usefulYesCount: previewArticle.usefulYesCount || 0,
                  usefulNoCount: previewArticle.usefulNoCount || 0,
                  userVote: null,
                  feedbackSubmitted: false,
                  onVote: () => {}
                }}
                socialShareSystem={{
                  currentUrl: '#',
                  onCopyLink: () => {},
                  copiedShare: false,
                  onShareWhatsApp: () => {},
                  onShareTelegram: () => {},
                  onShareX: () => {}
                }}
              />
            </div>

            <div className="p-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2 shrink-0">
              {onNavigate && (
                <button
                  onClick={() => {
                    const slug = previewArticle.slug;
                    setPreviewArticle(null);
                    onNavigate('article-detail', { slug });
                  }}
                  className="px-4 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in Full Live Reader</span>
                </button>
              )}
              <button
                onClick={() => setPreviewArticle(null)}
                className="ml-auto px-4 py-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] hover:bg-[#F1F5F9] text-[#475569] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                Close Preview
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
