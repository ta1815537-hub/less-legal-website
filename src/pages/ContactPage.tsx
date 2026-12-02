import React, { useState } from 'react';
import { PageRoute } from '../types';
import { Send, CheckCircle2, Mail, MessageSquare, ArrowRight } from '../components/icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';
import { adminStorage } from '../utils/adminStorage';

interface ContactPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const { pick } = useLanguage();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'General Inquiry',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) return;

    setIsSubmitting(true);
    try {
      await adminStorage.saveContactSubmission(formData);
      setSubmitted(true);
    } catch {
      // ignore
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 space-y-6 text-[#111827]">
      {/* Header */}
      <div className="text-center space-y-1.5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[10px] font-bold uppercase tracking-wider">
          <Mail className="w-3 h-3" />
          <span>{pick("OFFICIAL SUPPORT DESK", "आधिकारिक सहायता डेस्क", "অফিশিয়াল সহায়তা ডেস্ক")}</span>
        </span>
        <h1 className="text-lg sm:text-2xl font-extrabold text-[#111827] tracking-tight">
          {pick("Contact & Support Desk", "सहायता एवं विधिक संपर्क", "যোগাযোগ ও সহায়তা ডেস্ক")}
        </h1>
        <p className="text-xs text-[#64748B]">
          {pick(
            "Connect with the Less Creation support & legal desk",
            "अधिवक्ता अनुराग गुरौली एवं लेस क्रिएशन सहायता डेस्क से जुड़ें",
            "অ্যাডভোকেট অনুরাগ গুরৌলি এবং লেস ক্রিয়েশন সহায়তা ডেস্কের সাথে যোগাযোগ করুন"
          )}
        </p>
      </div>

      {/* Live Advice Chat Room Bridge Card */}
      <div className="rounded-2xl bg-[#ECFDF5]/80 border border-emerald-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white border border-emerald-200 text-[#16A34A] flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs sm:text-sm font-extrabold text-[#111827]">
              {pick('Prefer Live 1-on-1 Chat? Open Advice Chat Room', 'लाइव चैट के माध्यम से सलाह पाएं?', 'লাইভ চ্যাটে পরামর্শ পেতে চান?')}
            </div>
            <div className="text-[11px] text-[#475569]">
              {pick('Verified Google sign-in · Private 1-on-1 guidance thread', 'सत्यापित Google लॉगिन · सुरक्षित सहायता थ्रेड', 'যাচাইকৃত Google লগইন · নিরাপদ সহায়তা থ্রেড')}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('advice-chat')}
          className="px-4 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
        >
          <span>{pick('Open Advice Room', 'सलाह रूम खोलें', 'পরামর্শ রুম খুলুন')}</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>

      <div className="mod-card p-6 rounded-2xl space-y-4">
        {submitted ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-[#1DB96E] mx-auto" />
            <h3 className="text-base font-bold text-[#111827]">
              {pick("Message Sent Successfully!", "अनुरोध प्राप्त हुआ!", "বার্তা সফলভাবে পাঠানো হয়েছে!")}
            </h3>
            <p className="text-xs text-[#64748B]">
              {pick(
                "Our team will review your message and reply via email.",
                "हमारी टीम जल्द ही आपसे ईमेल के माध्यम से संपर्क करेगी।",
                "আমাদের টিম আপনার বার্তা পর্যালোচনা করে শীঘ্রই ইমেলের মাধ্যমে উত্তর দেবে।"
              )}
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="px-4 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs cursor-pointer transition-colors"
            >
              {pick("Send Another Message", "दूसरा संदेश भेजें", "আরেকটি বার্তা পাঠান")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#475569] mb-1">
                  {pick("Full Name *", "पूरा नाम *", "পূর্ণ নাম *")}
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={pick("Your Name", "आपका नाम", "আপনার নাম")}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-[#111827] placeholder-slate-400 outline-none focus:border-[#1DB96E]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#475569] mb-1">
                  {pick("Email Address *", "ईमेल पता *", "ইমেল ঠিকানা *")}
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-[#111827] placeholder-slate-400 outline-none focus:border-[#1DB96E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#475569] mb-1">
                {pick("Subject", "विषय", "বিষয়")}
              </label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder={pick("Inquiry Subject", "प्रश्न या विषय", "প্রশ্নের বিষয়")}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-[#111827] placeholder-slate-400 outline-none focus:border-[#1DB96E]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#475569] mb-1">
                {pick("Message *", "संदेश *", "বার্তা *")}
              </label>
              <textarea
                required
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder={pick("Type your inquiry or feedback...", "अपना संदेश या विधिक प्रश्न यहाँ लिखें...", "আপনার প্রশ্ন বা মতামত এখানে লিখুন...")}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-[#111827] placeholder-slate-400 outline-none focus:border-[#1DB96E] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs cursor-pointer shadow-sm disabled:opacity-50 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "..." : pick("Send Inquiry", "अनुरोध भेजें", "অনুরোধ পাঠান")}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
