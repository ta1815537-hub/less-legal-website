import React, { useState, useEffect } from 'react';
import { PageRoute } from '../types';
import { Mail, Youtube, Instagram, Facebook } from './icons/XmlIcons';
import { LTLogo } from './LTLogo';
import { useLanguage } from '../context/LanguageContext';
import { adminStorage, SocialChannelLink, DEFAULT_SOCIAL_CHANNELS } from '../utils/adminStorage';

interface FooterProps {
  onNavigate: (route: PageRoute, params?: any) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';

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
    <footer className="bg-white text-[#475569] border-t border-slate-200/90 pb-20 sm:pb-12 pt-10 sm:pt-14 w-full mt-auto shrink-0 select-none relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Brand Row */}
        <div className="pb-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <LTLogo className="w-9 h-9 shrink-0" />
            <div className="font-display text-lg font-extrabold text-[#111827] tracking-tight leading-none">
              Less Creation
            </div>
          </div>
          <span className="text-xs font-medium text-[#64748B]">
            {isHindi ? 'मुश्किल कामों को आसान बनाने वाली तकनीक' : 'Technology That Makes Difficult Things Simple'}
          </span>
        </div>

        {/* Directory Links Grid: 5 Columns */}
        <div className="py-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8">
          
          {/* Utilities */}
          <div className="space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#111827] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1DB96E]" />
              <span>{isHindi ? 'उत्पाद व टूल्स' : 'Utilities'}</span>
            </h3>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <button onClick={() => onNavigate('tools')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {isHindi ? 'संपूर्ण 29 टूल्स डायरेक्टरी' : 'All 29+ Local Tools'}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('premium')} className="text-[#16A34A] hover:text-[#15803D] transition-colors cursor-pointer text-left font-bold">
                  {isHindi ? 'लाइफटाइम पास (₹99)' : 'Lifetime Pass (₹99)'}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('download')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {isHindi ? 'एंड्रॉयड ऐप डाउनलोड' : 'Android App Download'}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {isHindi ? 'हमारे बारे में' : 'About Less Creation'}
                </button>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#111827] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
              <span>{isHindi ? 'विधिक संसाधन' : 'Resources'}</span>
            </h3>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <button onClick={() => onNavigate('articles')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {isHindi ? 'लेख व साइबर सुरक्षा गाइड' : 'Cyber Safety Guides'}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('founder')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {isHindi ? 'संस्थापक विवरण' : 'Founder Dossier'}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {isHindi ? 'सहायता और संपर्क' : 'Contact & Support'}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('careers')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {isHindi ? 'करियर एवं नियुक्ति' : 'Careers'}
                </button>
              </li>
            </ul>
          </div>

          {/* Legal Policies */}
          <div className="space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#111827]">
              {isHindi ? 'कानूनी नीतियां' : 'Legal Policies'}
            </h3>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <button onClick={() => onNavigate('privacy')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {isHindi ? 'गोपनीयता नीति' : 'Website Privacy Policy'}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('terms')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {isHindi ? 'सेवा की शर्तें' : 'Terms of Service'}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('refund')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {isHindi ? 'रिफंड व रद्दीकरण' : 'Refund Policy'}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('disclaimer')} className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left">
                  {isHindi ? 'विधिक अस्वीकरण' : 'Legal Disclaimer'}
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('app-delete-account')} className="text-[#475569] hover:text-red-600 transition-colors cursor-pointer text-left">
                  {isHindi ? 'ऐप खाता व डेटा हटाएं' : 'App Account Deletion'}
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
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/aura/terms"
                  onClick={(e) => { e.preventDefault(); onNavigate('aura-terms'); }}
                  className="text-[#475569] hover:text-[#16A34A] transition-colors cursor-pointer text-left inline-block whitespace-nowrap"
                >
                  Terms &amp; Conditions
                </a>
              </li>
              <li>
                <a
                  href="/aura/delete-account"
                  onClick={(e) => { e.preventDefault(); onNavigate('aura-delete-account'); }}
                  className="text-[#475569] hover:text-red-600 transition-colors cursor-pointer text-left inline-block whitespace-nowrap"
                >
                  Delete Account &amp; Data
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
              {isHindi ? 'संपर्क व सोशल' : 'Connect'}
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
          </div>
        </div>

        {/* Bottom Copyright & Support Bar */}
        <div className="pt-6 pb-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <a
              href="mailto:support@lesscreation.com"
              className="inline-flex items-center px-3 py-1 rounded-full bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-emerald-200 text-[#15803D] font-mono text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap"
              title="Support"
            >
              <span className="lowercase tracking-tight">support@lesscreation.com</span>
            </a>

            <span className="text-[#64748B] font-medium whitespace-nowrap">
              © 2026 Less Creation. All rights reserved.
            </span>
          </div>

          <span className="text-[#64748B] font-mono text-[10px] whitespace-nowrap">
            {isHindi ? '100% ऑन-डिवाइस गोपनीयता' : '100% On-Device Privacy'}
          </span>
        </div>

      </div>
    </footer>
  );
};
