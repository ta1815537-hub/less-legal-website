import React, { useState, useEffect, useMemo } from 'react';
import { VolunteerApplication } from '../types';
import { adminStorage } from '../utils/adminStorage';
import {
  UserPlus, Search, Phone, Mail, MessageSquare,
  CheckCircle2, Clock, Trash2, Filter, AlertCircle, RefreshCw
} from './icons/XmlIcons';

interface AdminVolunteersControlPanelProps {
  onShowToast: (message: string, type: 'success' | 'error') => void;
}

export const AdminVolunteersControlPanel: React.FC<AdminVolunteersControlPanelProps> = ({ onShowToast }) => {
  const [applications, setApplications] = useState<VolunteerApplication[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | VolunteerApplication['status']>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const unsub = adminStorage.listenVolunteerApplications((list) => {
      setApplications(list);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const stats = useMemo(() => {
    const total = applications.length;
    const pending = applications.filter((a) => a.status === 'pending').length;
    const reviewed = applications.filter((a) => a.status === 'reviewed').length;
    const contacted = applications.filter((a) => a.status === 'contacted').length;
    const approved = applications.filter((a) => a.status === 'approved').length;
    return { total, pending, reviewed, contacted, approved };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      if (statusFilter !== 'all' && app.status !== statusFilter) return false;
      if (roleFilter !== 'all' && app.roleCategory !== roleFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        app.fullName.toLowerCase().includes(q) ||
        app.mobile.includes(q) ||
        app.email.toLowerCase().includes(q) ||
        app.ticketId.toLowerCase().includes(q) ||
        app.city.toLowerCase().includes(q) ||
        app.state.toLowerCase().includes(q)
      );
    });
  }, [applications, statusFilter, roleFilter, searchQuery]);

  const handleStatusChange = async (app: VolunteerApplication, newStatus: VolunteerApplication['status']) => {
    setUpdatingId(app.id);
    try {
      await adminStorage.updateVolunteerStatus(app.id, newStatus);
      onShowToast(`Status updated to "${newStatus}" for ${app.fullName}`, 'success');
    } catch {
      onShowToast('Could not update status in cloud', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (app: VolunteerApplication) => {
    if (!window.confirm(`Are you sure you want to remove application ${app.ticketId} (${app.fullName})?`)) {
      return;
    }
    try {
      await adminStorage.deleteVolunteerApplication(app.id);
      onShowToast(`Application ${app.ticketId} removed`, 'success');
    } catch {
      onShowToast('Failed to delete application', 'error');
    }
  };

  const getCleanPhone = (phone: string) => phone.replace(/[^0-9]/g, '');

  const formatRoleName = (cat: string) => {
    switch (cat) {
      case 'law_student':
        return 'Law Student';
      case 'advocate':
        return 'Advocate / Legal Counsel';
      case 'social_worker':
        return 'Social Worker / NGO';
      case 'para_legal':
        return 'Para-Legal Volunteer';
      default:
        return 'Citizen';
    }
  };

  const getStatusBadge = (status: VolunteerApplication['status']) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#15803D] text-[11px] font-bold border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-[#1DB96E]" />
            Approved
          </span>
        );
      case 'contacted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-[11px] font-bold border border-blue-200">
            <MessageSquare className="w-3 h-3 text-blue-500" />
            Contacted
          </span>
        );
      case 'reviewed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5F3FF] text-[#6D28D9] text-[11px] font-bold border border-purple-200">
            <Clock className="w-3 h-3 text-purple-500" />
            Reviewed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-bold border border-amber-200">
            <Clock className="w-3 h-3 text-amber-500" />
            Pending Review
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Applications</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#111827]">{stats.total}</div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFBEB] border border-amber-200 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Pending Review</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-800">{stats.pending}</div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#EFF6FF] border border-blue-200 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Contacted / Progress</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-800">{stats.contacted + stats.reviewed}</div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#ECFDF5] border border-emerald-200 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Approved Volunteers</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-800">{stats.approved}</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, phone, ticket, city..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-[#1DB96E] transition-colors"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto no-scrollbar pb-1 md:pb-0">
          <div className="flex items-center gap-1.5 shrink-0 text-xs font-bold text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            <span>Status:</span>
          </div>
          {(['all', 'pending', 'reviewed', 'contacted', 'approved'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                statusFilter === st
                  ? 'bg-[#1DB96E] text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 rounded-2xl bg-white border border-slate-200">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#1DB96E] mb-2" />
          <p className="text-xs font-medium">Syncing Volunteer Applications...</p>
        </div>
      ) : filteredApplications.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-slate-200 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#1DB96E] mx-auto flex items-center justify-center">
            <UserPlus className="w-6 h-6" />
          </div>
          <div className="text-sm font-bold text-slate-800">No Volunteer Applications Found</div>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {applications.length === 0
              ? 'New applications submitted through /join will automatically appear here in real time.'
              : 'Try clearing your search query or changing filter settings.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredApplications.map((app) => {
            const rawPhone = getCleanPhone(app.mobile);
            const phone10 = rawPhone.length > 10 ? rawPhone.slice(-10) : rawPhone;
            const waUrl = `https://wa.me/91${phone10}?text=${encodeURIComponent(
              `Namaste ${app.fullName},\nLess Creation / Less Legal team se sampark kar rahe hain regarding your Para-Legal Volunteer Application (Ticket ID: ${app.ticketId}).`
            )}`;

            return (
              <div
                key={app.id}
                className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all space-y-4"
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-[#16A34A] text-sm font-extrabold flex items-center justify-center shrink-0">
                      {app.fullName.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-sm sm:text-base text-[#111827]">
                          {app.fullName}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono text-[11px] font-bold">
                          {app.ticketId}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                        <span className="font-semibold text-slate-700">{formatRoleName(app.roleCategory)}</span>
                        <span>•</span>
                        <span>{app.city}, {app.state}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {getStatusBadge(app.status)}
                    <span className="text-[11px] text-slate-400 font-mono">
                      {new Date(app.submittedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Motivation / Experience block */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-[#334155] leading-relaxed space-y-1.5">
                  <div>
                    <strong className="text-slate-700">Motivation & Community Intent:</strong> “{app.motivation}”
                  </div>
                  {app.experience && (
                    <div className="text-slate-600">
                      <strong className="text-slate-700">Experience / Background:</strong> {app.experience}
                    </div>
                  )}
                  {app.availability && (
                    <div className="text-slate-500 text-[11px]">
                      <strong>Availability:</strong> {app.availability}
                    </div>
                  )}
                </div>

                {/* Actions & Contact Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  {/* Direct Contact links */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/30 text-[#0F8A43] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp Candidate</span>
                    </a>

                    <a
                      href={`tel:${phone10}`}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Phone className="w-3.5 h-3.5 text-slate-500" />
                      <span>+91 {phone10}</span>
                    </a>

                    <a
                      href={`mailto:${app.email}?subject=${encodeURIComponent(
                        `Less Creation Para-Legal Volunteer Application (${app.ticketId})`
                      )}`}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Mail className="w-3.5 h-3.5 text-slate-500" />
                      <span>Email</span>
                    </a>
                  </div>

                  {/* Status update controls & Delete */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold text-slate-500">Change Status:</span>
                    <select
                      value={app.status}
                      disabled={updatingId === app.id}
                      onChange={(e) => handleStatusChange(app, e.target.value as VolunteerApplication['status'])}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 outline-none focus:border-[#1DB96E] cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="contacted">Contacted</option>
                      <option value="approved">Approved</option>
                    </select>

                    <button
                      onClick={() => handleDelete(app)}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Delete Application"
                      aria-label="Delete Application"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
