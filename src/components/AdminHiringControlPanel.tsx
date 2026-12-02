import React, { useState, useEffect } from 'react';
import { 
  Briefcase, Lock, CheckCircle2, AlertTriangle, Search, Filter, 
  Trash2, Mail, Phone, ExternalLink, Copy, Check, Download, 
  MessageSquare, User, Clock, ShieldAlert, Sparkles, Server, 
  ChevronRight, Save, Edit3, Eye, FileText, Send
} from './icons/XmlIcons';
import { 
  adminStorage, 
  JobApplication, 
  SiteAppConfig 
} from '../utils/adminStorage';
import { useLanguage } from '../context/LanguageContext';

interface AdminHiringControlPanelProps {
  adminEmail?: string;
  onShowToast: (message: string, type: 'success' | 'error') => void;
}

export const AdminHiringControlPanel: React.FC<AdminHiringControlPanelProps> = ({
  adminEmail,
  onShowToast
}) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';

  // State
  const [config, setConfig] = useState<SiteAppConfig>(adminStorage.getSiteAppConfig());
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Candidate Note editing
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Load config and listen to applications
  useEffect(() => {
    // Config listener
    const unsubConfig = adminStorage.listenSiteAppConfig((cfg) => {
      setConfig(cfg);
    });

    // Job applications real-time listener
    const unsubApps = adminStorage.listenJobApplications((apps) => {
      setApplications(apps);
    });

    return () => {
      unsubConfig();
      unsubApps();
    };
  }, []);

  // Save Portal Control Status
  const handleSavePortalStatus = async (newStatus: 'maintenance' | 'open' | 'closed') => {
    setIsSavingConfig(true);
    try {
      const updated: SiteAppConfig = {
        ...config,
        hiringPortalStatus: newStatus,
        lastUpdated: new Date().toISOString(),
        updatedBy: adminEmail || 'Admin'
      };
      await adminStorage.updateSiteAppConfig(updated);
      setConfig(updated);
      onShowToast(
        isHindi 
          ? `हायरिंग पोर्टल स्थिति '${newStatus === 'maintenance' ? 'मेंटेनेंस (Locked)' : newStatus === 'open' ? 'ओपन (स्वीकार्य)' : 'बंद'}' पर सेट हो गई!` 
          : `Hiring portal status updated to '${newStatus.toUpperCase()}'!`,
        'success'
      );
    } catch (err) {
      console.error('Failed to update portal status', err);
      onShowToast(isHindi ? 'स्थिति अपडेट करने में विफल!' : 'Failed to update portal status!', 'error');
    } finally {
      setIsSavingConfig(false);
    }
  };

  // Save Custom Maintenance Notice Message
  const handleSaveMaintenanceMessage = async () => {
    setIsSavingConfig(true);
    try {
      const updated: SiteAppConfig = {
        ...config,
        lastUpdated: new Date().toISOString(),
        updatedBy: adminEmail || 'Admin'
      };
      await adminStorage.updateSiteAppConfig(updated);
      setConfig(updated);
      onShowToast(isHindi ? 'मेंटेनेंस संदेश सफलतापूर्वक सहेजा गया!' : 'Maintenance notice saved successfully!', 'success');
    } catch (err) {
      console.error('Failed to save message', err);
      onShowToast(isHindi ? 'संदेश सहेजने में विफल!' : 'Failed to save notice message!', 'error');
    } finally {
      setIsSavingConfig(false);
    }
  };

  // Status Updater for candidate application
  const handleUpdateAppStatus = async (id: string, status: JobApplication['status']) => {
    try {
      await adminStorage.updateJobApplicationStatus(id, status);
      onShowToast(isHindi ? 'उम्मीदवार की स्थिति अपडेट हो गई!' : 'Application status updated!', 'success');
    } catch (err) {
      console.error('Failed to update app status', err);
      onShowToast(isHindi ? 'स्थिति अपडेट विफल!' : 'Failed to update status!', 'error');
    }
  };

  // Save internal admin note
  const handleSaveAdminNote = async (id: string) => {
    try {
      const target = applications.find(a => a.id === id);
      if (target) {
        await adminStorage.updateJobApplicationStatus(id, target.status, noteInput);
        setEditingNoteId(null);
        setNoteInput('');
        onShowToast(isHindi ? 'आंतरिक नोट सहेजा गया!' : 'Admin note saved!', 'success');
      }
    } catch (err) {
      console.error('Failed to save note', err);
      onShowToast(isHindi ? 'नोट सहेजने में विफल!' : 'Failed to save note!', 'error');
    }
  };

  // Delete application
  const handleDeleteApp = async (id: string) => {
    if (confirm(isHindi ? 'क्या आप इस आवेदन को स्थायी रूप से हटाना चाहते हैं?' : 'Are you sure you want to delete this candidate application?')) {
      try {
        await adminStorage.deleteJobApplication(id);
        onShowToast(isHindi ? 'आवेदन हटा दिया गया!' : 'Application deleted successfully!', 'success');
      } catch (err) {
        console.error('Failed to delete app', err);
        onShowToast(isHindi ? 'आवेदन हटाने में विफल!' : 'Failed to delete application!', 'error');
      }
    }
  };

  // Copy candidate details
  const handleCopyCandidate = (app: JobApplication) => {
    const text = `Candidate: ${app.fullName}\nRole: ${app.roleTitle || app.roleId}\nPhone: ${app.phone}\nEmail: ${app.email}\nExperience: ${app.experience}\nPortfolio: ${app.portfolioUrl || 'N/A'}\nMessage: ${app.aboutYou || 'N/A'}`;
    navigator.clipboard.writeText(text);
    setCopiedId(app.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Export to CSV
  const exportToCSV = () => {
    if (applications.length === 0) {
      onShowToast(isHindi ? 'एक्सपोर्ट हेतु कोई आवेदन उपलब्ध नहीं है' : 'No applications to export', 'error');
      return;
    }
    const headers = ['ID', 'FullName', 'Role', 'Email', 'Phone', 'Experience', 'Portfolio', 'Status', 'SubmittedAt', 'AdminNotes'];
    const rows = applications.map(a => [
      `"${a.id}"`,
      `"${a.fullName.replace(/"/g, '""')}"`,
      `"${(a.roleTitle || a.roleId).replace(/"/g, '""')}"`,
      `"${a.email}"`,
      `"${a.phone}"`,
      `"${a.experience}"`,
      `"${(a.portfolioUrl || '').replace(/"/g, '""')}"`,
      `"${a.status}"`,
      `"${a.submittedAt}"`,
      `"${(a.adminNotes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Less_Creation_Candidates_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered applications
  const filteredApps = applications.filter((app) => {
    const matchesSearch = 
      app.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.phone.includes(searchQuery) ||
      (app.roleTitle || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (app.aboutYou || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole = roleFilter === 'ALL' || app.roleId === roleFilter;
    const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Calculate stats
  const totalApps = applications.length;
  const newAppsCount = applications.filter(a => a.status === 'New').length;
  const shortlistedCount = applications.filter(a => a.status === 'Shortlisted').length;
  const contactedCount = applications.filter(a => a.status === 'Contacted').length;

  const isServerLocked = (config.hiringPortalStatus || 'maintenance') === 'maintenance';

  return (
    <div className="space-y-6 relative z-10">
      {/* SECTION 1: MASTER HIRING PORTAL SERVER CONTROLLER */}
      <div className="mod-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border ${
              isServerLocked 
                ? 'bg-[#FFFBEB] text-amber-700 border-amber-200' 
                : 'bg-[#E8F8F0] text-[#16A34A] border-[#1DB96E]/30'
            }`}>
              <Server className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#111827] border-l-[3px] border-[#1DB96E] pl-3">
                  {isHindi ? 'हायरिंग पोर्टल व सर्वर कंट्रोल सेक्शन' : 'Hiring Portal & Server Control Section'}
                </h2>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border whitespace-nowrap inline-flex items-center gap-1.5 ${
                  isServerLocked 
                    ? 'bg-[#FFFBEB] text-amber-800 border-amber-200' 
                    : 'bg-[#E8F8F0] text-[#16A34A] border-[#1DB96E]/30'
                }`}>
                  {isServerLocked ? <Lock className="w-3 h-3 shrink-0" /> : <CheckCircle2 className="w-3 h-3 shrink-0" />}
                  <span>{isServerLocked ? (isHindi ? 'सर्वर मेंटेनेंस (Locked)' : 'Under Maintenance (Locked)') : (isHindi ? 'लाइव (चालू)' : 'Online (Open)')}</span>
                </span>
              </div>
              <p className="text-xs text-[#475569] mt-1">
                {isHindi 
                  ? 'यहाँ से आप जॉब फॉर्म सबमिशन बटन को लॉक/अनलॉक कर सकते हैं और मेंटेनेंस सूचना बदल सकते हैं।'
                  : 'Control whether candidates can submit job applications or if the server stays locked under maintenance.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportToCSV}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#111827] bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#16A34A]" />
              <span>{isHindi ? 'उम्मीदवार CSV' : 'Export CSV'}</span>
            </button>
          </div>
        </div>

        {/* State Toggle Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => handleSavePortalStatus('maintenance')}
            disabled={isSavingConfig}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
              config.hiringPortalStatus === 'maintenance'
                ? 'bg-[#FFFBEB] border-amber-300 text-amber-900 shadow-xs'
                : 'bg-[#F8FAFC] border-slate-200 text-[#475569] hover:border-amber-300'
            }`}
          >
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-extrabold text-xs sm:text-sm text-[#111827]">
                <span>{isHindi ? '1. सर्वर मेंटेनेंस (Locked)' : '1. Under Maintenance (Locked)'}</span>
                {config.hiringPortalStatus === 'maintenance' && <Check className="w-3.5 h-3.5 text-amber-700" />}
              </div>
              <p className="text-[11px] text-[#64748B] mt-1 leading-relaxed">
                {isHindi ? 'फॉर्म सबमिट बटन लॉक रहेगा। कोई डेटा नहीं भेजा जाएगा।' : 'Submit button is locked. No applications will be sent.'}
              </p>
            </div>
          </button>

          <button
            onClick={() => handleSavePortalStatus('open')}
            disabled={isSavingConfig}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
              config.hiringPortalStatus === 'open'
                ? 'bg-[#E8F8F0] border-[#1DB96E]/50 text-[#111827] shadow-xs'
                : 'bg-[#F8FAFC] border-slate-200 text-[#475569] hover:border-[#1DB96E]/40'
            }`}
          >
            <div className="w-8 h-8 rounded-xl bg-[#E8F8F0] border border-[#1DB96E]/30 text-[#16A34A] flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-extrabold text-xs sm:text-sm text-[#111827]">
                <span>{isHindi ? '2. खुला / चालू (Open for Applications)' : '2. Open for Applications'}</span>
                {config.hiringPortalStatus === 'open' && <Check className="w-3.5 h-3.5 text-[#16A34A]" />}
              </div>
              <p className="text-[11px] text-[#64748B] mt-1 leading-relaxed">
                {isHindi ? 'फॉर्म सबमिट बटन अनलॉक रहेगा। उम्मीदवार डेटा सीधे यहाँ दिखेगा।' : 'Applications active. Candidates can submit & data appears here.'}
              </p>
            </div>
          </button>

          <button
            onClick={() => handleSavePortalStatus('closed')}
            disabled={isSavingConfig}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
              config.hiringPortalStatus === 'closed'
                ? 'bg-[#FEF2F2] border-red-300 text-red-900 shadow-xs'
                : 'bg-[#F8FAFC] border-slate-200 text-[#475569] hover:border-red-300'
            }`}
          >
            <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-extrabold text-xs sm:text-sm text-[#111827]">
                <span>{isHindi ? '3. पूर्णतः बंद (Closed)' : '3. Closed'}</span>
                {config.hiringPortalStatus === 'closed' && <Check className="w-3.5 h-3.5 text-red-600" />}
              </div>
              <p className="text-[11px] text-[#64748B] mt-1 leading-relaxed">
                {isHindi ? 'हायरिंग बंद घोषित की जाएगी।' : 'Hiring cycle announced closed.'}
              </p>
            </div>
          </button>
        </div>

        {/* Maintenance Message Editors */}
        <div className="pt-2 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#111827]">
                {isHindi ? 'मेंटेनेंस सूचना (हिंदी)' : 'Maintenance Banner Text (Hindi)'}
              </label>
              <textarea
                rows={2}
                value={config.hiringMaintenanceMessageHi || ''}
                onChange={(e) => setConfig({ ...config, hiringMaintenanceMessageHi: e.target.value })}
                placeholder="हायरिंग व आवेदन सर्वर वर्तमान में मेंटेनेंस पर है..."
                className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-semibold text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#1DB96E] resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#111827]">
                {isHindi ? 'मेंटेनेंस सूचना (English)' : 'Maintenance Banner Text (English)'}
              </label>
              <textarea
                rows={2}
                value={config.hiringMaintenanceMessageEn || ''}
                onChange={(e) => setConfig({ ...config, hiringMaintenanceMessageEn: e.target.value })}
                placeholder="Hiring application server is currently under maintenance..."
                className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-semibold text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#1DB96E] resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSaveMaintenanceMessage}
              disabled={isSavingConfig}
              className="px-4 py-2 rounded-xl bg-[#1DB96E] hover:bg-[#16A34A] text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-sm transition-all whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSavingConfig ? (isHindi ? 'सहेज रहे हैं...' : 'Saving...') : (isHindi ? 'सूचना संदेश सहेजें' : 'Save Notice Message')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 2: METRIC OVERVIEW CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="mod-card p-5 space-y-1">
          <div className="flex items-center justify-between text-[#2563EB]">
            <Briefcase className="w-5 h-5" />
            <span className="text-[11px] font-bold uppercase tracking-wider">{isHindi ? 'कुल आवेदन' : 'Total Applications'}</span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-[#111827]">{totalApps}</p>
        </div>

        <div className="mod-card p-5 space-y-1">
          <div className="flex items-center justify-between text-amber-600">
            <Clock className="w-5 h-5" />
            <span className="text-[11px] font-bold uppercase tracking-wider">{isHindi ? 'नए (समीक्षा बाकी)' : 'New / Unreviewed'}</span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-[#111827]">{newAppsCount}</p>
        </div>

        <div className="mod-card p-5 space-y-1">
          <div className="flex items-center justify-between text-indigo-600">
            <Sparkles className="w-5 h-5" />
            <span className="text-[11px] font-bold uppercase tracking-wider">{isHindi ? 'शॉर्टलिस्टेड' : 'Shortlisted'}</span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-[#111827]">{shortlistedCount}</p>
        </div>

        <div className="mod-card p-5 space-y-1">
          <div className="flex items-center justify-between text-[#16A34A]">
            <MessageSquare className="w-5 h-5" />
            <span className="text-[11px] font-bold uppercase tracking-wider">{isHindi ? 'संपर्क किया गया' : 'Contacted'}</span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-[#111827]">{contactedCount}</p>
        </div>
      </div>

      {/* SECTION 3: SEARCH & FILTERS TOOLBAR */}
      <div className="mod-card flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isHindi ? 'नाम, ईमेल, फोन नंबर या कौशल से खोजें...' : 'Search by name, email, phone or skills...'}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-[#111827] placeholder-[#64748B] focus:outline-none focus:border-[#1DB96E]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-[#64748B]" />
            <span className="font-bold text-[#475569]">{isHindi ? 'भूमिका:' : 'Role:'}</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-bold text-[#111827] focus:outline-none focus:border-[#1DB96E] cursor-pointer"
            >
              <option value="ALL">{isHindi ? 'सभी रोल्स' : 'All Roles'}</option>
              <option value="android-dev">Android Developer</option>
              <option value="react-frontend">React / Frontend Engineer</option>
              <option value="ui-ux-designer">UI/UX Designer</option>
              <option value="legal-researcher">Legal Researcher</option>
              <option value="growth-support">Growth & Support</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-bold text-[#475569]">{isHindi ? 'स्थिति:' : 'Status:'}</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-bold text-[#111827] focus:outline-none focus:border-[#1DB96E] cursor-pointer"
            >
              <option value="ALL">{isHindi ? 'सभी स्थितियां' : 'All Statuses'}</option>
              <option value="New">New (नया)</option>
              <option value="Reviewed">Reviewed (समीक्षित)</option>
              <option value="Shortlisted">Shortlisted (चयनित)</option>
              <option value="Contacted">Contacted (संपर्क किया)</option>
              <option value="Rejected">Rejected (अस्वीकृत)</option>
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 4: CANDIDATE APPLICATION CARDS */}
      <div className="space-y-4">
        {filteredApps.length === 0 ? (
          <div className="mod-card p-12 text-center space-y-3">
            <Briefcase className="w-10 h-10 text-[#64748B] mx-auto" />
            <h3 className="text-base font-bold text-[#111827]">
              {isHindi ? 'वर्तमान में कोई उम्मीदवार आवेदन नहीं है' : 'No Candidate Applications Found'}
            </h3>
            <p className="text-xs text-[#64748B] max-w-md mx-auto leading-relaxed">
              {isServerLocked 
                ? (isHindi ? 'सर्वर वर्तमान में मेंटेनेंस मोड पर है (Locked), इसलिए नए आवेदन रोके गए हैं। जब आप ऊपर से सर्वर को "ओपन" करेंगे, तो उम्मीदवार द्वारा फॉर्म भरते ही यहाँ तुरंत लाइव दिखेगा।' : 'Hiring portal is currently under maintenance (Locked). When you toggle status to "Open", candidate submissions will appear here automatically in real time.')
                : (isHindi ? 'जैसे ही उम्मीदवार वेबसाइट पर फॉर्म सबमिट करेंगे, उनका डेटा यहाँ रियल-टाइम में स्वतः दिखेगा।' : 'Applications submitted by candidates will appear here automatically in real time.')}
            </p>
          </div>
        ) : (
          filteredApps.map((app) => (
            <div
              key={app.id}
              className="mod-card p-5 sm:p-6 space-y-4"
            >
              {/* Header row */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#E8F8F0] text-[#16A34A] border border-[#1DB96E]/30 flex items-center justify-center font-black text-sm">
                    {app.fullName.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm sm:text-base font-black text-[#111827]">
                        {app.fullName}
                      </h4>
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F8FAFC] border border-slate-200 text-[#64748B]">
                        {app.id}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#64748B]">
                      {new Date(app.submittedAt).toLocaleString(isHindi ? 'hi-IN' : 'en-US')}
                    </span>
                  </div>
                </div>

                {/* Status Switcher */}
                <div className="flex items-center gap-2">
                  <select
                    value={app.status}
                    onChange={(e) => handleUpdateAppStatus(app.id, e.target.value as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                      app.status === 'New' 
                        ? 'bg-[#FFFBEB] text-amber-800 border-amber-200' 
                        : app.status === 'Shortlisted'
                        ? 'bg-[#E0F2FE] text-[#2563EB] border-blue-200'
                        : app.status === 'Contacted'
                        ? 'bg-[#E8F8F0] text-[#16A34A] border-[#1DB96E]/30'
                        : app.status === 'Rejected'
                        ? 'bg-[#FEF2F2] text-red-700 border-red-200'
                        : 'bg-[#F8FAFC] text-[#475569] border-slate-200'
                    }`}
                  >
                    <option value="New">New (नया)</option>
                    <option value="Reviewed">Reviewed (समीक्षित)</option>
                    <option value="Shortlisted">Shortlisted (चयनित)</option>
                    <option value="Contacted">Contacted (संपर्क किया)</option>
                    <option value="Rejected">Rejected (अस्वीकृत)</option>
                    <option value="Archived">Archived (संग्रहित)</option>
                  </select>

                  <button
                    onClick={() => handleDeleteApp(app.id)}
                    title={isHindi ? 'आवेदन हटाएं' : 'Delete Application'}
                    className="p-1.5 rounded-xl text-[#64748B] hover:text-red-600 hover:bg-[#FEF2F2] cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Meta information tags */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#E0F2FE] text-[#2563EB]">
                  {app.roleTitle || app.roleId}
                </span>

                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#F8FAFC] text-[#475569] border border-slate-200">
                  {isHindi ? 'अनुभव:' : 'Exp:'} {app.experience}
                </span>

                {app.portfolioUrl && (
                  <a
                    href={app.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold text-[#16A34A] bg-[#E8F8F0] border border-[#1DB96E]/30 hover:bg-emerald-100 transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{isHindi ? 'पोर्टफोलियो / गिटहब' : 'Portfolio / GitHub'}</span>
                  </a>
                )}
              </div>

              {/* Pitch / Message */}
              {app.aboutYou && (
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-[#475569] leading-relaxed">
                  <strong className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1">
                    {isHindi ? 'उम्मीदवार का संदेश / प्रोजेक्ट्स:' : 'Candidate Summary / Projects:'}
                  </strong>
                  {app.aboutYou}
                </div>
              )}

              {/* Contact Actions Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <a
                    href={`https://wa.me/${app.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                      `Hello ${app.fullName}, this is Anurag Gurauli from Less Creation regarding your application for ${app.roleTitle || 'the role'}.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold text-[#16A34A] bg-[#E8F8F0] hover:bg-emerald-100 border border-[#1DB96E]/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp ({app.phone})</span>
                  </a>

                  <a
                    href={`mailto:${app.email}?subject=${encodeURIComponent(
                      `Less Creation Job Application - ${app.roleTitle || 'Candidate Profile'}`
                    )}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#2563EB] bg-[#E0F2FE] hover:bg-sky-100 border border-blue-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email ({app.email})</span>
                  </a>

                  <button
                    onClick={() => handleCopyCandidate(app)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-[#475569] bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedId === app.id ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === app.id ? (isHindi ? 'कॉपी हो गया' : 'Copied') : (isHindi ? 'डेटा कॉपी करें' : 'Copy')}</span>
                  </button>
                </div>

                {/* Internal Admin Notes Toggle */}
                <div>
                  {editingNoteId === app.id ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <input
                        type="text"
                        value={noteInput}
                        onChange={(e) => setNoteInput(e.target.value)}
                        placeholder={isHindi ? 'एडमिन नोट दर्ज करें...' : 'Enter internal admin note...'}
                        className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs font-semibold text-[#111827] focus:outline-none focus:border-[#1DB96E]"
                      />
                      <button
                        onClick={() => handleSaveAdminNote(app.id)}
                        className="px-2.5 py-1.5 rounded-xl bg-[#1DB96E] text-white font-bold text-xs cursor-pointer hover:bg-[#16A34A]"
                      >
                        {isHindi ? 'सहेजें' : 'Save'}
                      </button>
                      <button
                        onClick={() => setEditingNoteId(null)}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-[#475569] border border-slate-200 text-xs cursor-pointer"
                      >
                        {isHindi ? 'रद्द' : 'Cancel'}
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingNoteId(app.id);
                        setNoteInput(app.adminNotes || '');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#64748B] hover:text-[#16A34A] cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>{app.adminNotes ? `${isHindi ? 'नोट:' : 'Note:'} ${app.adminNotes}` : (isHindi ? '+ एडमिन नोट जोड़ें' : '+ Add Note')}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
