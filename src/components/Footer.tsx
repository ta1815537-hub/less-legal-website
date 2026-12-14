import React, { useState, useEffect } from 'react';
import { PageRoute } from '../types';
import { Mail, Youtube, Instagram, Facebook } from './icons/XmlIcons';
import { LTLogo } from './LTLogo';
import { useLanguage } from '../context/LanguageContext';
import { adminStorage, SocialChannelLink, DEFAULT_SOCIAL_CHANNELS } from '../utils/adminStorage';
import { motion } from 'motion/react';

interface FooterProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { pick } = useLanguage();

  const [socialLinks, setSocialLinks] = useState<SocialChannelLink[]>(DEFAULT_SOCIAL_CHANNELS);

  useEffect(() => {
    adminStorage.fetchSocialChannelsFromCloud().catch(() => {});
    const unsub = adminStorage.subscribeToSocialChannels((channels) => {
      if (channels && channels.length > 0) {
        setSocialLinks(channels);
      }
    });
    return () => unsub();
  }, []);

  const getChannelUrl = (platform: SocialChannelLink['platform'], fallback: string) => {
    const found = socialLinks.find(c => c.platform === platform && c.isActive !== false && c.url?.trim());
    return found ? found.url : fallback;
  };

  const facebookUrl = getChannelUrl('facebook', 'https://facebook.com/lesscreation');
  const instagramUrl = getChannelUrl('instagram', 'https://instagram.com/lesscreation');
  const youtubeUrl = getChannelUrl('youtube', 'https://youtube.com/@lesscreation');
  const twitterUrl = getChannelUrl('twitter', 'https://x.com/lesscreation');

  return (
    <footer
      id="global-site-footer"
      className="bg-white text-[#475569] border-t border-slate-200/90 pb-5 pt-7 sm:pt-8 w-full mt-auto shrink-0 select-none relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Brand Row */}
        <div className="pb-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
          <div className="flex items-center gap-3">
            <LTLogo className="w-9 h-9 shrink-0" />
            <motion.div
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
              className="font-display text-lg font-extrabold tracking-tight leading-none whitespace-nowrap"
            >
              Less Creation
            </motion.div>
          </div>
          <span className="text-sm sm:text-base tracking-tight leading-none whitespace-nowrap">
            <span
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              className="font-semibold italic text-[#334155]"
            >
              Where Law Meets
            </span>{' '}
            <span
              style={{ fontFamily: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif" }}
              className="font-extrabold tracking-[-0.025em] bg-gradient-to-r from-[#059669] to-[#1DB96E] bg-clip-text text-transparent"
            >
              Technology
            </span>
          </span>
        </div>

        {/* Directory Links Grid: 5 Columns */}
        <div className="py-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8">
          {/* Utilities */}
          <div className="space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#111827] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1DB96E]" />
              <span>{pick('Utilities', 'उत्पाद व टूल्स', 'পণ্য ও টুলস')}</span>
            </h3>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <button onClick={() => onNavigate('tools')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {pick('All 29+ Local Tools', 'संपूर्ण 29 टूल्स डायरेक्टरी', 'সমস্ত ২৯+ লোকাল টুলস')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('premium')} className="text-[#16A34A] hover:text-[#15803D] transition-colors cursor-pointer text-left font-bold">
                  {pick('Lifetime Pass (₹99)', 'लाइफटाइम पास (₹99)', 'লাইফটাইম পাস (₹৯৯)')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('download')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {pick('Android App Download', 'एंड्रॉयड ऐप डाउनलोड', 'অ্যান্ড্রয়েড অ্যাপ ডাউনলোড')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {pick('About Less Creation', 'हमारे बारे में', 'আমাদের সম্পর্কে')}
                </button>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#111827] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
              <span>{pick('Resources', 'विधिक संसाधन', 'রিসোর্স')}</span>
            </h3>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <button onClick={() => onNavigate('articles')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {pick('Cyber Safety Guides', 'लेख व साइबर सुरक्षा गाइड', 'সাইবার সুরক্ষা গাইড')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('founder')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {pick('Founder Dossier', 'संस्थापक विवरण', 'প্রতিষ্ঠাতার পরিচিতি')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('advice-chat')} className="text-[#16A34A] hover:text-[#15803D] transition-colors cursor-pointer text-left font-bold">
                  {pick('Advice Chat Room', 'सलाह चैट रूम', 'পরামর্শ চ্যাট রুম')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {pick('Contact & Support', 'सहायता और संपर्क', 'সহায়তা ও যোগাযোগ')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('careers')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {pick('Careers', 'करियर एवं नियुक्ति', 'ক্যারিয়ার')}
                </button>
              </li>
            </ul>
          </div>

          {/* Legal Policies */}
          <div className="space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#111827]">
              {pick('Legal Policies', 'कानूनी नीतियां', 'আইনি নীতিমালা')}
            </h3>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <button onClick={() => onNavigate('privacy')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {pick('Website Privacy Policy', 'गोपनीयता नीति', 'ওয়েবসাইট গোপনীয়তা নীতি')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('app-privacy')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {pick('Less Legal App Privacy', 'लेस लीगल ऐप गोपनीयता', 'Less Legal অ্যাপ গোপনীয়তা')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('terms')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {pick('Terms of Service', 'सेवा की शर्तें', 'ব্যবহারের শর্তাবলী')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('refund')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {pick('Refund Policy', 'रिफंड व रद्दीकरण', 'রিফান্ড নীতি')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('disclaimer')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {pick('Legal Disclaimer', 'विधिक अस्वीकरण', 'আইনি সতর্কীকরণ')}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('app-delete-account')} className="text-[#475569] hover:text-red-600 transition-colors cursor-pointer text-left">
                  {pick('App Account Deletion', 'ऐप खाता व डेटा हटाएं', 'অ্যাপ অ্যাকাউন্ট মুছুন')}
                </button>
              </li>
            </ul>
          </div>

          {/* AURA App Legal */}
          <div className="space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#111827] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1DB96E]" />
              <span>AURA App Legal</span>
            </h3>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <a
                  href="/aura/privacy-policy"
                  onClick={(e) => { e.preventDefault(); onNavigate('aura-privacy'); }}
                  className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left inline-block whitespace-nowrap"
                >
                  {pick('Privacy Policy', 'गोपनीयता नीति', 'গোপনীয়তা নীতি')}
                </a>
              </li>
              <li>
                <a
                  href="/aura/terms"
                  onClick={(e) => { e.preventDefault(); onNavigate('aura-terms'); }}
                  className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left inline-block whitespace-nowrap"
                >
                  {pick('Terms & Conditions', 'नियम और शर्तें', 'শর্তাবলী')}
                </a>
              </li>
              <li>
                <a
                  href="/aura/delete-account"
                  onClick={(e) => { e.preventDefault(); onNavigate('aura-delete-account'); }}
                  className="text-[#475569] hover:text-red-600 transition-colors cursor-pointer text-left inline-block whitespace-nowrap"
                >
                  {pick('Delete Account & Data', 'खाता और डेटा हटाएं', 'অ্যাকাউন্ট ও ডেটা মুছুন')}
                </a>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('download', { app: 'aura' })}
                  className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left whitespace-nowrap font-semibold"
                >
                  AURA (Aug Pro) App
                </button>
              </li>
            </ul>
          </div>

          {/* Connect */}
          <div className="space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#111827]">
              {pick('Connect', 'संपर्क व सोशल', 'যোগাযোগ ও সোশ্যাল')}
            </h3>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-8 h-8 rounded-full bg-[#F8FAFC] hover:bg-[#ECFDF5] text-[#475569] hover:text-[#16A34A] border border-slate-200 hover:border-emerald-300 flex items-center justify-center transition-all cursor-pointer"
                title="Facebook"
              >
                <Facebook className="w-3.5 h-3.5" />
              </a>

              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-8 h-8 rounded-full bg-[#F8FAFC] hover:bg-[#ECFDF5] text-[#475569] hover:text-[#16A34A] border border-slate-200 hover:border-emerald-300 flex items-center justify-center transition-all cursor-pointer"
                title="Instagram"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>

              <a
                href="mailto:support@lesscreation.com"
                aria-label="Email"
                className="w-8 h-8 rounded-full bg-[#F8FAFC] hover:bg-[#ECFDF5] text-[#475569] hover:text-[#16A34A] border border-slate-200 hover:border-emerald-300 flex items-center justify-center transition-all cursor-pointer"
                title="Email Support"
              >
                <Mail className="w-3.5 h-3.5" />
              </a>

              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-8 h-8 rounded-full bg-[#F8FAFC] hover:bg-[#ECFDF5] text-[#475569] hover:text-[#16A34A] border border-slate-200 hover:border-emerald-300 flex items-center justify-center transition-all cursor-pointer"
                title="YouTube"
              >
                <Youtube className="w-3.5 h-3.5" />
              </a>

              <a
                href={twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X (Twitter)"
                className="w-8 h-8 rounded-full bg-[#F8FAFC] hover:bg-[#ECFDF5] text-[#475569] hover:text-[#16A34A] border border-slate-200 hover:border-emerald-300 flex items-center justify-center transition-all cursor-pointer"
                title="X (Twitter)"
              >
                <span className="text-xs font-bold leading-none">𝕏</span>
              </a>
            </div>

            <div className="pt-2">
              <a
                href="mailto:support@lesscreation.com"
                className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-emerald-200 text-[#15803D] font-mono text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap"
                title="Support Email"
              >
                <span className="lowercase tracking-tight">support@lesscreation.com</span>
              </a>
            </div>
          </div>
        </div>

        {/* Compact Formal "Our Partners" Strip with Realistic PNG Icons */}
        <div className="py-3.5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A] shrink-0">
            {pick('Our Partners', 'हमारे सहयोगी', 'আমাদের অংশীদার')}
          </span>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2">
            {[
              '/icons/partners/partner-legal.png',
              '/icons/partners/partner-cyber.png',
              '/icons/partners/partner-civic.png',
              '/icons/partners/partner-academic.png',
            ].map((pngSrc, idx) => (
              <div
                key={pngSrc}
                className="h-8 px-2.5 rounded-md bg-[#F8FAFC] border border-slate-200/90 inline-flex items-center gap-1.5 shrink-0"
              >
                <img
                  src={pngSrc}
                  alt={`Partner ${idx + 1}`}
                  className="w-4.5 h-4.5 object-contain shrink-0"
                />
                <span className="text-[10px] font-semibold text-[#475569] whitespace-nowrap">
                  Coming Soon
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Centered Copyright Strip with Safe Bottom Clearance */}
        <div className="pt-4 pb-3 border-t border-slate-100 flex items-center justify-center text-center text-[11px]">
          <span className="text-[#64748B] font-medium whitespace-nowrap">
            © 2026 Less Creation. {pick('All rights reserved.', 'सर्वाधिकार सुरक्षित।', 'সর্বস্বত্ব সংরক্ষিত।')}
          </span>
        </div>
      </div>
    </footer>
  );
};
