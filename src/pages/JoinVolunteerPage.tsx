import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { MemberProfile, PageRoute, VolunteerApplication } from '../types';
import { adminStorage } from '../utils/adminStorage';
import { memberService } from '../services/memberService';
import { sanitizeText } from '../utils/security';
import { useLanguage } from '../context/LanguageContext';
import {
  UserPlus,
  CheckCircle2,
  Send,
  AlertTriangle,
  Copy,
  Check,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Phone,
  Mail,
  LogOut,
  RefreshCw,
  ShieldCheck,
  FileText,
  Award,
  MapPin,
  User,
} from '../components/icons/XmlIcons';

interface JoinVolunteerPageProps {
  onNavigate: (route: PageRoute, params?: any) => void;
  initialOption?: 'plv' | 'member';
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand',
  'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const EDUCATION_SUGGESTIONS = [
  '12th / Higher Secondary',
  'Undergraduate',
  'LLB / BA-LLB Student',
  'Graduate',
  'Post-Graduate',
  'Advocate / Professional',
];

const INTEREST_SUGGESTIONS = [
  'Legal Awareness',
  'Cyber Safety',
  'Seminars & Workshops',
  'Community Outreach',
  'Youth Leadership',
];

const GovernmentPortalSealSvg: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="govSealNavy" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0F172A" />
        <stop offset="55%" stopColor="#1E3A8A" />
        <stop offset="100%" stopColor="#065F46" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="28" fill="url(#govSealNavy)" stroke="#D97706" strokeWidth="2.2" />
    <circle cx="32" cy="32" r="23" stroke="#FBBF24" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 2" />
    {/* Classical Pillar & Scales Motif */}
    <rect x="20" y="42" width="24" height="3.2" rx="1" fill="#FBBF24" />
    <rect x="23" y="24" width="3" height="17" rx="0.8" fill="#FFFFFF" />
    <rect x="30.5" y="21" width="3" height="20" rx="0.8" fill="#FFFFFF" />
    <rect x="38" y="24" width="3" height="17" rx="0.8" fill="#FFFFFF" />
    <path d="M18 22L32 14L46 22H18Z" fill="#FBBF24" />
    <circle cx="32" cy="18.8" r="1.8" fill="#0F172A" />
  </svg>
);

const PlvOfficialEmblemSvg: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 96 96"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="plvGovShieldGrad" x1="12" y1="8" x2="84" y2="88" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0F172A" />
        <stop offset="50%" stopColor="#1E3A8A" />
        <stop offset="100%" stopColor="#0D9488" />
      </linearGradient>
    </defs>
    <path
      d="M48 6L14 19.5V43.8C14 65.4 28.4 84.3 48 90C67.6 84.3 82 65.4 82 43.8V19.5L48 6Z"
      fill="url(#plvGovShieldGrad)"
      stroke="#F59E0B"
      strokeWidth="2.4"
    />
    <path
      d="M48 12.5L20.5 23.4V43.6C20.5 61.5 32.3 77.2 48 82.4C63.7 77.2 75.5 61.5 75.5 43.6V23.4L48 12.5Z"
      stroke="#FFFFFF"
      strokeOpacity="0.24"
      strokeWidth="1.2"
    />
    <rect x="46.2" y="25" width="3.6" height="39" rx="1.8" fill="#FBBF24" />
    <rect x="35" y="62.5" width="26" height="4" rx="2" fill="#FBBF24" />
    <rect x="27" y="30.5" width="42" height="3.2" rx="1.6" fill="#FFFFFF" />
    <circle cx="48" cy="25.5" r="3.4" fill="#FBBF24" />
    <path d="M31.5 33.7L24.5 49.5H38.5L31.5 33.7Z" fill="rgba(255,255,255,0.22)" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M23.5 49.5C23.5 53.1 27.1 55.8 31.5 55.8C35.9 55.8 39.5 53.1 39.5 49.5H23.5Z" fill="#FFFFFF" />
    <path d="M64.5 33.7L57.5 49.5H71.5L64.5 33.7Z" fill="rgba(255,255,255,0.22)" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M56.5 49.5C56.5 53.1 60.1 55.8 64.5 55.8C68.9 55.8 72.5 53.1 72.5 49.5H56.5Z" fill="#FFFFFF" />
  </svg>
);

const MemberCrestSvg: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="memberGovCrestGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#065F46" />
        <stop offset="55%" stopColor="#0F172A" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
    </defs>
    <rect x="6" y="6" width="52" height="52" rx="14" fill="url(#memberGovCrestGrad)" stroke="#F59E0B" strokeWidth="2" />
    <rect x="10.5" y="10.5" width="43" height="43" rx="10" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1" />
    <circle cx="32" cy="24.5" r="7.5" fill="#FFFFFF" />
    <path d="M18.5 46C18.5 39 24.5 34.5 32 34.5C39.5 34.5 45.5 39 45.5 46" fill="#FFFFFF" fillOpacity="0.92" />
    <circle cx="48.5" cy="16.5" r="7" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="1.8" />
    <path d="M45.8 16.5L47.6 18.3L51.3 14.6" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const JoinVolunteerPage: React.FC<JoinVolunteerPageProps> = ({
  onNavigate,
  initialOption,
}) => {
  const { pick } = useLanguage();

  // Simple Clean Hub: show only the 2 options initially unless deep-linked
  const [selectedOption, setSelectedOption] = useState<'plv' | 'member' | null>(
    initialOption || null
  );

  useEffect(() => {
    if (initialOption) {
      setSelectedOption(initialOption);
    }
  }, [initialOption]);

  useEffect(() => {
    document.title = 'Join Less Creation — Member & Para-Legal Volunteer';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // =========================================================
  // MEMBER OF LESS CREATION STATE
  // =========================================================
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [checkingMember, setCheckingMember] = useState(false);
  const [existingMember, setExistingMember] = useState<MemberProfile | null>(null);
  const [isReturningMember, setIsReturningMember] = useState(false);
  const [memberAuthLoading, setMemberAuthLoading] = useState(false);
  const [memberError, setMemberError] = useState('');

  const [memberName, setMemberName] = useState('');
  const [memberState, setMemberState] = useState('');
  const [memberAge, setMemberAge] = useState('');
  const [memberEducation, setMemberEducation] = useState('');
  const [memberInterest, setMemberInterest] = useState('');
  const [memberReason, setMemberReason] = useState('');
  const [registeringMember, setRegisteringMember] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setExistingMember(null);
        setIsReturningMember(false);
        setCheckingMember(false);
        return;
      }

      setMemberName((prev) => prev || user.displayName || '');
      setCheckingMember(true);
      try {
        const found = await memberService.getMemberByUid(user.uid);
        if (found) {
          setExistingMember(found);
          setIsReturningMember(true);
        } else {
          setExistingMember(null);
          setIsReturningMember(false);
        }
      } catch {
        setExistingMember(null);
      } finally {
        setCheckingMember(false);
      }
    });
    return () => unsub();
  }, []);

  const handleMemberGoogleSignIn = async () => {
    setMemberAuthLoading(true);
    setMemberError('');
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        setAuthUser(res.user);
        setMemberName((prev) => prev || res.user.displayName || '');
        const found = await memberService.getMemberByUid(res.user.uid);
        if (found) {
          const updated = await memberService.touchReturningLogin(found, res.user);
          setExistingMember(updated);
          setIsReturningMember(true);
        } else {
          setExistingMember(null);
          setIsReturningMember(false);
        }
      }
    } catch (err: any) {
      setMemberError(
        err?.message ||
          pick(
            'Google Sign-Up could not be completed. Please allow popups and try again.',
            'Google साइन-अप पूरा नहीं हो सका। कृपया पॉपअप की अनुमति दें और पुनः प्रयास करें।',
            'Google সাইন-আপ সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
          )
      );
    } finally {
      setMemberAuthLoading(false);
    }
  };

  const handleSwitchMemberAccount = async () => {
    try {
      await signOut(auth);
      setExistingMember(null);
      setIsReturningMember(false);
      setMemberError('');
    } catch {}
  };

  const handleMemberRegistrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMemberError('');

    if (!authUser) {
      setMemberError(
        pick(
          'Please sign in with Google first.',
          'कृपया पहले Google से साइन इन करें।',
          'অনুগ্রহ করে প্রথমে Google দিয়ে সাইন ইন করুন।'
        )
      );
      return;
    }

    const cleanName = sanitizeText(memberName).trim();
    const cleanState = sanitizeText(memberState).trim();
    const numAge = Number(memberAge);
    const cleanEducation = sanitizeText(memberEducation).trim();
    const cleanInterest = sanitizeText(memberInterest).trim();
    const cleanReason = sanitizeText(memberReason).trim();

    if (cleanName.length < 2) {
      setMemberError(pick('Please enter your full name.', 'कृपया अपना पूरा नाम दर्ज करें।', 'আপনার পুরো নাম লিখুন।'));
      return;
    }
    if (!cleanState) {
      setMemberError(pick('Please select your State.', 'कृपया अपना राज्य चुनें।', 'অনুগ্রহ করে আপনার রাজ্য নির্বাচন করুন।'));
      return;
    }
    if (!Number.isFinite(numAge) || numAge < 13 || numAge > 100) {
      setMemberError(pick('Please enter a valid age (13–100).', 'कृपया वैध उम्र (13–100) दर्ज करें।', 'অনুগ্রহ করে সঠিক বয়স (১৩–১০০) লিখুন।'));
      return;
    }
    if (cleanEducation.length < 2) {
      setMemberError(pick('Please enter your education qualification.', 'कृपया अपनी शिक्षा दर्ज करें।', 'আপনার শিক্ষাগত যোগ্যতা লিখুন।'));
      return;
    }
    if (cleanInterest.length < 2) {
      setMemberError(pick('Please enter your area of interest.', 'कृपया अपनी रुचि (Interest) लिखें।', 'আপনার আগ্রহের বিষয় লিখুন।'));
      return;
    }
    if (cleanReason.length < 5) {
      setMemberError(
        pick(
          'Please share briefly why you want to join Less Creation.',
          'कृपया संक्षेप में बताएं कि आप Less Creation से क्यों जुड़ना चाहते हैं।',
          'আপনি কেন Less Creation-এ যোগ দিতে চান তা সংক্ষেপে লিখুন।'
        )
      );
      return;
    }

    setRegisteringMember(true);
    try {
      const created = await memberService.registerMember(authUser, {
        fullName: cleanName,
        state: cleanState,
        age: numAge,
        education: cleanEducation,
        interest: cleanInterest,
        joiningReason: cleanReason,
      });
      setExistingMember(created);
      onNavigate('member-dashboard', { welcomeMode: 'new' });
    } catch {
      setMemberError(
        pick(
          'Unable to complete registration right now. Please try again.',
          'पंजीकरण पूरा करने में समस्या आई। कृपया पुनः प्रयास करें।',
          'নিবন্ধন সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।'
        )
      );
    } finally {
      setRegisteringMember(false);
    }
  };

  // =========================================================
  // PARA-LEGAL VOLUNTEER (PLV) STATE
  // =========================================================
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [roleCategory, setRoleCategory] = useState<VolunteerApplication['roleCategory']>('law_student');
  const [experience, setExperience] = useState('');
  const [motivation, setMotivation] = useState('');
  const [availability, setAvailability] = useState('2-4 hours/week');
  const [agreedToEthics, setAgreedToEthics] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedTicket, setCopiedTicket] = useState(false);

  const formCompletionPercent = useMemo(() => {
    let filled = 0;
    if (fullName.trim().length >= 2) filled += 1;
    if (mobile.replace(/\D/g, '').length >= 10) filled += 1;
    if (email.includes('@')) filled += 1;
    if (city.trim().length >= 2) filled += 1;
    if (stateName.trim().length >= 2) filled += 1;
    if (motivation.trim().length >= 10) filled += 1;
    if (agreedToEthics) filled += 1;
    return Math.round((filled / 7) * 100);
  }, [fullName, mobile, email, city, stateName, motivation, agreedToEthics]);

  const handleCopyTicket = () => {
    if (!submittedTicket) return;
    navigator.clipboard.writeText(submittedTicket);
    setCopiedTicket(true);
    setTimeout(() => setCopiedTicket(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = sanitizeText(fullName).trim();
    const cleanMobile = sanitizeText(mobile).trim().replace(/\D/g, '');
    const cleanEmail = sanitizeText(email).trim().toLowerCase();
    const cleanCity = sanitizeText(city).trim();
    const cleanState = sanitizeText(stateName).trim();
    const cleanMotivation = sanitizeText(motivation).trim();
    const cleanExperience = sanitizeText(experience).trim();

    if (!cleanName) {
      setErrorMsg(pick('Please enter your full name.', 'कृपया अपना पूरा नाम दर्ज करें।', 'অনুগ্রহ করে আপনার পুরো নাম লিখুন।'));
      return;
    }

    if (cleanMobile.length < 10) {
      setErrorMsg(pick('Please enter a valid 10-digit mobile number.', 'कृपया वैध 10-अंकीय मोबाइल नंबर दर्ज करें।', 'অনুগ্রহ করে সঠিক ১০-সংখ্যার মোবাইল নম্বর লিখুন।'));
      return;
    }

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg(pick('Please enter a valid email address.', 'कृपया वैध ईमेल आईडी दर्ज करें।', 'অনুগ্রহ করে সঠিক ইমেল ঠিকানা লিখুন।'));
      return;
    }

    if (!cleanMotivation) {
      setErrorMsg(pick('Please share briefly why you want to join.', 'कृपया बताएं कि आप वॉलंटियर क्यों बनना चाहते हैं।', 'আপনি কেন স্বেচ্ছাসেবক হতে চান তা সংক্ষেপে লিখুন।'));
      return;
    }

    if (!agreedToEthics) {
      setErrorMsg(pick('Please agree to volunteer ethics and confidentiality.', 'कृपया वॉलंटियर आचार संहिता और गोपनीयता से सहमति दें।', 'অনুগ্রহ করে স্বেচ্ছাসেবক নীতিমালায় সম্মতি দিন।'));
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = await adminStorage.saveVolunteerApplication({
        fullName: cleanName,
        mobile: cleanMobile,
        email: cleanEmail,
        city: cleanCity || 'India',
        state: cleanState || 'India',
        roleCategory,
        experience: cleanExperience,
        motivation: cleanMotivation,
        availability,
      });

      setSubmittedTicket(saved.ticketId);
    } catch {
      setErrorMsg(pick('Unable to submit application right now. Please try again.', 'आवेदन दर्ज करने में समस्या हुई। कृपया पुनः प्रयास करें।', 'আবেদন জমা দেওয়া সম্ভব হয়নি। আবার চেষ্টা করুন।'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-9 pb-28 space-y-6 text-[#0F172A]">
      {/* Formal Government-Style Official Portal Masthead */}
      <div className="rounded-xl bg-white border border-slate-300/90 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.10)] overflow-hidden">
        {/* Sovereign Tricolor Hairline */}
        <div className="h-1 w-full bg-gradient-to-r from-[#D97706] via-[#0F172A] to-[#16A34A]" />
        <div className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-[#F8FAFC] via-white to-[#F8FAFC]">
          <div className="flex items-center gap-3.5 min-w-0">
            <GovernmentPortalSealSvg className="w-11 h-11 sm:w-12 sm:h-12 shrink-0" />
            <div className="min-w-0">
              <div className="text-[10.5px] font-mono font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
                {pick(
                  'Less Creation · Directorate of Civic & Legal Enrollment',
                  'Less Creation · आधिकारिक नागरिक एवं विधिक नामांकन पोर्टल',
                  'Less Creation · নাগরিক ও আইনি নিবন্ধন পোর্টাল'
                )}
              </div>
              <h1 className="font-display text-lg sm:text-2xl font-extrabold text-[#0F172A] tracking-tight leading-snug">
                {pick('Official Enrollment Portal', 'आधिकारिक सदस्यता एवं वॉलंटियर पोर्टल', 'অফিশিয়াল নিবন্ধন পোর্টাল')}
              </h1>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold text-[#065F46] shrink-0">
            <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
            <span>
              {selectedOption === 'member'
                ? 'PORTAL CODE · LC-MBR'
                : selectedOption === 'plv'
                  ? 'PORTAL CODE · LC-PLV'
                  : 'FORM LC-01 / LC-02'}
            </span>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* ========================================================= */}
        {/* 1. FORMAL GOVERNMENT-STYLE TWO-OPTION SELECTOR            */}
        {/* ========================================================= */}
        {!selectedOption ? (
          <motion.section
            key="two-option-hub"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5"
          >
            {/* Option I: Member of Less Creation */}
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => setSelectedOption('member')}
              className="text-left rounded-xl bg-white border border-slate-300/90 hover:border-[#0F172A] shadow-[0_12px_28px_-10px_rgba(15,23,42,0.10)] hover:shadow-[0_18px_36px_-10px_rgba(15,23,42,0.16)] transition-all cursor-pointer flex flex-col justify-between overflow-hidden group"
            >
              <div>
                <div className="h-1 w-full bg-gradient-to-r from-[#065F46] to-[#1E3A8A]" />
                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <MemberCrestSvg className="w-13 h-13 shrink-0" />
                    <span className="text-[10.5px] font-mono font-bold text-[#475569] uppercase tracking-wider">
                      {pick('Option I · LC-MBR', 'विकल्प 1 · LC-MBR', 'বিকল্প ১ · LC-MBR')}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="font-display text-lg font-extrabold text-[#0F172A] group-hover:text-[#065F46] transition-colors">
                      {pick('Member of Less Creation', 'लेस क्रिएशन के मेंबर (Member)', 'লেস ক্রিয়েশন মেম্বার')}
                    </h2>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {pick(
                        'Verified Google Sign-Up · Dedicated Member Dashboard · Assigned Tasks, Rewards & Legal Seminar Access',
                        'सत्यापित Google साइन-अप · पर्सनल डैशबोर्ड · टास्क, रिवॉर्ड एवं लीगल सेमिनार अवसर',
                        'যাচাইকৃত Google সাইন-আপ · মেম্বার ড্যাশবোর্ড · টাস্ক, রিওয়ার্ড ও লিগ্যাল সেমিনার'
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-5 sm:px-6 py-3.5 bg-[#F8FAFC] border-t border-slate-200 flex items-center justify-between text-xs font-bold text-[#0F172A] group-hover:text-[#065F46]">
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <UserPlus className="w-4 h-4 text-[#16A34A]" />
                  <span>{pick('Open Member Enrollment', 'मेंबर नामांकन खोलें', 'মেম্বার নিবন্ধন খুলুন')}</span>
                </span>
                <ArrowRight className="w-4 h-4 text-[#16A34A] transition-transform group-hover:translate-x-1" />
              </div>
            </motion.button>

            {/* Option II: Para-Legal Volunteer (PLV) */}
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => setSelectedOption('plv')}
              className="text-left rounded-xl bg-white border border-slate-300/90 hover:border-[#0F172A] shadow-[0_12px_28px_-10px_rgba(15,23,42,0.10)] hover:shadow-[0_18px_36px_-10px_rgba(15,23,42,0.16)] transition-all cursor-pointer flex flex-col justify-between overflow-hidden group"
            >
              <div>
                <div className="h-1 w-full bg-gradient-to-r from-[#1E3A8A] to-[#D97706]" />
                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <PlvOfficialEmblemSvg className="w-13 h-13 shrink-0" />
                    <span className="text-[10.5px] font-mono font-bold text-[#475569] uppercase tracking-wider">
                      {pick('Option II · LC-PLV', 'विकल्प 2 · LC-PLV', 'বিকল্প ২ · LC-PLV')}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="font-display text-lg font-extrabold text-[#0F172A] group-hover:text-[#1E3A8A] transition-colors">
                      {pick('Para-Legal Volunteer (PLV)', 'पैरा-लीगल वॉलंटियर (PLV)', 'প্যারা-লিগ্যাল ভলান্টিয়ার (PLV)')}
                    </h2>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {pick(
                        'Community Legal Awareness Cadre · 1930 Cyber Assistance · Official PLV Verification Certificate',
                        'विधिक एवं साइबर जागरूकता कैडर · 1930 सहायता · आधिकारिक PLV प्रमाण पत्र',
                        'আইনি ও সাইবার সচেতনতা ক্যাডার · ১৯৩০ সহায়তা · অফিশিয়াল PLV সনদ'
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-5 sm:px-6 py-3.5 bg-[#F8FAFC] border-t border-slate-200 flex items-center justify-between text-xs font-bold text-[#0F172A] group-hover:text-[#1E3A8A]">
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <FileText className="w-4 h-4 text-[#1E3A8A]" />
                  <span>{pick('Open PLV Application Form', 'PLV आवेदन पत्र खोलें', 'PLV আবেদন ফর্ম খুলুন')}</span>
                </span>
                <ArrowRight className="w-4 h-4 text-[#1E3A8A] transition-transform group-hover:translate-x-1" />
              </div>
            </motion.button>
          </motion.section>
        ) : (
          /* ========================================================= */
          /* 2. SELECTED OPTION FORMAL PORTAL VIEW                     */
          /* ========================================================= */
          <motion.div
            key={`detail-${selectedOption}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
            className="space-y-4"
          >
            {/* Formal Portal Switch / Back Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSelectedOption(null)}
                className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-bold text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{pick('All Enrollment Options', 'सभी विकल्प देखें', 'সকল বিকল্প দেখুন')}</span>
              </button>

              <div className="flex items-center gap-1 bg-white border border-slate-300 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setSelectedOption('member')}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors ${
                    selectedOption === 'member'
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{pick('Member', 'मेंबर', 'মেম্বার')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOption('plv')}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors ${
                    selectedOption === 'plv'
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>{pick('Para-Legal (PLV)', 'PLV वॉलंटियर', 'PLV ভলান্টিয়ার')}</span>
                </button>
              </div>
            </div>

            {/* ------------------------------------------------------- */}
            {/* OPTION A: MEMBER OF LESS CREATION (FORMAL PORTAL)       */}
            {/* ------------------------------------------------------- */}
            {selectedOption === 'member' && (
              <section className="rounded-xl bg-white border border-slate-300/90 shadow-[0_16px_40px_-14px_rgba(15,23,42,0.12)] overflow-hidden">
                <div className="h-1.5 w-full bg-gradient-to-r from-[#065F46] via-[#0F172A] to-[#1E3A8A]" />
                <div className="p-5 sm:p-8 space-y-6">
                  {checkingMember ? (
                    <div className="py-10 flex flex-col items-center justify-center gap-3 text-center">
                      <RefreshCw className="w-7 h-7 text-[#0F172A] animate-spin" />
                      <p className="text-xs sm:text-sm font-bold text-[#475569]">
                        {pick(
                          'Verifying official Member record...',
                          'आधिकारिक मेंबर रिकॉर्ड जांचा जा रहा है...',
                          'অফিশিয়াল মেম্বার রেকর্ড যাচাই করা হচ্ছে...'
                        )}
                      </p>
                    </div>
                  ) : !authUser ? (
                    <div className="max-w-lg mx-auto text-center space-y-5 py-3">
                      <MemberCrestSvg className="w-16 h-16 mx-auto" />
                      <div className="space-y-2">
                        <div className="text-[10.5px] font-mono font-bold uppercase tracking-[0.14em] text-[#065F46]">
                          {pick('Official Member Verification · Step 1', 'आधिकारिक मेंबर सत्यापन · चरण 1', 'অফিশিয়াল মেম্বার যাচাইকরণ · ধাপ ১')}
                        </div>
                        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                          {pick(
                            'Member of Less Creation',
                            'Less Creation के आधिकारिक मेंबर बनें',
                            'Less Creation-এর মেম্বার হোন'
                          )}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                          {pick(
                            'Sign in with Google to verify your identity. New applicants proceed to the Member Enrollment Form; existing members are welcomed back directly to their Dashboard.',
                            'अपनी पहचान सत्यापित करने के लिए Google से साइन-अप करें। नए आवेदक आगे विवरण भरकर मेंबर बनेंगे, और पूर्व मेंबर सीधे Welcome Back के साथ अपने डैशबोर्ड पर प्रवेश करेंगे।',
                            'Google দিয়ে সাইন ইন করে পরিচয় যাচাই করুন। নতুন সদস্যরা নিবন্ধন ফর্ম পূরণ করবেন এবং পূর্ববর্তী সদস্যরা সরাসরি ড্যাशবোর্ডে প্রবেশ করবেন।'
                          )}
                        </p>
                      </div>

                      {memberError && (
                        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2 text-left">
                          <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                          <span>{memberError}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleMemberGoogleSignIn}
                        disabled={memberAuthLoading}
                        className="w-full sm:w-auto px-7 py-3.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-sm inline-flex items-center justify-center gap-3 cursor-pointer whitespace-nowrap shadow-sm transition-all active:scale-95 disabled:opacity-50"
                      >
                        <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                          </svg>
                        </span>
                        <span>
                          {memberAuthLoading
                            ? pick('Verifying Google Account...', 'Google सत्यापन हो रहा है...', 'Google যাচাই হচ্ছে...')
                            : pick('Verify & Continue with Google', 'Google से सत्यापित कर आगे बढ़ें', 'Google দিয়ে যাচাই ও চালিয়ে যান')}
                        </span>
                      </button>
                    </div>
                  ) : existingMember ? (
                    <div className="rounded-xl bg-[#F8FAFC] border border-slate-300 p-5 sm:p-7 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                        <div className="flex items-center gap-4">
                          {existingMember.photoUrl ? (
                            <img
                              src={existingMember.photoUrl}
                              alt={existingMember.fullName}
                              className="w-14 h-14 rounded-xl object-cover border-2 border-[#065F46] shrink-0"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-xl bg-[#0F172A] text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0">
                              {existingMember.fullName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-extrabold text-[#065F46] uppercase tracking-wider">
                              <BadgeCheck className="w-4 h-4 text-[#16A34A]" />
                              <span>
                                {isReturningMember
                                  ? pick('Welcome Back · Verified Member', 'आपका पुनः स्वागत है · सत्यापित मेंबर', 'স্বাগতম · যাচাইকৃত মেম্বার')
                                  : pick('Official Member Active', 'आधिकारिक मेंबर सक्रिय', 'অফিশিয়াল মেম্বার সক্রিয়')}
                              </span>
                            </div>
                            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                              {pick(
                                `Welcome Back, ${existingMember.fullName}!`,
                                `वापसी पर स्वागत है, ${existingMember.fullName}!`,
                                `স্বাগতম, ${existingMember.fullName}!`
                              )}
                            </h2>
                            <p className="text-xs text-[#475569] tabular-nums">
                              {existingMember.email} · ID: <strong className="font-mono text-[#0F172A]">{existingMember.memberCode}</strong> · {existingMember.rewardPoints || 0} Pts
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onNavigate('member-dashboard', { welcomeMode: 'returning' })}
                          className="px-6 py-3 rounded-lg bg-[#065F46] hover:bg-[#047857] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-sm"
                        >
                          <span>{pick('Open Official Member Dashboard', 'मेंबर डैशबोर्ड खोलें', 'মেম্বার ড্যাশবোর্ড খুলুন')}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={handleSwitchMemberAccount}
                          className="px-4 py-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-[#334155] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>{pick('Switch Account', 'अकाउंट बदलें', 'অ্যাকাউন্ট বদলান')}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleMemberRegistrationSubmit} className="space-y-4 text-xs sm:text-sm">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-[#ECFDF5] border border-emerald-200 text-[#065F46] flex items-center justify-center shrink-0">
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <h2 className="font-display text-lg font-extrabold text-[#0F172A]">
                              {pick('Official Member Enrollment Form', 'आधिकारिक मेंबर नामांकन पत्र', 'অফিশিয়াল মেম্বার নিবন্ধন ফর্ম')}
                            </h2>
                            <p className="text-xs text-[#64748B]">
                              {pick('Verified Google Account:', 'सत्यापित Google खाता:', 'যাচাইকৃত Google অ্যাকাউন্ট:')} <strong className="text-[#0F172A]">{authUser.email}</strong>
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleSwitchMemberAccount}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-[#334155] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>{pick('Change Account', 'बदलें', 'পরিবর্তন')}</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="block font-bold text-[#0F172A]">
                            {pick('Full Name *', 'पूरा नाम *', 'পুরো নাম *')}
                          </label>
                          <input
                            type="text"
                            required
                            value={memberName}
                            onChange={(e) => setMemberName(e.target.value)}
                            placeholder={pick('Enter your full name', 'अपना पूरा नाम लिखें', 'পুরো নাম লিখুন')}
                            className="w-full px-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block font-bold text-[#0F172A]">
                            {pick('State *', 'राज्य *', 'রাজ্য *')}
                          </label>
                          <select
                            required
                            value={memberState}
                            onChange={(e) => setMemberState(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A] cursor-pointer"
                          >
                            <option value="">{pick('Select State / UT', 'राज्य चुनें', 'রাজ্য নির্বাচন করুন')}</option>
                            {INDIAN_STATES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block font-bold text-[#0F172A]">
                            {pick('Age *', 'उम्र (Age) *', 'বয়স *')}
                          </label>
                          <input
                            type="number"
                            required
                            min={13}
                            max={100}
                            value={memberAge}
                            onChange={(e) => setMemberAge(e.target.value)}
                            placeholder="22"
                            className="w-full px-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="block font-bold text-[#0F172A]">
                            {pick('Education *', 'शिक्षा (Education) *', 'শিক্ষাগত যোগ্যতা *')}
                          </label>
                          <input
                            type="text"
                            required
                            value={memberEducation}
                            onChange={(e) => setMemberEducation(e.target.value)}
                            placeholder={pick('e.g. Graduate, LLB Student...', 'जैसे: स्नातक, LLB छात्र...', 'যেমন: স্নাতক, এলএলবি...')}
                            className="w-full px-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A]"
                          />
                          <div className="flex flex-wrap gap-1.5">
                            {EDUCATION_SUGGESTIONS.map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setMemberEducation(opt)}
                                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                                  memberEducation === opt
                                    ? 'bg-[#0F172A] text-white'
                                    : 'bg-slate-100 hover:bg-slate-200 text-[#475569]'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="block font-bold text-[#0F172A]">
                            {pick('Area of Interest *', 'आपकी रुचि (Interest) *', 'আগ্রহের বিষয় *')}
                          </label>
                          <input
                            type="text"
                            required
                            value={memberInterest}
                            onChange={(e) => setMemberInterest(e.target.value)}
                            placeholder={pick('e.g. Legal Awareness, Cyber Safety...', 'जैसे: कानूनी जागरूकता, साइबर सुरक्षा...', 'যেমন: আইনি সচেতনতা...')}
                            className="w-full px-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A]"
                          />
                          <div className="flex flex-wrap gap-1.5">
                            {INTEREST_SUGGESTIONS.map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setMemberInterest(opt)}
                                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                                  memberInterest === opt
                                    ? 'bg-[#0F172A] text-white'
                                    : 'bg-slate-100 hover:bg-slate-200 text-[#475569]'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block font-bold text-[#0F172A]">
                          {pick(
                            'Why are you joining Less Creation? *',
                            'आप Less Creation क्यों जॉइन कर रहे हैं? *',
                            'আপনি কেন Less Creation-এ যোগ দিচ্ছেন? *'
                          )}
                        </label>
                        <textarea
                          required
                          rows={3}
                          value={memberReason}
                          onChange={(e) => setMemberReason(e.target.value)}
                          placeholder={pick(
                            'Write briefly why you want to become a member...',
                            'संक्षेप में बताएं कि आप मेंबर क्यों बनना चाहते हैं...',
                            'আপনি কেন মেম্বার হতে চান তা সংক্ষেপে লিখুন...'
                          )}
                          className="w-full px-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A]"
                        />
                      </div>

                      <div className="text-[11px] sm:text-xs text-[#065F46] font-semibold bg-[#ECFDF5] border border-emerald-200 rounded-lg px-4 py-3 flex items-start gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                        <span>
                          {pick(
                            'Upon enrollment, your Member Dashboard opens where Admin assigns official tasks — complete tasks to earn Rewards and Seminar / Legal Program participation.',
                            'मेंबर बनने पर आपका आधिकारिक डैशबोर्ड खुलेगा जहाँ एडमिन की तरफ से टास्क मिलेंगे; पूरे करने पर रिवॉर्ड और सेमिनार / लीगल प्रोग्राम में शामिल होने का अवसर मिलेगा।',
                            'যোগ দেওয়ার পর আপনার মেম্বার ড্যাশবোর্ড খুলবে যেখানে অ্যাডমিনের টাস্ক সম্পন্ন করে রিওয়ার্ড ও সেমিনার সুযোগ পাবেন।'
                          )}
                        </span>
                      </div>

                      {memberError && (
                        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                          <span>{memberError}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={registeringMember}
                        className="px-6 py-3.5 rounded-lg bg-[#065F46] hover:bg-[#047857] disabled:opacity-50 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {registeringMember
                            ? pick('Activating...', 'सक्रिय हो रहा है...', 'সক্রিয় হচ্ছে...')
                            : pick('Submit & Open Member Dashboard', 'मेंबर बनें और डैशबोर्ड खोलें', 'মেম্বার হোন ও ড্যাশবোর্ড খুলুন')}
                        </span>
                      </button>
                    </form>
                  )}
                </div>
              </section>
            )}

            {/* ------------------------------------------------------- */}
            {/* OPTION B: PARA-LEGAL VOLUNTEER (FORMAL GOV PORTAL)      */}
            {/* ------------------------------------------------------- */}
            {selectedOption === 'plv' && (
              <section className="rounded-xl bg-white border border-slate-300/90 shadow-[0_16px_40px_-14px_rgba(15,23,42,0.12)] overflow-hidden">
                <div className="h-1.5 w-full bg-gradient-to-r from-[#1E3A8A] via-[#0F172A] to-[#D97706]" />
                <div className="p-5 sm:p-8 space-y-6">
                  {/* Formal Official PLV Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
                    <div className="flex items-center gap-3.5">
                      <PlvOfficialEmblemSvg className="w-12 h-12 shrink-0" />
                      <div>
                        <div className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[#1E3A8A]">
                          {pick('Form LC-PLV · Official Cadre Application', 'प्रपत्र LC-PLV · आधिकारिक वॉलंटियर आवेदन', 'ফর্ম LC-PLV · অফিশিয়াল আবেদন')}
                        </div>
                        <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">
                          {pick(
                            'Para-Legal Volunteer (PLV) Application',
                            'पैरा-लीगल वॉलंटियर (PLV) आवेदन',
                            'প্যারা-লিগ্যাল ভলান্টিয়ার (PLV) আবেদন'
                          )}
                        </h2>
                        <p className="text-xs text-[#64748B]">
                          {pick(
                            'For Law Students, Advocates, Social Workers & Citizens · 100% Free · Official PLV Certificate',
                            'विधि छात्रों, अधिवक्ताओं व जागरूक नागरिकों के लिए · निःशुल्क · आधिकारिक PLV प्रमाण पत्र',
                            'আইনের ছাত্র, আইনজীবী ও সচেতন নাগরিকদের জন্য · সম্পূর্ণ বিনামূল্যে'
                          )}
                        </p>
                      </div>
                    </div>

                    {!submittedTicket && (
                      <div className="shrink-0 flex items-center gap-2 text-xs font-mono font-bold text-[#065F46] tabular-nums bg-[#ECFDF5] border border-emerald-200 px-3 py-1.5 rounded-lg">
                        <FileText className="w-3.5 h-3.5 text-[#16A34A]" />
                        <span>{formCompletionPercent}%</span>
                      </div>
                    )}
                  </div>

                  {submittedTicket ? (
                    <div className="rounded-xl bg-[#F8FAFC] border border-slate-300 p-6 space-y-4">
                      <div className="flex items-start gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[#065F46] text-white flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#065F46]">
                            {pick('Official Enrollment Receipt', 'आधिकारिक पंजीकरण रसीद', 'অফিশিয়াল নিবন্ধন রসিদ')}
                          </div>
                          <h3 className="font-display text-base sm:text-lg font-extrabold text-[#0F172A]">
                            {pick(
                              'Application Registered Successfully!',
                              'वॉलंटियर आवेदन सफलतापूर्वक दर्ज हो गया!',
                              'আপনার আবেদন সফলভাবে নিবন্ধিত হয়েছে!'
                            )}
                          </h3>
                          <p className="text-xs text-[#475569]">
                            {pick(
                              'Your ticket has been sent to our Admin Coordinator (Review: 3–5 business days).',
                              'आपका आवेदन एडमिन पैनल में सुरक्षित दर्ज हो गया है (समीक्षा अवधि: 3–5 कार्य दिवस)।',
                              'আপনার আবেদনটি অ্যাডমিন প্যানেলে সংরক্ষিত হয়েছে।'
                            )}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 font-mono text-xs font-extrabold text-[#0F172A]">
                              {submittedTicket}
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyTicket}
                              className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-semibold text-[#334155] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              {copiedTicket ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedTicket ? pick('Copied', 'कॉपी हुआ', 'কপি') : pick('Copy ID', 'आईडी कॉपी', 'কপি')}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block font-bold text-[#0F172A]">
                            {pick('Full Name *', 'पूरा नाम *', 'পুরো নাম *')}
                          </label>
                          <div className="relative">
                            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="text"
                              required
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              placeholder={pick('e.g. Ramesh Chandra Sharma', 'जैसे: रमेश चंद्र शर्मा', 'যেমন: রমেশ চন্দ্র শর্মা')}
                              className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A]"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block font-bold text-[#0F172A]">
                            {pick('10-Digit Mobile (WhatsApp) *', '10-अंकीय मोबाइल नंबर *', '১০-সংখ্যার মোবাইল নম্বর *')}
                          </label>
                          <div className="relative">
                            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="tel"
                              required
                              maxLength={10}
                              value={mobile}
                              onChange={(e) => setMobile(e.target.value)}
                              placeholder="9876543210"
                              className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A] font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="block font-bold text-[#0F172A]">
                            {pick('Email Address *', 'ईमेल पता *', 'ইমেল ঠিকানা *')}
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="yourname@gmail.com"
                              className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A]"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block font-bold text-[#0F172A]">
                            {pick('City / District *', 'शहर / ज़िला *', 'শহর / জেলা *')}
                          </label>
                          <div className="relative">
                            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="text"
                              required
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                              placeholder={pick('e.g. Lucknow, Prayagraj', 'जैसे: लखनऊ, प्रयागराज', 'যেমন: কলকাতা')}
                              className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A]"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block font-bold text-[#0F172A]">
                            {pick('State *', 'राज्य *', 'রাজ্য *')}
                          </label>
                          <input
                            type="text"
                            required
                            value={stateName}
                            onChange={(e) => setStateName(e.target.value)}
                            placeholder={pick('e.g. Uttar Pradesh, Bihar', 'जैसे: उत्तर प्रदेश, बिहार', 'যেমন: পশ্চিমবঙ্গ')}
                            className="w-full px-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="block font-bold text-[#0F172A]">
                            {pick('Role / Background *', 'पृष्ठभूमि / वर्ग *', 'ভূমিকা / পটভূমি *')}
                          </label>
                          <select
                            value={roleCategory}
                            onChange={(e) => setRoleCategory(e.target.value as any)}
                            className="w-full px-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A] cursor-pointer"
                          >
                            <option value="law_student">{pick('Law Student (LLB / BA-LLB)', 'Law Student (विधि छात्र)', 'আইনের ছাত্র')}</option>
                            <option value="advocate">{pick('Advocate / Legal Counsel', 'Advocate / अधिवक्ता', 'আইনজীবী')}</option>
                            <option value="social_worker">{pick('Social Worker / NGO', 'Social Worker / NGO', 'সমাজকর্মী')}</option>
                            <option value="para_legal">{pick('Para-Legal Trained / DLSA', 'Para-Legal / DLSA', 'প্যারা-লিগ্যাল')}</option>
                            <option value="citizen">{pick('Active Citizen / Youth Leader', 'सक्रिय नागरिक', 'সক্রিয় নাগরিক')}</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block font-bold text-[#0F172A]">
                            {pick('Weekly Availability *', 'साप्ताहिक समय *', 'সাপ্তাহিক সময় *')}
                          </label>
                          <select
                            value={availability}
                            onChange={(e) => setAvailability(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A] cursor-pointer"
                          >
                            <option value="2-4 hours/week">{pick('2–4 hours per week', '2–4 घंटे / सप्ताह', 'সপ্তাহে ২–৪ ঘণ্টা')}</option>
                            <option value="5-10 hours/week">{pick('5–10 hours per week', '5–10 घंटे / सप्ताह', 'সপ্তাহে ৫–১০ ঘণ্টা')}</option>
                            <option value="Weekends only">{pick('Weekends only', 'केवल सप्ताहांत', 'শুধুমাত্র ছুটির দিন')}</option>
                            <option value="Flexible">{pick('Flexible', 'लचीला समय', 'প্রয়োজন অনুযায়ী')}</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block font-bold text-[#0F172A]">
                          {pick('Experience (Optional)', 'पूर्व अनुभव (वैकल्पिक)', 'পূর্ববর্তী অভিজ্ঞতা (ঐচ্ছিক)')}
                        </label>
                        <input
                          type="text"
                          value={experience}
                          onChange={(e) => setExperience(e.target.value)}
                          placeholder={pick('e.g. 3rd Year LLB or social outreach', 'उदा. 3rd Year LLB या सामाजिक कार्य', 'যেমন: আইনের ছাত্র')}
                          className="w-full px-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block font-bold text-[#0F172A]">
                          {pick(
                            'Why do you want to join as a Para-Legal Volunteer? *',
                            'आप पैरा-लीगल वॉलंटियर के रूप में क्यों जुड़ना चाहते हैं? *',
                            'আপনি কেন প্যারা-লিগ্যাল ভলান্টিয়ার হতে চান? *'
                          )}
                        </label>
                        <textarea
                          required
                          rows={3}
                          value={motivation}
                          onChange={(e) => setMotivation(e.target.value)}
                          placeholder={pick(
                            'Write briefly about your motivation...',
                            'अपनी प्रेरणा के बारे में संक्षेप में लिखें...',
                            'সংক্ষেপে আপনার উদ্দেশ্য লিখুন...'
                          )}
                          className="w-full px-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-300 text-xs sm:text-sm text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#0F172A]"
                        />
                      </div>

                      <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-300 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={agreedToEthics}
                          onChange={(e) => setAgreedToEthics(e.target.checked)}
                          required
                          className="mt-0.5 w-4 h-4 accent-[#065F46] rounded cursor-pointer shrink-0"
                        />
                        <span className="text-xs text-[#334155] leading-relaxed font-medium">
                          {pick(
                            'I pledge to assist citizens selflessly, uphold ethical legal standards, and maintain strict confidentiality.',
                            'मैं नागरिकों की निःस्वार्थ सहायता करने, विधिक आचार संहिता का पालन करने और गोपनीयता बनाए रखने की प्रतिज्ञा करता/करती हूँ।',
                            'আমি নাগরিকদের নিঃস্বার্থভাবে সাহায্য করার ও গোপনীয়তা বজায় রাখার অঙ্গীকার করছি।'
                          )}
                        </span>
                      </label>

                      {errorMsg && (
                        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                          <span>{errorMsg}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-3.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-50 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-sm"
                      >
                        <Send className="w-4 h-4 shrink-0" />
                        <span>
                          {isSubmitting
                            ? pick('Submitting...', 'जमा हो रहा है...', 'জমা হচ্ছে...')
                            : pick('Submit Official PLV Application', 'आधिकारिक वॉलंटियर आवेदन जमा करें', 'অফিশিয়াল আবেদন জমা দিন')}
                        </span>
                      </button>
                    </form>
                  )}
                </div>
              </section>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
