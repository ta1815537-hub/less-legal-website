import React from 'react';
import { PageRoute } from '../types';
import { SITE_CONFIG } from '../config';
import {
  Lock,
  ArrowUpRight,
  UserCheck,
  CreditCard,
  Trash2,
  Mail,
  ShieldCheck
} from '../components/icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';

interface WebsitePrivacyPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const WebsitePrivacyPage: React.FC<WebsitePrivacyPageProps> = ({ onNavigate }) => {
  const { pick } = useLanguage();
  const supportEmail = SITE_CONFIG.supportEmail || 'support@lesscreation.com';

  return (
    <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 space-y-6 text-[#111827]">
      {/* Header */}
      <div className="mod-card p-6 sm:p-8 space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
          <ShieldCheck className="w-3 h-3 shrink-0" />
          <span>{pick('WEBSITE PRIVACY COMMITMENT', 'वेबसाइट गोपनीयता प्रतिबद्धता', 'ওয়েবসাইট গোপনীয়তা প্রতিশ্রুতি')}</span>
        </span>

        <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#111827] tracking-tight leading-snug border-l-[3px] border-[#1DB96E] pl-3">
          {pick('Less Creation — Website Privacy Policy', 'लेस क्रिएशन — वेबसाइट गोपनीयता नीति', 'লেস ক্রিয়েশন — ওয়েবসাইট গোপনীয়তা নীতি')}
        </h1>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#64748B] font-medium">
          <span className="bg-[#F8FAFC] px-2.5 py-0.5 rounded-full font-mono text-[#111827] border border-slate-200">
            {pick('Brand: Less Creation', 'ब्रांड: लेस क्रिएशन', 'ব্র্যান্ড: লেস ক্রিয়েশন')}
          </span>
          <span>•</span>
          <span>{pick('Updated: March 2026', 'अंतिम अपडेट: मार्च 2026', 'হালনাগাদ: মার্চ ২০২৬')}</span>
          <span>•</span>
          <span>{pick('Scope: Website (lesscreation.com)', 'दायरा: केवल वेबसाइट (lesscreation.com)', 'পরিধি: ওয়েবসাইট (lesscreation.com)')}</span>
        </div>
      </div>

      {/* Summary Highlight Box */}
      <div className="mod-card p-5 rounded-2xl space-y-2 border-l-[3px] border-l-[#1DB96E]">
        <div className="font-bold text-xs sm:text-sm text-[#111827] flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#16A34A] shrink-0" />
          <span>{pick('Privacy Practices Summary', 'संक्षिप्त सार (Privacy Summary)', 'গোপনীয়তা নীতির সারাংশ')}</span>
        </div>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          {pick(
            'This policy accurately describes data practices on the Less Creation website. Our on-device tools run locally inside your browser without uploading files. We process minimal data strictly for secure account authentication (UID), payment processing via Razorpay for pass activation, and browser local storage to save your theme and language preferences. We do not run ad-tracking scripts or sell personal data.',
            'यह गोपनीयता नीति लेस क्रिएशन वेबसाइट पर वास्तविक डेटा प्रोसेसिंग को सटीक रूप से स्पष्ट करती है। हमारे ऑन-डिवाइस टूल्स (PDF, इमेज, कैलकुलेटर) सीधे आपके ब्राउज़र में चलते हैं। हम केवल सुरक्षित उपयोगकर्ता प्रमाणीकरण (UID), प्रीमियम पास सक्रियण के लिए भुगतान प्रसंस्करण गेटवे (Razorpay), और आपकी थीम व भाषा प्राथमिकताओं को सहेजने के लिए लोकल स्टोरेज का उपयोग करते हैं। हम विज्ञापन ट्रैकर्स नहीं चलाते हैं और न ही आपका डेटा किसी तीसरे पक्ष को बेचते हैं।',
            'এই গোপনীয়তা নীতি Less Creation ওয়েবসাইটের প্রকৃত ডেটা প্রক্রিয়াকরণ স্পষ্টভাবে ব্যাখ্যা করে। আমাদের অন-ডিভাইস টুলস (PDF, ইমেজ, ক্যালকুলেটর) সরাসরি আপনার ব্রাউজারেই চলে এবং কোনো ফাইল আপলোড করে না। আমরা কেবল অ্যাকাউন্ট প্রমাণীকরণ (UID), পাস সক্রিয়করণের জন্য Razorpay এবং ভাষা/থিম পছন্দ সংরক্ষণের জন্য লোকাল স্টোরেজ ব্যবহার করি। আমরা কোনো বিজ্ঞাপন ট্র্যাকার চালাই না।'
          )}
        </p>
      </div>

      {/* 8 Sections Content Stream */}
      <div className="space-y-5 text-[#475569] text-xs sm:text-sm leading-relaxed">
        {/* Section 1 */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-2.5">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-2.5">
            <span className="w-6 h-6 rounded-md bg-[#E8F8F0] border border-[#1DB96E]/25 text-[#16A34A] text-xs font-mono font-bold flex items-center justify-center shrink-0">
              1
            </span>
            <h2 className="text-sm sm:text-base font-bold text-[#111827]">
              {pick('Introduction & Scope', 'परिचय एवं दायरा', 'পরিচিতি ও পরিধি')}
            </h2>
          </div>
          <p>
            {pick(
              'This Privacy Policy governs the data collection and processing practices strictly applicable to visitors and registered users browsing our official website at lesscreation.com.',
              'यह गोपनीयता नीति केवल हमारी आधिकारिक वेबसाइट (lesscreation.com) पर आने वाले उपयोगकर्ताओं, आगंतुकों और पंजीकृत उपयोगकर्ताओं के डेटा प्रसंस्करण प्रथाओं को नियंत्रित करती है।',
              'এই গোপনীয়তা নীতি শুধুমাত্র আমাদের অফিসিয়াল ওয়েবসাইট (lesscreation.com) পরিদর্শনকারী ও নিবন্ধিত ব্যবহারকারীদের ডেটা প্রক্রিয়াকরণের জন্য প্রযোজ্য।'
            )}
          </p>
          <p className="text-[#64748B]">
            {pick(
              "Note: For disclosures regarding our flagship Android mobile app 'Less Legal', please review our dedicated App Privacy Policy linked below.",
              "नोट: हमारे एंड्रॉइड मोबाइल ऐप 'Less Legal' के लिए समर्पित ऐप प्राइवेसी पॉलिसी लागू होती है, जिसे आप नीचे दिए गए लिंक से पढ़ सकते हैं।",
              "দ্রষ্টব্য: আমাদের 'Less Legal' অ্যান্ড্রয়েড মোবাইল অ্যাপের জন্য নিচে লিংক করা স্বতন্ত্র অ্যাপ গোপনীয়তা নীতি প্রযোজ্য।"
            )}
          </p>
        </section>

        {/* Section 2 */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-3">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-2.5">
            <span className="w-6 h-6 rounded-md bg-[#E8F8F0] border border-[#1DB96E]/25 text-[#16A34A] text-xs font-mono font-bold flex items-center justify-center shrink-0">
              2
            </span>
            <h2 className="text-sm sm:text-base font-bold text-[#111827]">
              {pick('Information We Process', 'हम जो जानकारी एकत्र करते हैं', 'আমরা যে তথ্য প্রক্রিয়া করি')}
            </h2>
          </div>
          <p>
            {pick(
              'We collect and process only the minimal necessary information required to operate the website safely, authenticate accounts, and resolve customer support inquiries:',
              'हम केवल वही डेटा एकत्र और संसाधित करते हैं जो वेबसाइट को सुरक्षित रूप से संचालित करने, उपयोगकर्ता खाते को प्रमाणित करने और ग्राहक सहायता प्रदान करने के लिए आवश्यक है:',
              'ওয়েবসাইট নিরাপদভাবে পরিচালনা, অ্যাকাউন্ট যাচাই এবং গ্রাহক সহায়তার জন্য কেবল ন্যূনতম প্রয়োজনীয় তথ্য সংগ্রহ করা হয়:'
            )}
          </p>

          <ul className="space-y-3">
            <li className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
              <strong className="text-[#111827] font-bold flex items-center gap-1.5 text-xs sm:text-sm">
                <UserCheck className="w-4 h-4 text-[#1DB96E] shrink-0" />
                <span>{pick('Authenticated Profile Data (UID):', 'खाता जानकारी (Authentication & UID):', 'অ্যাকাউন্ট তথ্য (Authentication ও UID):')}</span>
              </strong>
              <p className="text-xs text-[#64748B]">
                {pick(
                  'When you sign in to the website, we receive your display name, verified email address, profile picture URL, and a unique User Identifier (UID) to coordinate your active features.',
                  'जब आप वेबसाइट पर साइन इन करते हैं, तो हम आपका नाम, ईमेल पता, प्रोफ़ाइल चित्र URL और एक विशिष्ट यूज़र आईडी (UID) प्राप्त व संसाधित करते हैं।',
                  'ওয়েবসাইটে সাইন-ইন করলে আমরা আপনার নাম, ইমেইল ঠিকানা, প্রোফাইল ছবির URL এবং একটি অনন্য ইউজার আইডি (UID) গ্রহণ করি।'
                )}
              </p>
            </li>

            <li className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
              <strong className="text-[#111827] font-bold flex items-center gap-1.5 text-xs sm:text-sm">
                <Mail className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>{pick('Contact & Support Form Entries:', 'संपर्क व सहायता फ़ॉर्म:', 'যোগাযোগ ও সহায়তা ফর্ম:')}</span>
              </strong>
              <p className="text-xs text-[#64748B]">
                {pick(
                  'When you submit a support message, we collect your name, email address, query category, and message text to respond to your inquiry.',
                  'जब आप हमारे संपर्क फ़ॉर्म का उपयोग करते हैं, तो आपका नाम, ईमेल पता, पूछताछ का प्रकार और आपका संदेश प्राप्त होता है।',
                  'সহায়তা ফর্ম জমা দিলে আপনার প্রশ্নের উত্তর দেওয়ার জন্য নাম, ইমেইল ঠিকানা, বিষয় ও বার্তা সংগ্রহ করা হয়।'
                )}
              </p>
            </li>

            <li className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
              <strong className="text-[#111827] font-bold flex items-center gap-1.5 text-xs sm:text-sm">
                <CreditCard className="w-4 h-4 text-[#1DB96E] shrink-0" />
                <span>{pick('Payment Transaction Records:', 'भुगतान लेनदेन विवरण:', 'পেমেন্ট লেনদেনের বিবরণ:')}</span>
              </strong>
              <p className="text-xs text-[#64748B]">
                {pick(
                  'For pass purchases, we retain transaction metadata including Order ID, Payment ID, payment status, and activated pass tier to enable your premium access.',
                  'भुगतान ऑर्डर के लिए हम केवल ऑर्डर आईडी (Order ID), भुगतान आईडी (Payment ID), भुगतान स्थिति और खरीदे गए पास का विवरण सुरक्षित रूप से सहेजते हैं।',
                  'পাস ক্রয়ের ক্ষেত্রে আমরা কেবল Order ID, Payment ID, পেমেন্ট স্ট্যাটাস ও পাস বিবরণ সংরক্ষণ করি।'
                )}
              </p>
            </li>
          </ul>
        </section>

        {/* Section 3 */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-2.5">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-2.5">
            <span className="w-6 h-6 rounded-md bg-[#E8F8F0] border border-[#1DB96E]/25 text-[#16A34A] text-xs font-mono font-bold flex items-center justify-center shrink-0">
              3
            </span>
            <h2 className="text-sm sm:text-base font-bold text-[#111827]">
              {pick('User Authentication & Sign-In', 'उपयोगकर्ता प्रमाणीकरण', 'ব্যবহারকারী প্রমাণীকরণ')}
            </h2>
          </div>
          <p>
            {pick(
              'We utilize secure industry-standard cloud authentication protocols for user verification. When you log in, authentication is handled directly by secure systems. Less Creation never receives or stores your personal account password.',
              'हम उपयोगकर्ता लॉगिन व सत्यापन के लिए सुरक्षित क्लाउड प्रमाणीकरण प्रोटोकॉल का उपयोग करते हैं। जब आप साइन-इन करते हैं, तो सुरक्षित प्रमाणीकरण प्रदाता सीधे आपकी पहचान सत्यापित करता है। हम कभी भी आपका व्यक्तिगत लॉगिन पासवर्ड प्राप्त या संग्रहीत नहीं करते हैं।',
              'ব্যবহারকারী যাচাইয়ের জন্য আমরা নিরাপদ ক্লাউড প্রমাণীকরণ প্রোটোকল ব্যবহার করি। Less Creation কখনোই আপনার ব্যক্তিগত অ্যাকাউন্টের পাসওয়ার্ড গ্রহণ বা সংরক্ষণ করে না।'
            )}
          </p>
        </section>

        {/* Section 4 */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-2.5">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-2.5">
            <span className="w-6 h-6 rounded-md bg-[#E8F8F0] border border-[#1DB96E]/25 text-[#16A34A] text-xs font-mono font-bold flex items-center justify-center shrink-0">
              4
            </span>
            <h2 className="text-sm sm:text-base font-bold text-[#111827]">
              {pick('Secure Payment Processing (Razorpay)', 'सुरक्षित भुगतान प्रसंस्करण (Razorpay)', 'নিরাপদ পেমেন্ট প্রক্রিয়াকরণ (Razorpay)')}
            </h2>
          </div>
          <p>
            {pick(
              'Pass purchase transactions are processed securely through our authorized payment gateway partner (Razorpay). All financial detail entries occur directly within their encrypted, PCI-DSS compliant checkout interface. Less Creation never handles, logs, or stores credit/debit card numbers or UPI PINs.',
              'प्रीमियम पास के लिए वित्तीय लेनदेन का प्रसंस्करण हमारे अधिकृत सुरक्षित पेमेंट गेटवे पार्टनर (Razorpay) द्वारा किया जाता है। सभी भुगतान विवरण सीधे उनकी एन्क्रिप्टेड और PCI-DSS अनुपालन-प्रमाणित चेकआउट विंडो द्वारा संभाले जाते हैं। लेस क्रिएशन कभी भी आपके कार्ड नंबर, बैंक खाते की जानकारी या यूपीआई पिन को संग्रहीत या स्पर्श नहीं करता है।',
              'প্রিমিয়াম পাস লেনদেন Razorpay-এর নিরাপদ ও PCI-DSS কমপ্লায়েন্ট গেটওয়ে দ্বারা পরিচালিত হয়। Less Creation কখনোই আপনার কার্ড নম্বর, ব্যাংক তথ্য বা UPI পিন সংরক্ষণ করে না।'
            )}
          </p>
        </section>

        {/* Section 5 */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-2.5">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-2.5">
            <span className="w-6 h-6 rounded-md bg-[#E8F8F0] border border-[#1DB96E]/25 text-[#16A34A] text-xs font-mono font-bold flex items-center justify-center shrink-0">
              5
            </span>
            <h2 className="text-sm sm:text-base font-bold text-[#111827]">
              {pick('Local Browser Storage & On-Device Tools', 'लोकल स्टोरेज एवं ऑन-डिवाइस टूल्स', 'লোকাল স্টোরেজ ও অন-ডিভাইস টুলস')}
            </h2>
          </div>
          <p>
            {pick(
              'We do not deploy cross-site tracking scripts or ad cookies. All document and utility tools execute locally on your device without server uploads. We use essential local browser storage strictly to remember your visual theme preference and language setting.',
              'हम तीसरे पक्ष के विज्ञापन कुकीज़ या विज्ञापन ट्रैकर का उपयोग नहीं करते हैं। हमारे सभी डॉक्यूमेंट व यूटिलिटी टूल्स सीधे आपके डिवाइस पर काम करते हैं। हम केवल आपके ब्राउज़र के स्थानीय स्टोरेज का उपयोग करते हैं ताकि आपकी थीम (Dark/Light Mode) और भाषा प्राथमिकता को याद रखा जा सके।',
              'আমরা তৃতীয় পক্ষের বিজ্ঞাপন কুকিজ বা ট্র্যাকার ব্যবহার করি না। সব ডকুমেন্ট ও ইউটিলিটি টুল সরাসরি আপনার ডিভাইসে চলে। কেবল আপনার ভাষা ও থিম পছন্দ মনে রাখতে ব্রাউজারের লোকাল স্টোরেজ ব্যবহৃত হয়।'
            )}
          </p>
        </section>

        {/* Section 6 */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-2.5">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-2.5">
            <span className="w-6 h-6 rounded-md bg-[#E8F8F0] border border-[#1DB96E]/25 text-[#16A34A] text-xs font-mono font-bold flex items-center justify-center shrink-0">
              6
            </span>
            <h2 className="text-sm sm:text-base font-bold text-[#111827]">
              {pick('Content & Anonymous View Metrics', 'सामग्री व व्यू मीट्रिक्स', 'কনটেন্ট ও বেনামী ভিউ মেট্রিক্স')}
            </h2>
          </div>
          <p>
            {pick(
              'Articles and guides published on the website use anonymous view and helpfulness counters strictly to gauge reader utility. We do not build personal reading profiles or sell data to third-party advertisers.',
              'हमारी वेबसाइट पर उपलब्ध सामग्री की उपयोगिता को मापने के लिए अनाम व्यू काउंटर का उपयोग किया जाता है। हम आपकी व्यक्तिगत पढ़ने की आदतों को ट्रैक नहीं करते हैं और न ही यह डेटा किसी विज्ञापन नेटवर्क को बेचते हैं।',
              'ওয়েবসাইটে প্রকাশিত প্রবন্ধের উপযোগিতা বুঝতে বেনামী ভিউ কাউন্টার ব্যবহৃত হয়। আমরা ব্যক্তিগত পাঠের অভ্যাস ট্র্যাক বা বিক্রি করি না।'
            )}
          </p>
        </section>

        {/* Section 7 */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-3">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-2.5">
            <span className="w-6 h-6 rounded-md bg-[#E8F8F0] border border-[#1DB96E]/25 text-[#16A34A] text-xs font-mono font-bold flex items-center justify-center shrink-0">
              7
            </span>
            <h2 className="text-sm sm:text-base font-bold text-[#111827]">
              {pick('Data Deletion & Account Safety', 'डेटा विलोपन व खाता सुरक्षा', 'ডেটা মুছে ফেলা ও অ্যাকাউন্ট সুরক্ষা')}
            </h2>
          </div>
          <p>
            {pick(
              'Users retain full authority to delete their account and associated data at any time. You can initiate account and record deletion via our dedicated Account Deletion page:',
              'उपयोगकर्ताओं को अपने खाते और संबंधित डेटा को पूरी तरह से हटाने का अधिकार है। आप हमारे खाता विलोपन पृष्ठ के माध्यम से अपना खाता और सहेजे गए रिकॉर्ड हटाने का अनुरोध कर सकते हैं:',
              'ব্যবহারকারীরা যেকোনো সময় তাদের অ্যাকাউন্ট ও সংশ্লিষ্ট ডেটা স্থায়ীভাবে মুছে ফেলার অনুরোধ করতে পারেন:'
            )}
          </p>
          <div className="pt-1">
            <button
              onClick={() => onNavigate('app-delete-account')}
              className="px-4 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span>{pick('Go to Account Deletion Page', 'खाता विलोपन पृष्ठ पर जाएँ', 'অ্যাকাউন্ট ডিলিট পাতায় যান')}</span>
            </button>
          </div>
        </section>

        {/* Section 8 */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-3">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-2.5">
            <span className="w-6 h-6 rounded-md bg-[#E8F8F0] border border-[#1DB96E]/25 text-[#16A34A] text-xs font-mono font-bold flex items-center justify-center shrink-0">
              8
            </span>
            <h2 className="text-sm sm:text-base font-bold text-[#111827]">
              {pick('Your Rights & Support Contact', 'उपयोगकर्ता अधिकार व संपर्क', 'আপনার অধিকার ও সহায়তা যোগাযোগ')}
            </h2>
          </div>
          <p>
            {pick(
              'If you have questions regarding this Privacy Policy or wish to submit a support request, please reach out to our official support channel:',
              'यदि आपके पास इस गोपनीयता नीति के बारे में कोई प्रश्न हैं, या आप अपने सहेजे गए विवरण को हटाने का अनुरोध करना चाहते हैं, तो कृपया हमारे आधिकारिक समर्थन माध्यम पर संपर्क करें:',
              'এই গোপনীয়তা নীতি সম্পর্কে কোনো প্রশ্ন থাকলে বা সহায়তা চাইলে অনুগ্রহ করে আমাদের অফিসিয়াল ইমেইলে যোগাযোগ করুন:'
            )}
          </p>
          <div>
            <a
              href={`mailto:${supportEmail}`}
              className="text-xs font-bold text-[#16A34A] hover:underline inline-flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{supportEmail}</span>
            </a>
          </div>
        </section>
      </div>

      {/* Footer Navigation CTAs */}
      <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => onNavigate('app-privacy')}
          className="text-xs font-semibold text-[#111827] hover:text-[#16A34A] cursor-pointer transition-colors inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:border-[#1DB96E]/40 px-4 py-2 rounded-full whitespace-nowrap shadow-2xs"
        >
          <span>{pick('Read Less Legal App Privacy Policy', 'Less Legal ऐप गोपनीयता नीति पढ़ें', 'Less Legal অ্যাপ গোপনীয়তা নীতি পড়ুন')}</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#1DB96E] shrink-0" />
        </button>

        <button
          onClick={() => onNavigate('contact')}
          className="text-xs font-bold text-white bg-[#1DB96E] hover:bg-[#16A34A] cursor-pointer transition-colors px-4 py-2 rounded-full whitespace-nowrap shadow-sm"
        >
          {pick('Open Support Form', 'संपर्क फ़ॉर्म खोलें', 'সহায়তা ফর্ম খুলুন')}
        </button>
      </div>
    </div>
  );
};
