import React, { useState, useEffect } from 'react';
import { PageRoute } from '../types';
import { 
  CheckCircle2, ArrowLeft, 
  MapPin, Clock, Laptop, HeartHandshake, 
  Code, Palette, Scale, Mail, 
  Check, Copy, ChevronRight, Lock, Server, Send
} from '../components/icons/XmlIcons';
import { RealisticEmailIcon } from '../components/icons/RealisticOptionIcons';
import { ScrollReveal } from '../components/MotionWrappers';
import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { adminStorage, SiteAppConfig } from '../utils/adminStorage';

interface CareersPageProps {
  onNavigate: (route: PageRoute) => void;
}

interface JobOpening {
  id: string;
  titleEn: string;
  titleHi: string;
  category: string;
  type: string;
  location: string;
  status: 'Open' | 'Upcoming';
  descriptionEn: string;
  descriptionHi: string;
  skills: string[];
  icon: React.ElementType;
}

const JOB_OPENINGS: JobOpening[] = [
  {
    id: 'android-dev',
    titleEn: 'Android App Developer (Kotlin / Jetpack)',
    titleHi: 'एंड्रॉयड ऐप डेवलपर (कोट्लिन / जेटपैक)',
    category: 'Engineering',
    type: 'Full-time / Remote',
    location: 'Remote (India)',
    status: 'Upcoming',
    descriptionEn: 'Build high-performance native Android applications, offline-first architectures, SQLite/Room, and smooth UI for Less Legal and future Less Creation apps.',
    descriptionHi: 'लेस लीगल और लेस क्रिएशन के आगामी ऐप्स के लिए हाई-परफॉरमेंस नेटिव एंड्रॉयड ऐप्स, ऑफलाइन आर्किटेक्चर और स्मूथ UI का निर्माण करें।',
    skills: ['Kotlin', 'Android SDK', 'Jetpack Compose / XML', 'Room DB', 'Material 3'],
    icon: Code,
  },
  {
    id: 'react-frontend',
    titleEn: 'Frontend / Full-Stack Engineer (React & TS)',
    titleHi: 'फ्रंटएंड / फुल-स्टैक इंजीनियर (रिएक्ट व टीएस)',
    category: 'Engineering',
    type: 'Full-time / Remote',
    location: 'Remote (India)',
    status: 'Upcoming',
    descriptionEn: 'Craft aesthetic web platforms, fast client interfaces, secure payment gateways, and cloud integrations for the Less Creation digital ecosystem.',
    descriptionHi: 'लेस क्रिएशन के डिजिटल इकोसिस्टम के लिए खूबसूरत वेब प्लेटफॉर्म, तेज यूजर इंटरफेस और सुरक्षित गेटवे इंटीग्रेशन तैयार करें।',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'REST APIs'],
    icon: Laptop,
  },
  {
    id: 'ui-ux-designer',
    titleEn: 'Product & UI/UX Designer',
    titleHi: 'प्रोडक्ट एवं UI/UX डिजाइनर',
    category: 'Design',
    type: 'Remote / Project',
    location: 'Remote (India)',
    status: 'Upcoming',
    descriptionEn: 'Design clean, accessible, modern mobile and web interfaces with top-tier aesthetics, intuitive user flows, and native Indian design sensibilities.',
    descriptionHi: 'भारतीय यूजर्स के लिए सरल, आधुनिक और बेहद आकर्षक मोबाइल व वेब इंटरफेस, आइकन और सहज यूजर फ्लो डिजाइन करें।',
    skills: ['Figma', 'Mobile UI/UX', 'Design Systems', 'Micro-interactions', 'Prototyping'],
    icon: Palette,
  },
  {
    id: 'legal-researcher',
    titleEn: 'Legal Tech & Content Researcher',
    titleHi: 'लीगल टेक व कानूनी कंटेंट रिसर्चर',
    category: 'Legal & Content',
    type: 'Part-time / Remote',
    location: 'Remote (India)',
    status: 'Upcoming',
    descriptionEn: 'Curate, verify, and translate Indian bare acts, legal procedures, land measurement units, and court formats into simplified citizen-friendly guides.',
    descriptionHi: 'भारतीय कानूनों (Bare Acts), अदालती प्रक्रियाओं और भूमि माप प्रणालियों का सत्यापन और सरल हिंदी/अंग्रेजी अनुवाद तैयार करें।',
    skills: ['Indian Law (Bare Acts)', 'Bilingual Hindi/English', 'Legal Drafting', 'Content Writing'],
    icon: Scale,
  },
  {
    id: 'growth-support',
    titleEn: 'User Growth & Customer Experience Specialist',
    titleHi: 'यूजर ग्रोथ एवं कस्टमर सपोर्ट स्पेशलिस्ट',
    category: 'Operations',
    type: 'Remote / Flexible',
    location: 'Remote (India)',
    status: 'Upcoming',
    descriptionEn: 'Engage with our active community of lawyers, students, and citizens, resolve queries, gather product feedback, and expand app reach.',
    descriptionHi: 'वकीलों, छात्रों और नागरिकों की सहायता करें, प्रश्नों का त्वरित समाधान दें और यूजर फीडबैक को प्रोडक्ट टीम तक पहुंचाएं।',
    skills: ['Customer Support', 'Community Engagement', 'Social Media', 'Empathy & Communication'],
    icon: HeartHandshake,
  }
];

export const CareersPage: React.FC<CareersPageProps> = ({ onNavigate }) => {
  const { language, pick } = useLanguage();
  const isHindi = language === 'hi';

  const [siteConfig, setSiteConfig] = useState<SiteAppConfig>(adminStorage.getSiteAppConfig());
  
  useEffect(() => {
    const unsub = adminStorage.listenSiteAppConfig((cfg) => {
      setSiteConfig(cfg);
    });
    return () => unsub();
  }, []);

  const isMaintenanceMode = siteConfig.hiringPortalStatus === 'maintenance' || siteConfig.hiringPortalStatus !== 'open';

  const [selectedRole, setSelectedRole] = useState<string>('android-dev');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    roleId: 'android-dev',
    portfolioUrl: '',
    experience: '1-3 years',
    aboutYou: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId);
    setFormData(prev => ({ ...prev, roleId }));
    const formElement = document.getElementById('career-application-form');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isMaintenanceMode) {
      return;
    }
    if (!formData.fullName.trim() || !formData.email.trim() || !formData.phone.trim()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedJob = JOB_OPENINGS.find(j => j.id === formData.roleId);
      await adminStorage.saveJobApplication({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        roleId: formData.roleId,
        roleTitle: selectedJob ? (isHindi ? selectedJob.titleHi : selectedJob.titleEn) : formData.roleId,
        portfolioUrl: formData.portfolioUrl.trim(),
        experience: formData.experience,
        aboutYou: formData.aboutYou.trim()
      });

      setIsSubmitting(false);
      setIsSuccess(true);
    } catch (err) {
      console.error('Failed to submit job application:', err);
      setIsSubmitting(false);
      setIsSuccess(true);
    }
  };

  const handleCopyHiringEmail = () => {
    navigator.clipboard.writeText('support@lesscreation.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  return (
    <div className="pt-3 sm:pt-5 pb-28 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-10 text-[#111827]">

      {/* Editorial Positions Listing */}
      <div className="mod-card p-6 sm:p-8 rounded-3xl space-y-6">
        <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#111827] tracking-tight border-l-[3px] border-[#1DB96E] pl-3">
            {pick('Open Positions', 'खुली भूमिकाएं', 'খালি পদসমূহ')}
          </h2>
          <span className="px-3 py-1 rounded-full bg-[#E0F2FE] text-[#2563EB] text-xs font-bold whitespace-nowrap">
            {JOB_OPENINGS.length} {pick('Opportunities', 'पद उपलब्ध', 'টি সুযোগ')}
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {JOB_OPENINGS.map((job) => {
            const isSelected = selectedRole === job.id;
            return (
              <div
                key={job.id}
                onClick={() => handleRoleSelect(job.id)}
                className={`py-5 flex flex-col md:flex-row md:items-start justify-between gap-4 cursor-pointer group transition-colors ${
                  isSelected ? 'bg-[#E8F8F0]/60 -mx-4 px-4 rounded-xl border border-[#1DB96E]/25' : 'hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="space-y-1.5 max-w-2xl">
                  <h3 className="text-base sm:text-lg font-bold text-[#111827] group-hover:text-[#16A34A] transition-colors">
                    {isHindi ? job.titleHi : job.titleEn}
                  </h3>
                  <p className="text-xs text-[#64748B] font-medium">
                    {job.location} • {job.type}
                  </p>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed font-normal">
                    {isHindi ? job.descriptionHi : job.descriptionEn}
                  </p>
                  <div className="text-[11px] text-[#64748B] font-medium pt-0.5">
                    <span className="font-bold text-[#475569]">{pick("Skills: ", "कौशल: ", "দক্ষতা: ")}</span>
                    {job.skills.join(', ')}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 self-start md:self-center mt-2 md:mt-0">
                  <span className={`text-xs font-bold uppercase tracking-wider whitespace-nowrap ${isSelected ? 'text-[#16A34A]' : 'text-[#111827] group-hover:text-[#16A34A]'}`}>
                    {isSelected ? pick('Selected', 'चयनित', 'নির্বাচিত') : pick('Apply', 'आवेदन करें', 'আবেদন করুন')}
                  </span>
                  <ChevronRight className={`w-4 h-4 text-slate-400 group-hover:text-[#16A34A] transition-transform ${isSelected ? 'translate-x-1 text-[#16A34A]' : ''}`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Seamless Application Form */}
      <div id="career-application-form" className="scroll-mt-24 mod-card p-6 sm:p-8 rounded-3xl">
        {isSuccess ? (
          <div className="py-10 text-center space-y-4 max-w-md mx-auto">
            <div className="w-12 h-12 rounded-full bg-[#E8F8F0] text-[#16A34A] flex items-center justify-center mx-auto">
              <Check className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#111827]">
              {pick('Application Received', 'आवेदन प्राप्त हुआ!', 'আবেদন গৃহীত হয়েছে!')}
            </h3>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {pick(
                'Thank you for applying. We will review your credentials and contact you directly.',
                'आपके विवरण प्राप्त हो गए हैं। हमारी टीम समीक्षा करने के पश्चात आपसे संपर्क करेगी।',
                'আবেদন করার জন্য ধন্যবাদ। আমাদের টিম পর্যালোচনা করে সরাসরি আপনার সাথে যোগাযোগ করবে।'
              )}
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                onClick={() => setIsSuccess(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:text-[#111827] bg-[#F8FAFC] border border-slate-200 cursor-pointer"
              >
                {pick('Submit Another', 'दूसरा सबमिट करें', 'আরেকটি জমা দিন')}
              </button>
              <button
                onClick={() => onNavigate('home')}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#1DB96E] hover:bg-[#16A34A] cursor-pointer"
              >
                {pick('Go Home', 'मुख्य पृष्ठ', 'হোম পেজ')}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-[#111827] tracking-tight border-l-[3px] border-[#1DB96E] pl-2.5">
                {pick('Application Profile', 'आवेदन फॉर्म', 'আবেদন ফর্ম')}
              </h3>
              {isMaintenanceMode ? (
                <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>{pick('Paused', 'सर्वर मेंटेनेंस', 'সাময়িক বন্ধ')}</span>
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-[#E8F8F0] text-[#16A34A] border border-[#1DB96E]/25 text-xs font-bold whitespace-nowrap inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{pick('Open', 'फॉर्म खुला है', 'ফর্ম খোলা আছে')}</span>
                </span>
              )}
            </div>

            {isMaintenanceMode && (
              <p className="p-3.5 rounded-xl bg-[#FFFBEB] border border-amber-200 text-xs text-amber-800 leading-relaxed font-semibold">
                {pick(
                  'Submissions are temporarily paused for routine server maintenance. Please email your credentials to support@lesscreation.com.',
                  'हार्डवेयर मेंटेनेंस के कारण वर्तमान में ऑनलाइन सबमिशन अनुपलब्ध है। कृपया अपना सीवी सीधे support@lesscreation.com पर भेजें।',
                  'সার্ভার রক্ষণাবেক্ষণের কারণে অনলাইন আবেদন সাময়িকভাবে বন্ধ আছে। অনুগ্রহ করে support@lesscreation.com-এ আপনার সিভি পাঠান।'
                )}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    {pick('Full Name *', 'आपका नाम *', 'আপনার নাম *')}
                  </label>
                  <input
                    type="text"
                    required
                    disabled={isMaintenanceMode}
                    placeholder={pick('e.g. Amit Kumar', 'उदा. अमित कुमार', 'যেমন: অমিত কুমার')}
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] focus:outline-none focus:border-[#1DB96E] disabled:opacity-50"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    {pick('Email *', 'ईमेल आईडी *', 'ইমেল আইডি *')}
                  </label>
                  <input
                    type="email"
                    required
                    disabled={isMaintenanceMode}
                    placeholder="email@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] focus:outline-none focus:border-[#1DB96E] disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Phone */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    {pick('Phone / WhatsApp *', 'संपर्क नंबर *', 'ফোন / হোয়াটসঅ্যাপ *')}
                  </label>
                  <input
                    type="tel"
                    required
                    disabled={isMaintenanceMode}
                    placeholder="+91 9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] focus:outline-none focus:border-[#1DB96E] disabled:opacity-50"
                  />
                </div>

                {/* Selected Role Selector */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    {pick('Role *', 'इच्छित भूमिका *', 'পছন্দের পদ *')}
                  </label>
                  <select
                    disabled={isMaintenanceMode}
                    value={formData.roleId}
                    onChange={(e) => {
                      setFormData({ ...formData, roleId: e.target.value });
                      setSelectedRole(e.target.value);
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] focus:outline-none focus:border-[#1DB96E] cursor-pointer disabled:opacity-50"
                  >
                    {JOB_OPENINGS.map((j) => (
                      <option key={j.id} value={j.id}>
                        {isHindi ? j.titleHi : j.titleEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Portfolio URL */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    {pick('Portfolio / CV Link', 'पोर्टफोलियो / बायोडाटा लिंक', 'পোর্টফোলিও / সিভি লিংক')}
                  </label>
                  <input
                    type="url"
                    disabled={isMaintenanceMode}
                    placeholder="https://drive.google.com/... or GitHub"
                    value={formData.portfolioUrl}
                    onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] focus:outline-none focus:border-[#1DB96E] disabled:opacity-50"
                  />
                </div>

                {/* Experience */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    {pick('Experience', 'कार्य अनुभव', 'কাজের অভিজ্ঞতা')}
                  </label>
                  <select
                    disabled={isMaintenanceMode}
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] focus:outline-none focus:border-[#1DB96E] cursor-pointer disabled:opacity-50"
                  >
                    <option value="Fresher / Student">{pick('Fresher / Student', 'फ्रेशर / विद्यार्थी', 'ফ্রেশার / শিক্ষার্থী')}</option>
                    <option value="1-3 years">{pick('1 - 3 Years', '1 से 3 वर्ष', '১ - ৩ বছর')}</option>
                    <option value="3-5 years">{pick('3 - 5 Years', '3 से 5 वर्ष', '৩ - ৫ বছর')}</option>
                    <option value="5+ years">{pick('5+ Years', '5+ वर्ष', '৫+ বছর')}</option>
                  </select>
                </div>
              </div>

              {/* Message */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  {pick('Tell us about your work or key strengths', 'अपने विषय में संक्षेप में लिखें', 'আপনার কাজ সম্পর্কে সংক্ষেপে লিখুন')}
                </label>
                <textarea
                  rows={3}
                  disabled={isMaintenanceMode}
                  placeholder={pick('Briefly write about your projects or strengths...', 'अपनी प्रमुख कुशलताओं या प्रोजेक्ट्स का वर्णन करें...', 'আপনার প্রোজেক্ট ও দক্ষতা সম্পর্কে লিখুন...')}
                  value={formData.aboutYou}
                  onChange={(e) => setFormData({ ...formData, aboutYou: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs sm:text-sm text-[#111827] focus:outline-none focus:border-[#1DB96E] resize-none disabled:opacity-50"
                />
              </div>

              {/* Submit Buttons */}
              {isMaintenanceMode ? (
                <div className="w-full py-3.5 text-center text-xs font-bold text-[#64748B] border border-slate-200 rounded-xl bg-[#F8FAFC] flex items-center justify-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>{pick('Under Maintenance • Contact via direct email', 'सर्वर मेंटेनेंस पर है • ईमेल द्वारा संपर्क करें', 'রক্ষণাবেক্ষণ চলছে • সরাসরি ইমেলে যোগাযোগ করুন')}</span>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-6 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#1DB96E] hover:bg-[#16A34A] shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>{pick('Submitting...', 'प्रक्रियाधीन...', 'জমা দেওয়া হচ্ছে...')}</span>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>{pick('Submit Application', 'आवेदन सबमिट करें', 'আবেদন জমা দিন')}</span>
                    </>
                  )}
                </button>
              )}
            </form>

            {/* Direct Email Contact */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
              <div className="flex items-center gap-2.5">
                <RealisticEmailIcon className="w-8 h-8 rounded-lg" alt="Support Email" />
                <span>{pick('Or contact:', 'सीधा संपर्क:', 'সরাসরি যোগাযোগ:')}</span>
                <span className="font-bold text-[#111827]">support@lesscreation.com</span>
              </div>
              <button
                type="button"
                onClick={handleCopyHiringEmail}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[#475569] hover:bg-[#E8F8F0] hover:text-[#16A34A] transition-colors cursor-pointer text-[10px] font-bold"
              >
                {copiedEmail ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedEmail ? pick('Copied', 'कॉपी हो गया', 'কপি হয়েছে') : pick('Copy Email', 'ईमेल कॉपी करें', 'ইমেল কপি করুন')}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
