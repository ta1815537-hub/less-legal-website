import React, { useState, useEffect, useRef } from 'react';
import { ToolDefinition } from '../../types';
import { searchTools, TOOLS_REGISTRY } from '../../tools/toolRegistry';
import { 
  Search, X, Clock, ArrowRight, CornerDownRight, 
  Lightbulb, FileText, Image as ImageIcon, Calculator, QrCode, 
  Flame, ShieldAlert
} from '../icons/XmlIcons';
import { useLanguage } from '../../context/LanguageContext';
import { motion, AnimatePresence } from 'motion/react';

interface TaskDiscoveryWidgetProps {
  onSelectTool?: (tool: ToolDefinition) => void;
}

const STORAGE_RECENT_KEY = 'less_creation_recent_tools';

export const TaskDiscoveryWidget: React.FC<TaskDiscoveryWidgetProps> = ({
  onSelectTool
}) => {
  const { language, pick } = useLanguage();
  const isHindi = language === 'hi';
  
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load recently used tools from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_RECENT_KEY);
      if (stored) {
        setRecentSlugs(JSON.parse(stored));
      }
    } catch {}
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Standard handler to launch a tool
  const handleLaunchTool = (tool: ToolDefinition) => {
    // Save to recently used list
    try {
      const updated = [tool.slug, ...recentSlugs.filter(s => s !== tool.slug)].slice(0, 6);
      localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(updated));
      setRecentSlugs(updated);
    } catch {}

    if (onSelectTool) {
      onSelectTool(tool);
    } else {
      // Trigger navigation with history popstate
      try {
        const url = new URL(window.location.origin + '/tools');
        url.searchParams.set('tool', tool.slug);
        window.history.pushState({}, '', url.toString());
        window.dispatchEvent(new Event('popstate'));
      } catch {
        window.location.href = `/tools?tool=${tool.slug}`;
      }
    }
  };

  // Autocomplete search results
  const searchResults = query.trim() ? searchTools(query).slice(0, 5) : [];

  const recentTools = recentSlugs
    .map(slug => TOOLS_REGISTRY.find(t => t.slug === slug))
    .filter((t): t is ToolDefinition => Boolean(t))
    .slice(0, 4);

  // Guided task categories with high user intent phrases (Hindi + English)
  const GUIDED_TASKS = [
    {
      icon: FileText,
      title: pick('PDF & Documents', 'पीडीएफ काम (PDF Utilities)', 'PDF ও ডকুমেন্টস'),
      color: 'bg-[#E0F2FE] text-[#2563EB]',
      tasks: [
        { label: pick('Make PDF smaller in size', 'पीडीएफ फाइल का साइज छोटा करें', 'PDF ফাইলের সাইজ ছোট করুন'), slug: 'pdf-compress' },
        { label: pick('Combine multiple PDFs into one', 'कई पीडीएफ फाइलों को एक साथ जोड़ें', 'একাধিক PDF একসাথে যুক্ত করুন'), slug: 'pdf-merge' },
        { label: pick('Extract pages from any PDF', 'पीडीएफ से कुछ पेज अलग करें', 'PDF থেকে নির্দিষ্ট পৃষ্ঠা আলাদা করুন'), slug: 'pdf-split' },
        { label: pick('Convert photo/images to PDF', 'फोटो से पीडीएफ दस्तावेज बनाएं', 'ছবি থেকে PDF তৈরি করুন'), slug: 'images-to-pdf' },
      ]
    },
    {
      icon: ImageIcon,
      title: pick('Photos & Images', 'इमेज व फोटो काम', 'ছবি ও ইমেজ'),
      color: 'bg-[#E8F8F0] text-[#16A34A]',
      tasks: [
        { label: pick('Reduce photo KB file size', 'फोटो का केबी (KB) साइज घटाएं', 'ছবির KB সাইজ কমান'), slug: 'image-compressor' },
        { label: pick('Resize picture pixel dimensions', 'फोटो की चौड़ाई-ऊंचाई बदलें', 'ছবির মাপ (পিক্সেল) পরিবর্তন করুন'), slug: 'image-resizer' },
        { label: pick('Convert JPG to PNG or WebP', 'फोटो फॉर्मेट बदलें (JPG ⇆ WebP)', 'JPG থেকে PNG বা WebP রূপান্তর'), slug: 'image-converter' },
        { label: pick('Crop picture to square or 16:9', 'फोटो को चौकोर या फ्री क्रॉप करें', 'ছবি বর্গাকার বা ১৬:৯ অনুপাতে ক্রপ করুন'), slug: 'image-crop' },
      ]
    },
    {
      icon: Calculator,
      title: pick('Finance & Calculators', 'हिसाब-किताब व कैलकुलेटर', 'হিসাব ও ক্যালকুলেটর'),
      color: 'bg-[#FEF3C7] text-[#D97706]',
      tasks: [
        { label: pick('Calculate home/car loan EMI', 'लोन की मासिक किस्त (EMI) निकालें', 'হোম/কার লোনের EMI হিসাব করুন'), slug: 'emi-calculator' },
        { label: pick('Add/Remove GST tax from bill', 'बिल का जीएसटी (GST) टैक्स निकालें', 'বিল থেকে GST কর যোগ বা বাদ দিন'), slug: 'gst-calculator' },
        { label: pick('Convert Bigha, Guntha to Acre', 'बीघा, गुंठा को एकड़ में बदलें', 'বিঘা ও গুনঠা থেকে একরে রূপান্তর'), slug: 'unit-converter' },
        { label: pick('Calculate exact age & countdown', 'अपनी सटीक उम्र व जन्मदिन निकालें', 'সঠিক বয়স ও জন্মদিন গণনা করুন'), slug: 'age-calculator' },
      ]
    },
    {
      icon: QrCode,
      title: pick('Digital & Security', 'डिजिटल एवं सुरक्षा टूल्स', 'ডিজিটাল ও নিরাপত্তা'),
      color: 'bg-[#EDE9FE] text-[#7C3AED]',
      tasks: [
        { label: pick('Make UPI payment QR code', 'दुकान का यूपीआई भुगतान क्यूआर बनाएं', 'দোকানের UPI পেমেন্ট QR তৈরি করুন'), slug: 'qr-generator' },
        { label: pick('Create Wi-Fi QR password code', 'वाई-फाई पासवर्ड का क्यूआर बनाएं', 'Wi-Fi পাসওয়ার্ড QR কোড তৈরি করুন'), slug: 'qr-generator' },
        { label: pick('Generate uncrackable password', 'मजबूत और सुरक्षित पासवर्ड बनाएं', 'শক্তিশালী ও নিরাপদ পাসওয়ার্ড তৈরি করুন'), slug: 'password-generator' },
        { label: pick('Scan QR code from photo/camera', 'कैमरे से क्यूआर कोड स्कैन करें', 'ছবি বা ক্যামেরা থেকে QR স্ক্যান করুন'), slug: 'qr-scanner' },
      ]
    }
  ];

  // Quick popular search triggers
  const POPULAR_SEARCHES = [
    { label: pick('Merge PDF', 'मर्ज पीडीएफ', 'PDF মার্জ'), slug: 'pdf-merge' },
    { label: pick('Compress PDF', 'कंप्रेस पीडीएफ', 'PDF কম্প্রেস'), slug: 'pdf-compress' },
    { label: pick('Loan EMI', 'लोन ईएमआई', 'লোন EMI'), slug: 'emi-calculator' },
    { label: pick('GST Bill Tax', 'जीएसटी बिल', 'GST বিল কর'), slug: 'gst-calculator' },
    { label: pick('UPI QR Generator', 'क्यूआर कोड बनाएं', 'UPI QR তৈরি করুন'), slug: 'qr-generator' },
    { label: pick('Count Words', 'वर्ड काउंटर', 'শব্দ গণনা'), slug: 'word-counter' },
    { label: pick('Photo Resize', 'फोटो रिसाइज', 'ছবি রিসাইজ'), slug: 'image-resizer' }
  ];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 select-none" ref={containerRef}>
      
      {/* Search Input and Autocomplete Dropdown */}
      <div className="relative">
        
        {/* Task Input Frame */}
        <div className={`flex items-center gap-3.5 px-4.5 py-4 rounded-2xl bg-white border transition-all duration-300 shadow-[0_4px_16px_rgba(15,23,42,0.04)] ${
          isFocused 
            ? 'border-[#1DB96E] ring-4 ring-[#1DB96E]/10 shadow-[0_10px_28px_rgba(29,185,110,0.08)]' 
            : 'border-slate-200 hover:border-[#1DB96E]/60'
        }`}>
          <Search className={`w-5.5 h-5.5 transition-colors shrink-0 ${isFocused ? 'text-[#1DB96E]' : 'text-slate-400'}`} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            placeholder={isHindi ? 'आपको क्या काम करना है? जैसे: "pdf small karna hai", "emi calculate"...' : 'What do you want to do? e.g. "make pdf smaller", "calculate loan emi", "make upi qr"...'}
            className="w-full bg-transparent text-sm sm:text-base font-semibold text-[#111827] placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          
          <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-[#16A34A] border border-[#1DB96E]/25 px-2.5 py-1 rounded-full bg-[#E8F8F0] whitespace-nowrap shrink-0">
            100% PRIVATE
          </span>
        </div>

        {/* Dynamic Search Autocomplete Dropdown */}
        <AnimatePresence>
          {isFocused && (
            <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.12)] overflow-hidden z-40 max-h-[420px] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
              
              {/* If Query Is Empty: Show Recent and Popular */}
              {!query.trim() ? (
                <div className="p-4.5 space-y-4">
                  
                  {/* Recently Used Tools */}
                  {recentTools.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#1DB96E]" />
                        <span>{isHindi ? 'हाल ही में किए गए कार्य' : 'Recently Done Tasks'}</span>
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {recentTools.map((tool) => (
                          <button
                            key={tool.id}
                            onClick={() => handleLaunchTool(tool)}
                            className="text-left p-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#E8F8F0] border border-slate-200/80 hover:border-[#1DB96E]/35 transition-all flex items-center justify-between gap-2 cursor-pointer group"
                          >
                            <span className="text-xs font-bold text-[#111827] group-hover:text-[#16A34A] truncate">
                              {isHindi && tool.nameHi ? tool.nameHi : tool.name}
                            </span>
                            <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-wide shrink-0">
                              {tool.categoryLabel}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Popular Searches */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span>{isHindi ? 'अक्सर की जाने वाली खोजें' : 'Frequent Task Keywords'}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_SEARCHES.map((search) => (
                        <button
                          key={search.slug}
                          onClick={() => {
                            const target = TOOLS_REGISTRY.find(t => t.slug === search.slug);
                            if (target) handleLaunchTool(target);
                          }}
                          className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#F8FAFC] text-[#475569] hover:bg-[#E8F8F0] hover:text-[#16A34A] transition-colors border border-slate-200 hover:border-[#1DB96E]/30 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {search.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Privacy Tip Footer */}
                  <div className="pt-3 border-t border-slate-100 text-[10px] text-slate-500 text-center font-medium">
                    {isHindi ? 'सभी खोजें आपके ब्राउज़र में सुरक्षित हैं — कोई डेटा सर्वर पर नहीं भेजा जाता है।' : 'All matching is fully on-device — no search term query leaves your computer or phone.'}
                  </div>

                </div>
              ) : (
                
                /* If Query Exists: Show Filtered Autocomplete Results */
                <div className="p-3 space-y-1">
                  <div className="px-2.5 py-1 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                    {searchResults.length} {isHindi ? 'उपयुक्त टूल्स मिले' : 'Matching Tools Found'}
                  </div>

                  {searchResults.length > 0 ? (
                    searchResults.map((tool) => (
                      <button
                        key={tool.id}
                        onClick={() => handleLaunchTool(tool)}
                        className="w-full text-left p-3 rounded-xl hover:bg-[#F8FAFC] transition-all flex items-center justify-between gap-3 group cursor-pointer border border-transparent hover:border-slate-200"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-sm text-[#111827] group-hover:text-[#16A34A] transition-colors">
                              {isHindi && tool.nameHi ? tool.nameHi : tool.name}
                            </span>
                            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#2563EB] shrink-0">
                              {isHindi && tool.categoryLabelHi ? tool.categoryLabelHi : tool.categoryLabel}
                            </span>
                          </div>
                          <p className="text-xs text-[#64748B] truncate mt-1">
                            {isHindi && tool.descriptionHi ? tool.descriptionHi : tool.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 font-bold text-xs text-[#16A34A] group-hover:translate-x-0.5 transition-transform shrink-0 whitespace-nowrap">
                          <span>{tool.cta ? tool.cta : (isHindi ? 'शुरू करें' : 'Launch')}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="p-6 text-center text-slate-500 space-y-2">
                      <ShieldAlert className="w-8 h-8 mx-auto text-amber-500" />
                      <p className="text-xs font-bold text-[#111827]">{isHindi ? 'कोई मिलान नहीं मिला' : 'No tools matched your exact description'}</p>
                      <p className="text-[11px] text-slate-500">{isHindi ? 'कृपया आसान शब्दों में टाइप करें या नीचे सूचीबद्ध मुख्य कार्यों को देखें।' : 'Try using simpler keywords or look at our task list below.'}</p>
                    </div>
                  )}

                </div>
              )}

            </div>
          )}
        </AnimatePresence>

      </div>

      {/* Guided Bento Grid: Common User Intent Flows */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-widest text-[#475569] flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4 text-[#1DB96E]" />
            <span>{isHindi ? 'मैं चाहता हूँ (I want to...)' : 'Task-First Discovery — I want to:'}</span>
          </h3>
          <span className="text-[10px] text-slate-500 font-bold">{isHindi ? 'तुरंत शुरू करें (क्लिक करें)' : 'Instant One-Click Launch'}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GUIDED_TASKS.map((group, idx) => (
            <div 
              key={idx}
              className="mod-card p-5 flex flex-col justify-between space-y-4"
            >
              {/* Category Header */}
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-xl ${group.color}`}>
                  <group.icon className="w-5 h-5" />
                </div>
                <h4 className="font-extrabold text-sm text-[#111827] border-l-[3px] border-[#1DB96E] pl-2.5">
                  {group.title}
                </h4>
              </div>

              {/* Action Intent Task Rows */}
              <div className="space-y-2">
                {group.tasks.map((task, taskIdx) => (
                  <button
                    key={taskIdx}
                    onClick={() => {
                      const tool = TOOLS_REGISTRY.find(t => t.slug === task.slug);
                      if (tool) handleLaunchTool(tool);
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#E8F8F0] border border-slate-200/80 hover:border-[#1DB96E]/35 transition-all flex items-center gap-2 group cursor-pointer"
                  >
                    <CornerDownRight className="w-3.5 h-3.5 text-[#1DB96E] group-hover:translate-x-0.5 transition-transform shrink-0" />
                    <span className="text-xs font-bold text-[#334155] group-hover:text-[#16A34A] truncate">
                      {task.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
