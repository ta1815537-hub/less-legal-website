import React from 'react';
import { PageRoute } from '../types';
import { SITE_CONFIG } from '../config';
import { Lock, ArrowUpRight, Database, HardDrive, CheckCircle2, HelpCircle } from '../components/icons/XmlIcons';
import { useLanguage } from '../context/LanguageContext';

interface AppPrivacyPolicyPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const AppPrivacyPolicyPage: React.FC<AppPrivacyPolicyPageProps> = ({ onNavigate }) => {
  const { pick } = useLanguage();
  const hasEmail = Boolean(SITE_CONFIG.supportEmail && SITE_CONFIG.supportEmail.trim() !== "");

  const tableData = [
    {
      category: pick('Account Info (Name, Email, Google User ID)', 'खाता जानकारी (नाम, ईमेल, गूगल आईडी)', 'অ্যাকাউন্ট তথ্য (নাম, ইমেইল, Google ID)'),
      collected: pick('Yes (when signed in)', 'हाँ (साइन-इन करने पर)', 'হ্যাঁ (সাইন-ইন করলে)'),
      purpose: pick('User authentication, profile sync, & Premium Pass subscription mapping', 'उपयोगकर्ता प्रमाणीकरण, खाता सिंक और प्रीमियम पास स्थिति मैपिंग', 'ব্যবহারকারী প্রমাণীকরণ, প্রোফাইল সিঙ্ক ও প্রিমিয়াম পাস যাচাই'),
      storage: pick('Secure Authentication Server & Cloud Database', 'सुरक्षित प्रमाणीकरण सर्वर एवं क्लाउड डेटाबेस', 'নিরাপদ প্রমাণীকরণ সার্ভার ও ক্লাউড ডেটাবেস'),
      shared: pick('No', 'नहीं', 'না'),
      retention: pick('Retained until account is deleted by user', 'उपयोगकर्ता द्वारा खाता हटाने तक', 'ব্যবহারকারী অ্যাকাউন্ট মুছে ফেলা পর্যন্ত')
    },
    {
      category: pick('Legal Documents, Drafts & PDFs', 'कानूनी दस्तावेज़, ड्राफ्ट एवं पीडीएफ', 'আইনি নথি, ড্রাফট ও PDF'),
      collected: pick('No (Processed locally)', 'नहीं (स्थानीय रूप से प्रोसेस)', 'না (ডিভাইসে প্রসেস হয়)'),
      purpose: pick('PDF editing, merging, viewing, & document organization', 'पीडीएफ एडिटिंग, मर्जिंग, व्यूइंग और ऑर्गनाइजेशन', 'PDF সম্পাদনা, মার্জ, দেখা ও নথি সাজানো'),
      storage: pick('Local Android Device Storage (Optional user-initiated Google Drive backup)', 'एंड्रॉइड डिवाइस स्टोरेज (वैकल्पिक गूगल ड्राइव बैकअप)', 'ডিভাইস স্টোরেজ (ঐচ্ছিক Google Drive ব্যাকআপ)'),
      shared: pick('No', 'नहीं', 'না'),
      retention: pick('Stored on device until deleted by user', 'उपयोगकर्ता द्वारा डिलीट करने तक फोन पर सहेजा गया', 'ব্যবহারকারী না মোছা পর্যন্ত ডিভাইসে সংরক্ষিত')
    },
    {
      category: pick('Case Diary Records & Client Notes', 'केस डायरी रिकॉर्ड्स और क्लाइंट नोट्स', 'কেস ডায়েরি রেকর্ড ও ক্লায়েন্ট নোট'),
      collected: pick('Yes (If cloud sync enabled)', 'हाँ (यदि क्लाउड सिंक सक्षम है)', 'হ্যাঁ (ক্লাউড সিঙ্ক চালু থাকলে)'),
      purpose: pick('Organizing court hearing schedules, client references, & notes', 'सुनवाई की तिथियां, केस तिथियां और नोट्स व्यवस्थित करना', 'শুনানির তারিখ ও নোট সাজিয়ে রাখা'),
      storage: pick('Local Device Storage & Secure Cloud Server (for cloud-synced accounts)', 'डिवाइस स्टोरेज एवं सुरक्षित क्लाउड सर्वर (सिंक किए गए खातों के लिए)', 'ডিভাইস স্টোরেজ ও নিরাপদ ক্লাউড সার্ভার'),
      shared: pick('No', 'नहीं', 'না'),
      retention: pick('Retained until deleted by user or account deletion', 'उपयोगकर्ता द्वारा डिलीट करने या खाता हटाने तक', 'ব্যবহারকারী মুছে ফেলা পর্যন্ত')
    },
    {
      category: pick('Advertising Identifiers (AAID & Device Metrics)', 'विज्ञापन पहचानकर्ता (AAID एवं डिवाइस मीट्रिक)', 'বিজ্ঞাপন আইডি (AAID ও ডিভাইস মেট্রিক্স)'),
      collected: pick('Yes (Free tier only)', 'हाँ (केवल निःशुल्क संस्करण)', 'হ্যাঁ (কেবল ফ্রি সংস্করণে)'),
      purpose: pick('Serving banner & interstitial ads via Google AdMob (Free tier)', 'Google AdMob द्वारा बैनर और इंटरस्टिशियल विज्ञापन प्रदर्शित करना', 'Google AdMob-এর মাধ্যমে ফ্রি সংস্করণে বিজ্ঞাপন দেখানো'),
      storage: pick('Google AdMob & Google Play Services Infrastructure', 'Google AdMob एवं Google Play Services इंफ्रास्ट्रक्चर', 'Google AdMob ও Google Play Services অবকাঠামো'),
      shared: pick('Google AdMob / Advertising Partners', 'Google AdMob / विज्ञापन नेटवर्क', 'Google AdMob / বিজ্ঞাপন অংশীদার'),
      retention: pick('Managed according to Google AdMob data policies', 'Google AdMob डेटा नीतियों के अनुसार', 'Google AdMob নীতি অনুযায়ী')
    },
    {
      category: pick('Location Information', 'स्थान जानकारी (Location)', 'অবস্থান তথ্য (Location)'),
      collected: pick('Optional (Permission based)', 'वैकल्पिक (अनुमति मिलने पर)', 'ঐচ্ছিক (অনুমতি সাপেক্ষে)'),
      purpose: pick('Calculating location-accurate Panchang schedules & sunrise times', 'स्थानीय पंचांग और सूर्योदय-सूर्यास्त की सटीक गणना', 'পঞ্জিকা ও সূর্যোদয়-সূর্যাস্তের সঠিক হিসাব'),
      storage: pick('Processed on-device only', 'केवल डिवाइस पर स्थानीय रूप से गणना की जाती है', 'শুধুমাত্র ডিভাইসেই প্রসেস হয়'),
      shared: pick('No', 'नहीं', 'না'),
      retention: pick('Not stored or logged permanently', 'स्थायी रूप से सहेजा या संग्रहीत नहीं किया जाता', 'স্থায়ীভাবে সংরক্ষিত হয় না')
    },
    {
      category: pick('Payment & Transaction Details', 'भुगतान एवं लेनदेन विवरण (Payment Info)', 'পেমেন্ট ও লেনদেনের বিবরণ'),
      collected: pick('Yes (Order ID & Plan Status)', 'हाँ (ऑर्डर आईडी एवं पास प्रकार)', 'হ্যাঁ (Order ID ও প্ল্যান স্ট্যাটাস)'),
      purpose: pick('Activating ad-free Premium Passes & billing customer support', 'विज्ञापन-मुक्त पास सक्रिय करना और ग्राहक सहायता', 'বিজ্ঞাপন-মুক্ত প্রিমিয়াম পাস সক্রিয় ও সহায়তা প্রদান'),
      storage: pick('Razorpay Payments / Google Play Billing & Secure Server pass status mapping', 'Razorpay Payments / Google Play Billing एवं सुरक्षित सर्वर मैपिंग', 'Razorpay / Google Play Billing ও নিরাপদ সার্ভার ম্যাপিং'),
      shared: pick('Payment Gateway (Razorpay / Google Play)', 'पेमेंट गेटवे (Razorpay / Google Play)', 'পেমেন্ট গেটওয়ে (Razorpay / Google Play)'),
      retention: pick('Transaction receipts retained up to 7 years for tax compliance', 'टैक्स और वित्तीय ऑडिट के लिए 7 साल तक सुरक्षित', 'কর ও অডিট নিয়মে ৭ বছর পর্যন্ত সংরক্ষিত')
    }
  ];

  return (
    <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28 space-y-8 text-[#111827]">
      {/* Header */}
      <div className="mod-card p-6 sm:p-8 space-y-3 text-center sm:text-left">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E0F2FE] text-[#2563EB] text-[10px] font-bold uppercase tracking-wider">
          <span>{pick('GOOGLE PLAY DATA SAFETY DISCLOSURES', 'गूगल प्ले डेटा सुरक्षा प्रकटीकरण', 'Google Play ডেটা নিরাপত্তা তথ্য')}</span>
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#111827] tracking-tight border-l-[3px] border-[#1DB96E] pl-3">
          {pick('Less Legal — Privacy Policy', 'Less Legal — गोपनीयता नीति', 'Less Legal — গোপনীয়তা নীতি')}
        </h1>
        
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B] font-medium pt-1">
          <span>{pick('Updated On: 12 Aug 2026', 'अंतिम अपडेट: 12 अगस्त 2026', 'হালনাগাদ: ১২ আগস্ট ২০২৬')}</span>
          <span>•</span>
          <span>{pick('Platform: Google Play Store Compliant', 'प्लेटफॉर्म: गूगल प्ले स्टोर', 'প্ল্যাটফর্ম: Google Play Store অনুমোদিত')}</span>
        </div>
      </div>

      {/* Summary Highlight Box */}
      <div className="mod-card p-5 sm:p-6 rounded-2xl space-y-2 text-xs sm:text-sm text-[#475569] border-l-[3px] border-l-[#1DB96E]">
        <div className="font-bold text-sm sm:text-base text-[#111827] flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#16A34A]" />
          <span>{pick('Core App Privacy Principles', 'ऐप गोपनीयता के मुख्य सिद्धांत', 'অ্যাপ গোপনীয়তার মূল নীতিমালা')}</span>
        </div>
        <p className="leading-relaxed font-normal">
          {pick(
            'Less Legal is built with privacy at its core. Your private legal files, PDFs, notes, and local documents are processed locally on your Android device. We use secure encrypted server authentication for account sync, Google AdMob for free-tier advertising, optional user-initiated Google Drive backups, and Razorpay / Google Play for ad-free Premium Pass subscriptions.',
            'Less Legal आपकी फ़ाइलों और दस्तावेज़ों की गोपनीयता को सर्वोच्च प्राथमिकता देता है। आपके पीडीएफ, नोट्स और लोकल रिकॉर्ड्स आपके एंड्रॉइड फोन पर स्थानीय रूप से प्रोसेस होते हैं। हम खाते के समन्वय के लिए सुरक्षित क्लाउड प्रमाणीकरण सर्वर, मुफ्त संस्करण में विज्ञापनों के लिए Google AdMob, वैकल्पिक बैकअप के लिए Google Drive और विज्ञापन-मुक्त पास के लिए Razorpay / Google Play का उपयोग करते हैं।',
            'Less Legal আপনার ফাইল ও নথির গোপনীয়তাকে সর্বোচ্চ গুরুত্ব দেয়। আপনার PDF, নোট ও লোকাল রেকর্ড আপনার অ্যান্ড্রয়েড ফোনেই প্রসেস হয়। অ্যাকাউন্ট সিঙ্কের জন্য নিরাপদ সার্ভার প্রমাণীকরণ, ফ্রি সংস্করণে Google AdMob, ঐচ্ছিক Google Drive ব্যাকআপ এবং বিজ্ঞাপন-মুক্ত পাসের জন্য Razorpay / Google Play ব্যবহৃত হয়।'
          )}
        </p>
      </div>

      {/* DATA COLLECTION TABLE SECTION */}
      <div className="mod-card p-5 sm:p-6 rounded-2xl space-y-4">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-[#16A34A]" />
          <h2 className="text-lg sm:text-xl font-bold text-[#111827]">
            {pick(
              'Comprehensive Data Collection & Processing Disclosures',
              'व्यापक ऐप डेटा संग्रह एवं प्रसंस्करण तालिका',
              'বিস্তারিত অ্যাপ ডেটা সংগ্রহ ও প্রক্রিয়াকরণ বিবরণী'
            )}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-200 bg-[#F8FAFC] text-[#111827] font-bold">
                <th className="py-2.5 px-3 min-w-[150px] font-bold">{pick('Data Category', 'डेटा श्रेणी', 'ডেটার ধরন')}</th>
                <th className="py-2.5 px-3 min-w-[100px] font-bold">{pick('Collected?', 'संग्रहीत?', 'সংগৃহীত?')}</th>
                <th className="py-2.5 px-3 min-w-[200px] font-bold">{pick('Purpose', 'उद्देश्य', 'উদ্দেশ্য')}</th>
                <th className="py-2.5 px-3 min-w-[180px] font-bold">{pick('Where Processed / Stored', 'कहाँ प्रोसेस / संग्रहीत', 'কোথায় সংরক্ষিত')}</th>
                <th className="py-2.5 px-3 min-w-[100px] font-bold">{pick('Shared?', 'साझा?', 'শেয়ারকৃত?')}</th>
                <th className="py-2.5 px-3 min-w-[160px] font-bold">{pick('Retention Period', 'अवधि', 'সংরক্ষণ সময়কাল')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-[#475569] font-normal">
              {tableData.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-[#111827]">{row.category}</td>
                  <td className="py-2.5 px-3">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${row.collected.includes('Yes') || row.collected.includes('हाँ') || row.collected.includes('হ্যাঁ') ? 'text-[#16A34A] bg-[#E8F8F0] font-bold' : 'text-[#64748B]'}`}>
                      {row.collected}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">{row.purpose}</td>
                  <td className="py-2.5 px-3">{row.storage}</td>
                  <td className="py-2.5 px-3 font-medium text-[#111827]">{row.shared}</td>
                  <td className="py-2.5 px-3 text-[#64748B]">{row.retention}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Policy Sections */}
      <div className="space-y-5 text-sm leading-relaxed text-[#475569]">
        {/* Section 1: Google Sign-In */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-3">
          <h2 className="text-lg font-bold text-[#111827] border-b border-slate-200 pb-2">
            {pick('1. Google Sign-In & Authentication Disclosures', '1. Google साइन-इन एवं खाता जानकारी', '১. Google সাইন-ইন ও অ্যাকাউন্ট তথ্য')}
          </h2>
          <p>
            {pick(
              'When you authenticate using Google Sign-In, Less Legal receives basic identity fields from Google: your full name, email address, and unique Google account identifier.',
              'जब आप Google Sign-In के माध्यम से साइन इन करना चुनते हैं, तो Less Legal केवल बुनियादी प्रमाणीकरण फ़ील्ड प्राप्त करता है: आपका पूरा नाम, ईमेल पता और गूगल खाता पहचानकर्ता (Google User ID)।',
              'Google Sign-In ব্যবহার করলে Less Legal কেবল সাধারণ পরিচিতি তথ্য পায়: আপনার পূর্ণ নাম, ইমেইল ঠিকানা এবং অনন্য Google অ্যাকাউন্ট আইডি।'
            )}
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-[#334155]">
            <li>
              <strong className="text-[#111827]">{pick('Why Used:', 'उपयोग का कारण:', 'কেন ব্যবহৃত হয়:')}</strong>{' '}
              {pick(
                'To manage your user account, synchronize preferences, and verify active ad-free Premium Passes.',
                'खाता बनाने, प्राथमिकताओं को सिंक करने और आपके विज्ञापन-मुक्त पास को प्रमाणित करने के लिए।',
                'ব্যবহারকারীর অ্যাকাউন্ট পরিচালনা, পছন্দ সিঙ্ক এবং বিজ্ঞাপন-মুক্ত প্রিমিয়াম পাস যাচাই করতে।'
              )}
            </li>
            <li>
              <strong className="text-[#111827]">{pick('Storage:', 'भंडारण:', 'সংরক্ষণ:')}</strong>{' '}
              {pick(
                'Stored securely in encrypted authentication servers and cloud database infrastructure.',
                'सुरक्षित एन्क्रिप्टेड प्रमाणीकरण सर्वर और क्लाउड डेटाबेस इंफ्रास्ट्रक्चर में।',
                'নিরাপদ এনক্রিপ্টেড প্রমাণীকরণ সার্ভার ও ক্লাউড ডেটাবেসে সংরক্ষিত।'
              )}
            </li>
            <li>
              <strong className="text-[#111827]">{pick('Google Passwords:', 'गूगल पासवर्ड:', 'Google পাসওয়ার্ড:')}</strong>{' '}
              {pick(
                'Less Legal NEVER receives or stores your Google account passwords.',
                'Less Legal आपके गूगल पासवर्ड तक कभी भी पहुंच या भंडारण नहीं करता है।',
                'Less Legal কখনোই আপনার Google অ্যাকাউন্টের পাসওয়ার্ড গ্রহণ বা সংরক্ষণ করে না।'
              )}
            </li>
            <li>
              <strong className="text-[#111827]">{pick('Deletion:', 'विलोपन:', 'অ্যাকাউন্ট মুছে ফেলা:')}</strong>{' '}
              {pick(
                'You can delete your account and profile data anytime via in-app settings or at /less-legal/delete-account.',
                'आप ऐप सेटिंग से या /less-legal/delete-account पर जाकर अपना खाता और डेटा कभी भी डिलीट कर सकते हैं।',
                'অ্যাপ সেটিংস বা /less-legal/delete-account থেকে যেকোনো সময় অ্যাকাউন্ট ও ডেটা মুছে ফেলা যায়।'
              )}
            </li>
          </ul>
        </section>

        {/* Section 2: Server Infrastructure */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-3">
          <h2 className="text-lg font-bold text-[#111827] border-b border-slate-200 pb-2">
            {pick('2. Cloud Server Infrastructure & Services', '2. सुरक्षित क्लाउड सर्वर इंफ्रास्ट्रक्चर सेवाएँ', '২. ক্লাউড সার্ভার পরিকাঠামো ও সেবা')}
          </h2>
          <p>
            {pick(
              'Less Legal integrates secure cloud server infrastructure services as detailed below:',
              'Less Legal ऐप निम्नलिखित सुरक्षित सर्वर सेवाओं का उपयोग करता है:',
              'Less Legal নিচে বর্ণিত নিরাপদ ক্লাউড সার্ভার সেবাসমূহ ব্যবহার করে:'
            )}
          </p>
          <ul className="space-y-3">
            <li className="flex items-start gap-3 py-1.5">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827] font-bold">
                  {pick('Secure Authentication Server:', 'सुरक्षित प्रमाणीकरण सर्वर (Authentication Server):', 'নিরাপদ প্রমাণীকরণ সার্ভার:')}
                </strong>{' '}
                <span>{pick('Provides secure sign-in and encrypted session token management.', 'सुरक्षित साइन-इन और एन्क्रिप्टेड टोकन प्रबंधन के लिए।', 'নিরাপদ সাইন-ইন ও এনক্রিপ্টেড সেশন টোকেন ব্যবস্থাপনার জন্য।')}</span>
              </div>
            </li>
            <li className="flex items-start gap-3 py-1.5">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827] font-bold">
                  {pick('Cloud Database Server:', 'क्लाउड डेटाबेस सर्वर (Cloud Database Server):', 'ক্লাউড ডেটাবেস সার্ভার:')}
                </strong>{' '}
                <span>{pick('Stores account profile metadata and user-synced case diary notes if cloud sync is enabled.', 'उपयोगकर्ता प्रोफ़ाइल और क्लाउड-सिंक किए गए केस नोट्स (सक्षम होने पर) को संग्रहीत करने के लिए।', 'ক্লাউড সিঙ্ক চালু থাকলে প্রোফাইল ও কেস নোট সংরক্ষণ করে।')}</span>
              </div>
            </li>
            <li className="flex items-start gap-3 py-1.5">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827] font-bold">
                  {pick('Diagnostic & Crash Reporting Server:', 'डायग्नोस्टिक एवं स्थिरता सर्वर:', 'ডায়াগনস্টিক ও ক্র্যাশ রিপোর্টিং:')}
                </strong>{' '}
                <span>{pick('Captures anonymous diagnostic stack traces to identify and fix application crashes.', 'अनाम क्रैश लॉग्स एकत्र करके ऐप की स्थिरता सुनिश्चित करने के लिए।', 'অ্যাপের স্থায়িত্ব বজায় রাখতে বেনামী ক্র্যাশ লগ বিশ্লেষণ করে।')}</span>
              </div>
            </li>
          </ul>
        </section>

        {/* Section 3: AdMob Disclosures */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-3">
          <h2 className="text-lg font-bold text-[#111827] border-b border-slate-200 pb-2">
            {pick('3. Advertising & Google AdMob Disclosures', '3. विज्ञापन एवं Google AdMob प्रकटीकरण', '৩. বিজ্ঞাপন ও Google AdMob তথ্য')}
          </h2>
          <p>
            {pick(
              'The free edition of Less Legal displays third-party advertisements served by Google AdMob. Google AdMob may process device identifiers (including the Google Advertising ID / AAID) to serve ads, prevent fraud, and report ad performance in compliance with Google AdMob privacy standards.',
              'Less Legal का निःशुल्क संस्करण Google AdMob द्वारा दिए गए विज्ञापन प्रदर्शित करता है। AdMob प्रासंगिक विज्ञापन दिखाने और विज्ञापन आवृत्ति को सीमित करने के लिए गूगल विज्ञापन पहचानकर्ताओं (AAID) और डिवाइस मीट्रिक्स को प्रोसेस कर सकता है।',
              'Less Legal-এর ফ্রি সংস্করণে Google AdMob-এর মাধ্যমে বিজ্ঞাপন প্রদর্শিত হয়। বিজ্ঞাপন প্রদর্শনের জন্য Google AdMob ডিভাইস আইডি (AAID) ব্যবহার করতে পারে।'
            )}
          </p>
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1">
            <strong className="text-[#111827] font-bold">{pick('Ad-Free Premium Pass Upgrade:', 'विज्ञापन-मुक्त प्रीमियम पास:', 'বিজ্ঞাপন-মুক্ত প্রিমিয়াম পাস:')}</strong>
            <p className="text-xs sm:text-sm leading-relaxed">
              {pick(
                'Users purchasing an active Premium Pass (₹59 for 3 Months or ₹99 for Lifetime Special Offer) enjoy a 100% ad-free experience with zero AdMob ad network requests during their pass validity.',
                'जो उपयोगकर्ता सक्रिय प्रीमियम पास (₹59 / 3 महीने या ₹99 / लाइफटाइम विशेष ऑफर) खरीदते हैं, वे 100% विज्ञापन-मुक्त अनुभव का आनंद लेते हैं। प्रीमियम उपयोगकर्ताओं के लिए AdMob विज्ञापन अनुरोध पूरी तरह से बंद हो जाते हैं।',
                'সক্রিয় প্রিমিয়াম পাস (₹৫৯ বা ₹৯৯ লাইফটাইম অফার) গ্রহণকারী ব্যবহারকারীরা সম্পূর্ণ বিজ্ঞাপন-মুক্ত অভিজ্ঞতা উপভোগ করেন।'
              )}
            </p>
          </div>
        </section>

        {/* Section 4: Google Drive Backup */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-3">
          <h2 className="text-lg font-bold text-[#111827] border-b border-slate-200 pb-2">
            {pick('4. Google Drive Backup & Scoped Permissions', '4. गूगल ड्राइव बैकअप एवं अनुमतियाँ', '৪. Google Drive ব্যাকআপ ও অনুমতি')}
          </h2>
          <p>
            {pick(
              'Less Legal provides an optional, user-initiated Google Drive backup feature. Document backups occur strictly when initiated by the user.',
              'Less Legal एक वैकल्पिक, उपयोगकर्ता-शुरू की गई गूगल ड्राइव बैकअप सुविधा प्रदान करता है। बैकअप केवल तभी शुरू होता है जब आप इसे ऐप में चुनते हैं।',
              'Less Legal ঐচ্ছিক Google Drive ব্যাকআপ সুবিধা প্রদান করে, যা কেবল ব্যবহারকারীর অনুমতিতে কাজ করে।'
            )}
          </p>
          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex items-start gap-3 py-1.5">
              <HardDrive className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827] font-bold">
                  {pick('Scoped App Folder Permission:', 'सीमित ऐप फ़ोल्डर अनुमति (Scoped Scope):', 'সীমিত অ্যাপ ফোল্ডার অনুমতি:')}
                </strong>{' '}
                <span>
                  {pick(
                    'The app requests scoped access exclusively to its designated hidden app folder (`drive.appdata`). Less Legal CANNOT view, read, or modify unrelated personal files in your Google Drive.',
                    'ऐप केवल अपने निजी ऐप डेटा फ़ोल्डर (drive.appdata) तक पहुँच का अनुरोध करता है। Less Legal आपकी ड्राइव में अन्य निजी फ़ाइलों को कभी भी नहीं देख या बदल सकता है।',
                    'অ্যাপটি কেবল তার নির্দিষ্ট অ্যাপ ডেটা ফোল্ডারে (drive.appdata) প্রবেশ করে এবং আপনার ড্রাইভের অন্য কোনো ব্যক্তিগত ফাইল দেখে না।'
                  )}
                </span>
              </div>
            </div>
            <div className="flex items-start gap-3 py-1.5">
              <HelpCircle className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827] font-bold">
                  {pick('Stopping & Revoking Backup Access:', 'बैकअप रोकना या अनुमति रद्द करना:', 'ব্যাকআপ বন্ধ ও অনুমতি বাতিল:')}
                </strong>{' '}
                <span>
                  {pick(
                    'You can disable backup in app settings or revoke access anytime via Google Account Security at myaccount.google.com/permissions.',
                    'आप ऐप सेटिंग में बैकअप बंद कर सकते हैं या myaccount.google.com/permissions पर जाकर गूगल खाता सुरक्षा से अनुमति रद्द कर सकते हैं।',
                    'আপনি অ্যাপ সেটিংস থেকে ব্যাকআপ বন্ধ করতে পারেন অথবা myaccount.google.com/permissions থেকে অনুমতি বাতিল করতে পারেন।'
                  )}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Local Processing */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-3">
          <h2 className="text-lg font-bold text-[#111827] border-b border-slate-200 pb-2">
            {pick('5. On-Device Local Document Processing', '5. स्थानीय दस्तावेज़ प्रसंस्करण', '৫. অন-ডিভাইস নথি প্রক্রিয়াকরণ')}
          </h2>
          <p>
            {pick(
              'All core document utilities — including PDF merging, splitting, formatting, poster creation, local notes, and legal calculators — are processed 100% locally on your Android device. Your private files are never uploaded automatically to remote servers.',
              'सभी मुख्य पीडीएफ टूल्स (मर्ज, स्प्लिट, व्यू, कंप्रेस), पोस्टर्स क्रिएशन, नोट्स और कानूनी टूल्स आपके एंड्रॉइड डिवाइस पर पूरी तरह से स्थानीय रूप से संसाधित होते हैं। आपकी संवेदनशील फाइलें हमारे सर्वर पर स्वचालित रूप से अपलोड नहीं होती हैं।',
              'সমস্ত PDF টুলস, পোস্টার মেকার, নোটস ও ক্যালকুলেটর আপনার ডিভাইসেই প্রসেস হয়; ব্যক্তিগত ফাইল সার্ভারে আপলোড হয় না।'
            )}
          </p>
        </section>

        {/* Section 6: Payment Gateway */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-3">
          <h2 className="text-lg font-bold text-[#111827] border-b border-slate-200 pb-2">
            {pick('6. Payment Gateway & Financial Security', '6. भुगतान गेटवे एवं वित्तीय सुरक्षा', '৬. পেমেন্ট গেটওয়ে ও আর্থিক নিরাপত্তা')}
          </h2>
          <p>
            {pick(
              'Financial transactions for Premium Passes (₹59 / 3 Months or ₹99 / Lifetime Special Offer) are processed directly by authorized payment intermediaries including Razorpay Software Private Limited and/or Google Play Billing. Less Legal does not store sensitive cardholder data, bank credentials, or UPI PINs.',
              'विज्ञापन-मुक्त पास (₹59 / 3 महीने या ₹99 / लाइफटाइम विशेष ऑफर) के लिए वित्तीय लेनदेन Razorpay Software Private Limited और/या Google Play Billing द्वारा सीधे संसाधित किए जाते हैं। Less Legal आपके डेबिट/क्रेडिट कार्ड विवरण, बैंक क्रेडेंशियल या यूपीआई पिन को कभी भी संग्रहीत नहीं करता है।',
              'প্রিমিয়াম পাসের লেনদেন Razorpay বা Google Play Billing দ্বারা নিরাপদভাবে সম্পন্ন হয়; আমরা কার্ড বা UPI তথ্য সংরক্ষণ করি না।'
            )}
          </p>
        </section>

        {/* Section 7: Account Deletion */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-3">
          <h2 className="text-lg font-bold text-[#111827] border-b border-slate-200 pb-2">
            {pick('7. Account & Data Deletion Disclosures', '7. खाता विलोपन एवं अधिकार', '৭. অ্যাকাউন্ট ও ডেটা মুছে ফেলা')}
          </h2>
          <p>
            {pick(
              'You have the right to request permanent deletion of your Less Legal user account and associated cloud data. Deletion can be executed in-app via Settings -> Account -> Delete Account & Data or via web at /less-legal/delete-account.',
              'आप कभी भी अपने Less Legal खाते और क्लाउड डेटा को स्थायी रूप से हटाने का अनुरोध कर सकते हैं। आप ऐप में (Settings -> Account -> Delete Account & Data) या हमारी वेब विलोपन सेवा (/less-legal/delete-account) के माध्यम से अनुरोध कर सकते हैं।',
              'আপনি যেকোনো সময় Settings -> Account -> Delete Account & Data বা /less-legal/delete-account পাতার মাধ্যমে অ্যাকাউন্ট মুছে ফেলতে পারেন।'
            )}
          </p>
        </section>

        {/* Section 8: Developer Info */}
        <section className="mod-card p-5 sm:p-6 rounded-2xl space-y-3">
          <h2 className="text-lg font-bold text-[#111827] border-b border-slate-200 pb-2">
            {pick('8. Developer Identity & Privacy Contact', '8. डेवलपर एवं गोपनीयता संपर्क', '৮. ডেভেলপার ও গোপনীয়তা যোগাযোগ')}
          </h2>
          <p>
            {pick(
              'Less Legal is an independent application developed and published by Less Creation. For privacy questions, contact us at:',
              'Less Legal, Less Creation द्वारा विकसित स्वतंत्र एप्लिकेशन है। किसी भी गोपनीयता संबंधी प्रश्न के लिए हमसे संपर्क करें:',
              'Less Legal হলো Less Creation কর্তৃক নির্মিত একটি স্বাধীন অ্যাপ্লিকেশন। যেকোনো প্রশ্নের জন্য যোগাযোগ করুন:'
            )}
          </p>
          {hasEmail && (
            <p className="pt-1 font-bold text-[#16A34A]">
              <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="hover:underline">
                {SITE_CONFIG.supportEmail}
              </a>
            </p>
          )}
        </section>
      </div>

      {/* Navigation Footer */}
      <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-[#475569]">
        <button
          onClick={() => onNavigate('app-delete-account')}
          className="hover:text-[#16A34A] cursor-pointer transition-colors hover:underline inline-flex items-center gap-1"
        >
          <span>{pick('Delete Account & Data', 'खाता और डेटा डिलीट करें', 'অ্যাকাউন্ট ও ডেটা মুছুন')}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onNavigate('privacy')}
          className="hover:text-[#16A34A] cursor-pointer transition-colors hover:underline inline-flex items-center gap-1"
        >
          <span>{pick('View Website Privacy Policy', 'वेबसाइट गोपनीयता नीति देखें', 'ওয়েবসাইট গোপনীয়তা নীতি দেখুন')}</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
};
