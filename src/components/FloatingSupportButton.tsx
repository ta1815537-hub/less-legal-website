import React, { useState, useEffect, useMemo } from 'react';
import { WhatsApp, X, Clock, AlertTriangle, ArrowRight, Mail, CheckCircle2, ExternalLink } from './icons/XmlIcons';
import { motion, AnimatePresence } from 'motion/react';
import { PageRoute } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface FloatingSupportButtonProps {
  onNavigate: (route: PageRoute) => void;
  visible?: boolean;
}

const WHATSAPP_NUMBER = '8400687272';
const WHATSAPP_INTL_NUMBER = '918400687272';

export const FloatingSupportButton: React.FC<FloatingSupportButtonProps> = ({
  onNavigate,
  visible = true,
}) => {
  const { pick } = useLanguage();
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [nowIst, setNowIst] = useState<Date>(() => getIndianStandardTime());

  function getIndianStandardTime(): Date {
    const d = new Date();
    const utcMs = d.getTime() + d.getTimezoneOffset() * 60000;
    return new Date(utcMs + 330 * 60000); // UTC + 5:30
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setNowIst(getIndianStandardTime());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // Operating Hours: 10:00 AM to 2:00 PM IST (10:00 - 14:00)
  const isOperatingHours = useMemo(() => {
    const hours = nowIst.getHours();
    return hours >= 10 && hours < 14;
  }, [nowIst]);

  const currentIstTimeStr = useMemo(() => {
    return nowIst.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }, [nowIst]);

  const handleOpenWhatsApp = () => {
    const prefilledText = pick(
      'Hello Less Creation & Less Legal Team, I need assistance regarding:',
      'नमस्ते Less Legal / Less Creation टीम, मुझे निम्नलिखित विषय पर सहायता चाहिए:',
      'হ্যালো Less Creation ও Less Legal টিম, আমার সহায়তা প্রয়োজন:'
    );
    const targetUrl = `https://wa.me/${WHATSAPP_INTL_NUMBER}?text=${encodeURIComponent(prefilledText)}`;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    setModalOpen(false);
  };

  const handleGoToContact = () => {
    setModalOpen(false);
    onNavigate('contact');
  };

  return (
    <>
      {/* Floating Realistic WhatsApp Button (Auto-hides cleanly in Footer area) */}
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 18 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed z-40 bottom-[max(3.25rem,calc(env(safe-area-inset-bottom)+2.5rem))] sm:bottom-5 right-3.5 sm:right-6 pointer-events-auto select-none"
          >
            <motion.button
              id="fab-whatsapp-support-button"
              onClick={() => setModalOpen(true)}
              animate={{
                y: [0, -4, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-[#128C7E] via-[#25D366] to-[#4ADE80] text-white flex items-center justify-center shadow-[0_10px_25px_-4px_rgba(37,211,102,0.55),0_4px_12px_rgba(15,23,42,0.15)] border-2 border-white/90 cursor-pointer group"
              aria-label={pick(
                'WhatsApp Helpdesk',
                'व्हाट्सएप सहायता',
                'হোয়াটসঅ্যাপ হেল্পডেস্ক'
              )}
              title={pick(
                'WhatsApp Helpdesk • 10:00 AM - 2:00 PM IST',
                'व्हाट्सएप सहायता • सुबह 10:00 से दोपहर 2:00',
                'হোয়াটসঅ্যাপ সহায়তা • সকাল ১০:০০ - দুপুর ২:০০'
              )}
            >
              {/* Subtle Online Pulse Dot */}
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    isOperatingHours ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-3.5 w-3.5 border-2 border-white ${
                    isOperatingHours ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
              </span>

              <WhatsApp className="w-7 h-7 sm:w-8 sm:h-8 fill-current drop-shadow-xs" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Advisory & Operating Hours Modal Popup */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs cursor-pointer"
            />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-md bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-[0_25px_65px_-12px_rgba(15,23,42,0.35)] overflow-hidden z-10"
            >
              {/* Top Accent Gradient Bar */}
              <div
                className={`h-1.5 w-full ${
                  isOperatingHours
                    ? 'bg-gradient-to-r from-[#128C7E] via-[#25D366] to-[#4ADE80]'
                    : 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500'
                }`}
              />

              <div className="p-5 sm:p-6 space-y-4">
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#E8F8F0] border border-[#25D366]/30 text-[#16A34A] flex items-center justify-center shrink-0">
                      <WhatsApp className="w-6 h-6 fill-current" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-[#111827] leading-snug">
                        {pick('WhatsApp Helpdesk', 'व्हाट्सएप सहायता केंद्र', 'হোয়াটসঅ্যাপ সহায়তা কেন্দ্র')}
                      </h3>
                      <p className="text-[11px] font-semibold text-[#16A34A]">
                        {pick('Official Citizen Support Desk', 'आधिकारिक नागरिक सहायता डेस्क', 'অফিশিয়াল নাগরিক সহায়তা ডেস্ক')}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-[#111827] transition-colors cursor-pointer"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Real-time Working Hours Status Card */}
                <div
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                    isOperatingHours
                      ? 'bg-[#E8F8F0]/70 border-[#25D366]/40 text-[#16A34A]'
                      : 'bg-amber-50/80 border-amber-200 text-amber-800'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>
                      {isOperatingHours
                        ? pick(
                            'Support Active Now (10:00 AM – 2:00 PM IST)',
                            'सहायता अभी सक्रिय है (सुबह 10:00 से दोपहर 2:00)',
                            'সহায়তা এখন সক্রিয় (সকাল ১০:০০ - দুপুর ২:০০ IST)'
                          )
                        : pick(
                            'Outside Support Hours (10:00 AM – 2:00 PM IST)',
                            'सहायता समय समाप्त (कार्य समय: सुबह 10:00 से दोपहर 2:00)',
                            'সহায়তার সময় শেষ (সকাল ১০:০০ - দুপুর ২:০০ IST)'
                          )}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-slate-500 shrink-0">
                    {currentIstTimeStr}
                  </span>
                </div>

                {/* Important Wait & Queue Disclaimer (Mandatory) */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs leading-relaxed text-[#475569]">
                  <div className="flex items-center gap-2 font-bold text-[#111827]">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>
                      {pick(
                        'Important Notice: Replies Are Not Instant',
                        'महत्वपूर्ण सूचना: उत्तर तुरंत नहीं दिया जाएगा',
                        'গুরুত্বপূর্ণ তথ্য: তাৎক্ষণিক উত্তর দেওয়া সম্ভব নয়'
                      )}
                    </span>
                  </div>
                  <p>
                    {pick(
                      'Please note that responses may take time as our team handles multiple citizen inquiries in queue. For advisory and guidance, please be patient.',
                      'कृपया ध्यान दें कि आपके संदेश का उत्तर तुरंत नहीं दिया जाएगा। कई उपयोगकर्ताओं के संदेश कतार में होने के कारण विधिक व तकनीकी सलाह पाने के लिए आपको प्रतीक्षा करनी होगी।',
                      'অনুগ্রহ করে অপেক্ষা করুন কারণ আমাদের কাছে অনেক ব্যবহারকারীর বার্তা রয়েছে। পরামর্শ বা সহায়তার জন্য অনুগ্রহ করে ধৈর্য ধরুন।'
                    )}
                  </p>
                </div>

                {/* Branching based on Working Hours */}
                {isOperatingHours ? (
                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleOpenWhatsApp}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#128C7E] to-[#25D366] hover:opacity-95 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                    >
                      <WhatsApp className="w-4 h-4 fill-current shrink-0" />
                      <span>
                        {pick(
                          'Continue to WhatsApp',
                          'व्हाट्सएप पर जारी रखें',
                          'হোয়াটসঅ্যাপে এগিয়ে যান'
                        )}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={handleGoToContact}
                      className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#475569] hover:text-[#111827] font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
                      <span>
                        {pick(
                          'Or Submit Ticket via Website Contact Page',
                          'या वेबसाइट के संपर्क पेज पर संदेश भेजें',
                          'অথবা ওয়েবসাইটের যোগাযোগ পেজে বার্তা পাঠান'
                        )}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3 pt-1">
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-200 text-xs text-amber-900 leading-relaxed font-medium">
                      {pick(
                        'WhatsApp support is currently paused. Please message only between 10:00 AM and 2:00 PM IST. Otherwise, leave your inquiry on our website Contact page and our team will get back to you promptly during working hours.',
                        'व्हाट्सएप सहायता अभी बंद है। कृपया सुबह 10:00 बजे से दोपहर 2:00 बजे के बीच ही व्हाट्सएप पर संदेश भेजें। अभी के लिए वेबसाइट के संपर्क पेज पर अपना संदेश छोड़ दें — कार्य समय में आपको जल्द उत्तर दिया जाएगा।',
                        'হোয়াটসঅ্যাপ সাপোর্ট এখন বন্ধ আছে। অনুগ্রহ করে শুধুমাত্র সকাল ১০:০০ থেকে দুপুর ২:০০ এর মধ্যে বার্তা পাঠান। অন্যথায় ওয়েবসাইটের যোগাযোগ পেজে বার্তা রেখে যান।'
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleGoToContact}
                      className="w-full py-3 px-4 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                    >
                      <Mail className="w-4 h-4 shrink-0" />
                      <span>
                        {pick(
                          'Open Contact Page & Leave Message',
                          'संपर्क पेज खोलें और संदेश छोड़ें',
                          'যোগাযোগ পেজ খুলুন ও বার্তা লিখুন'
                        )}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
