// ============================================================
// ADMIN CONTROL CENTER — BUSINESS OPERATIONS DASHBOARD
// Displays verified revenue, customers, orders, consultations, leads,
// editorial blogs, and actionable alerts sourced directly from live APIs.
// ============================================================

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Coins,
  Compass,
  CreditCard,
  FileText,
  Play,
  RefreshCw,
  Tag,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAdminStore, AdminTab } from '../../../store/useAdminStore';
import { getApiUrl } from '../../../config/api';
import { BlogAdminStats, BlogPost, fetchAdminBlogs } from '../../../api/blogApi';
import { formatBlogDate } from '../../blog/blogSanitizer';
import { PricingMetrics, PricingPurchase } from '../../../types/pricing';

interface AdminOverviewSectionProps {
  onNavigate: (tab: AdminTab) => void;
}

interface DashboardState {
  pricingMetrics: PricingMetrics;
  recentPurchases: PricingPurchase[];
  userSummary: { totalUsers: number; activeUsers: number; disabledUsers: number };
  consultationStats: {
    total: number;
    paid: number;
    awaitingReview: number;
    scheduled: number;
    completed: number;
  };
  recentConsultations: Array<{
    id: string;
    publicReference?: string;
    homeownerName?: string;
    topic?: string;
    status: string;
    amountINR?: number;
    createdAt: string;
  }>;
  pendingApplicationsCount: number;
  leadSummary: {
    totalLeads: number;
    phoneVerified: number;
    newEnquiries: number;
  };
  recentLeads: Array<{
    id: string;
    name: string;
    sourceLabel: string;
    status: string;
    phoneVerified: boolean;
    createdAt: string;
  }>;
  blogStats: BlogAdminStats;
  recentBlogs: BlogPost[];
}

const INITIAL_DASHBOARD: DashboardState = {
  pricingMetrics: {
    totalPurchases: 0,
    paidPurchases: 0,
    pendingPurchases: 0,
    totalRevenuePaise: 0,
    totalRevenueINR: 0,
    tierCounts: {},
  },
  recentPurchases: [],
  userSummary: { totalUsers: 0, activeUsers: 0, disabledUsers: 0 },
  consultationStats: {
    total: 0,
    paid: 0,
    awaitingReview: 0,
    scheduled: 0,
    completed: 0,
  },
  recentConsultations: [],
  pendingApplicationsCount: 0,
  leadSummary: { totalLeads: 0, phoneVerified: 0, newEnquiries: 0 },
  recentLeads: [],
  blogStats: { total: 0, published: 0, drafts: 0, recentlyUpdated: 0 },
  recentBlogs: [],
};

export const AdminOverviewSection: React.FC<AdminOverviewSectionProps> = ({ onNavigate }) => {
  const { token, draftParameters, overrides, rates, proposals, activeConfigVersion } = useAdminStore();
  const [data, setData] = useState<DashboardState>(INITIAL_DASHBOARD);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    const safeJson = async (url: string) => {
      const res = await fetch(getApiUrl(url), { headers });
      if (!res.ok) return null;
      return res.json();
    };

    const [
      metricsRes,
      purchasesRes,
      usersRes,
      consultationsRes,
      appsRes,
      leadsRes,
      blogsRes,
    ] = await Promise.allSettled([
      safeJson('/api/v1/admin/pricing/metrics'),
      safeJson('/api/v1/admin/pricing/purchases'),
      safeJson('/api/v1/admin/users?limit=5&page=1'),
      safeJson('/api/v1/admin/consultations?limit=5'),
      safeJson('/api/v1/admin/professionals/applications'),
      safeJson('/api/v1/admin/leads?dateFilter=30d&limit=5&page=1'),
      fetchAdminBlogs(token),
    ]);

    const next: DashboardState = { ...INITIAL_DASHBOARD };

    if (metricsRes.status === 'fulfilled' && metricsRes.value?.success && metricsRes.value.data) {
      next.pricingMetrics = metricsRes.value.data;
    }

    if (purchasesRes.status === 'fulfilled' && purchasesRes.value?.success && Array.isArray(purchasesRes.value.data)) {
      next.recentPurchases = purchasesRes.value.data.slice(0, 5);
    }

    if (usersRes.status === 'fulfilled' && usersRes.value?.summary) {
      next.userSummary = usersRes.value.summary;
    }

    if (consultationsRes.status === 'fulfilled' && consultationsRes.value?.success) {
      if (consultationsRes.value.stats) {
        next.consultationStats = {
          total: consultationsRes.value.stats.total || 0,
          paid: consultationsRes.value.stats.paid || 0,
          awaitingReview: consultationsRes.value.stats.awaitingReview || 0,
          scheduled: consultationsRes.value.stats.scheduled || 0,
          completed: consultationsRes.value.stats.completed || 0,
        };
      }
      if (Array.isArray(consultationsRes.value.data)) {
        next.recentConsultations = consultationsRes.value.data.slice(0, 5);
      }
    }

    if (appsRes.status === 'fulfilled' && appsRes.value?.success && Array.isArray(appsRes.value.data)) {
      next.pendingApplicationsCount = appsRes.value.data.filter(
        (a: any) => a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW'
      ).length;
    }

    if (leadsRes.status === 'fulfilled' && leadsRes.value?.success) {
      if (leadsRes.value.summary) {
        next.leadSummary = {
          totalLeads: leadsRes.value.summary.totalLeads || 0,
          phoneVerified: leadsRes.value.summary.phoneVerified || 0,
          newEnquiries: leadsRes.value.summary.newEnquiries || 0,
        };
      }
      if (Array.isArray(leadsRes.value.leads)) {
        next.recentLeads = leadsRes.value.leads.slice(0, 5);
      }
    }

    if (blogsRes.status === 'fulfilled' && blogsRes.value) {
      next.blogStats = blogsRes.value.stats;
      next.recentBlogs = blogsRes.value.posts.slice(0, 5);
    }

    setData(next);
    setLastSyncedAt(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    setIsLoading(false);
  }, [token]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const pendingProposalsCount = proposals.filter((p) => p.status === 'PENDING').length;
  const draftParamsCount = Object.keys(draftParameters).length;

  const operationalAlerts: Array<{
    id: string;
    label: string;
    count: number;
    tone: 'amber' | 'emerald';
    actionLabel: string;
    targetTab: AdminTab;
  }> = [];

  if (data.consultationStats.awaitingReview > 0) {
    operationalAlerts.push({
      id: 'consult-review',
      label: 'Paid consultations awaiting expert assignment',
      count: data.consultationStats.awaitingReview,
      tone: 'amber',
      actionLabel: 'Assign Expert',
      targetTab: 'admin-consultation-requests',
    });
  }
  if (data.pendingApplicationsCount > 0) {
    operationalAlerts.push({
      id: 'pro-apps',
      label: 'Professional applications pending verification',
      count: data.pendingApplicationsCount,
      tone: 'amber',
      actionLabel: 'Review Queue',
      targetTab: 'admin-professional-applications',
    });
  }
  if (pendingProposalsCount > 0) {
    operationalAlerts.push({
      id: 'price-props',
      label: 'Material market price proposals awaiting approval',
      count: pendingProposalsCount,
      tone: 'amber',
      actionLabel: 'Review Rates',
      targetTab: 'price-update',
    });
  }
  if (data.blogStats.drafts > 0) {
    operationalAlerts.push({
      id: 'blog-drafts',
      label: 'Unpublished blog article drafts',
      count: data.blogStats.drafts,
      tone: 'emerald',
      actionLabel: 'Open Blogs',
      targetTab: 'blogs',
    });
  }
  if (draftParamsCount > 0) {
    operationalAlerts.push({
      id: 'config-drafts',
      label: 'Staged calculator parameters not yet published',
      count: draftParamsCount,
      tone: 'amber',
      actionLabel: 'Review & Publish',
      targetTab: 'simulation',
    });
  }

  return (
    <div className="space-y-5">
      {/* ── EXECUTIVE HEADER STRIP ── */}
      <div className="bg-[#1B3D34] text-white rounded-2xl p-5 sm:p-6 border border-[#245747] shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#F28C28]">
              Hutty Business Overview
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-mono text-[#D4E2D8]">
              {activeConfigVersion?.versionNumber || 'Baseline v1.0'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-heading tracking-tight">
            Daily Operations &amp; Platform Health
          </h2>
          <p className="text-xs text-[#D4E2D8]">
            Live revenue, customer orders, consultations, leads, and published content from backend records
            {lastSyncedAt ? ` · Synced ${lastSyncedAt}` : ''}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadDashboardData}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('blogs')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#F28C28]" />
            <span>Manage Blogs</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('test-calculator')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F28C28] hover:bg-[#DC7A19] text-white text-xs font-bold cursor-pointer shadow-xs"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Test Calculator</span>
          </button>
        </div>
      </div>

      {/* ── CORE BUSINESS KPI ROW (4 REAL METRICS) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('pricing-purchases')}
          className="text-left bg-white p-4 rounded-2xl border border-[#E5E7EB] hover:border-[#1B3D34]/40 transition-all shadow-2xs cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-[#66716B]">
            <span className="font-semibold">Verified Revenue</span>
            <CreditCard className="w-4 h-4 text-[#1B3D34]" />
          </div>
          <div className="text-2xl font-bold font-heading text-[#18211E] mt-1 tabular-nums">
            ₹{Math.round(data.pricingMetrics.totalRevenueINR || 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[#66716B] mt-1 flex items-center justify-between">
            <span>
              {data.pricingMetrics.paidPurchases} paid · {data.pricingMetrics.pendingPurchases} pending orders
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F28C28] opacity-70 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('users')}
          className="text-left bg-white p-4 rounded-2xl border border-[#E5E7EB] hover:border-[#1B3D34]/40 transition-all shadow-2xs cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-[#66716B]">
            <span className="font-semibold">Customer Accounts</span>
            <Users className="w-4 h-4 text-[#1B3D34]" />
          </div>
          <div className="text-2xl font-bold font-heading text-[#18211E] mt-1 tabular-nums">
            {data.userSummary.totalUsers}
          </div>
          <div className="text-[11px] text-[#66716B] mt-1 flex items-center justify-between">
            <span>
              {data.userSummary.activeUsers} active · {data.userSummary.disabledUsers} disabled
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F28C28] opacity-70 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('leads')}
          className="text-left bg-white p-4 rounded-2xl border border-[#E5E7EB] hover:border-[#1B3D34]/40 transition-all shadow-2xs cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-[#66716B]">
            <span className="font-semibold">Leads &amp; Consultations</span>
            <UserCheck className="w-4 h-4 text-[#1B3D34]" />
          </div>
          <div className="text-2xl font-bold font-heading text-[#18211E] mt-1 tabular-nums">
            {data.leadSummary.totalLeads} leads
          </div>
          <div className="text-[11px] text-[#66716B] mt-1 flex items-center justify-between">
            <span>
              {data.leadSummary.newEnquiries} new · {data.consultationStats.total} bookings
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F28C28] opacity-70 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('blogs')}
          className="text-left bg-white p-4 rounded-2xl border border-[#E5E7EB] hover:border-[#1B3D34]/40 transition-all shadow-2xs cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-[#66716B]">
            <span className="font-semibold">Journal Articles</span>
            <BookOpen className="w-4 h-4 text-[#1B3D34]" />
          </div>
          <div className="text-2xl font-bold font-heading text-[#18211E] mt-1 tabular-nums">
            {data.blogStats.published} live
          </div>
          <div className="text-[11px] text-[#66716B] mt-1 flex items-center justify-between">
            <span>
              {data.blogStats.drafts} drafts · {data.blogStats.total} total articles
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F28C28] opacity-70 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </button>
      </div>

      {/* ── OPERATIONAL ALERTS STRIP ── */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#18211E]">
            Operational Alerts &amp; Pending Actions
          </h3>
          <span className="text-[11px] font-mono text-[#66716B]">
            {overrides.length} active rate overrides / {rates.length} catalog items
          </span>
        </div>

        {operationalAlerts.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50/70 border border-emerald-200 rounded-xl px-3.5 py-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>No urgent queues pending. Consultations, applications, and rate overrides are up to date.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {operationalAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-xs ${
                  alert.tone === 'amber'
                    ? 'bg-amber-50/80 border-amber-200 text-amber-900'
                    : 'bg-[#F8F8F6] border-[#E5E7EB] text-[#18211E]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <AlertTriangle
                    className={`w-4 h-4 shrink-0 ${
                      alert.tone === 'amber' ? 'text-amber-600' : 'text-[#1B3D34]'
                    }`}
                  />
                  <span className="font-medium truncate">{alert.label}</span>
                  <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-bold bg-white border border-current/20 shrink-0">
                    {alert.count}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(alert.targetTab)}
                  className="text-[11px] font-bold text-[#1B3D34] hover:text-[#F28C28] shrink-0 cursor-pointer"
                >
                  {alert.actionLabel} →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── RECENT ACTIVITY (2x2 LIVE BUSINESS TABLES) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Orders & Report Purchases */}
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold font-heading text-[#18211E]">
              Recent Orders &amp; Report Purchases
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('pricing-purchases')}
              className="text-xs font-semibold text-[#1B3D34] hover:text-[#F28C28] cursor-pointer"
            >
              View all →
            </button>
          </div>
          {data.recentPurchases.length === 0 ? (
            <p className="text-xs text-[#66716B] py-6 text-center bg-[#F8F8F6] rounded-xl border border-dashed border-[#E5E7EB]">
              No report purchases recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[#F0F1EE] text-xs">
              {data.recentPurchases.map((p) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#18211E] truncate">
                      {p.leadName || p.leadEmail || p.publicReference}
                    </div>
                    <div className="text-[11px] font-mono text-[#66716B] truncate">
                      {p.publicReference} · {p.tierCodeSnapshot}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono font-bold text-[#18211E]">
                      ₹{Math.round((p.amountMinorUnits || 0) / 100).toLocaleString('en-IN')}
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase ${
                        p.status === 'PAID' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Consultation Requests */}
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold font-heading text-[#18211E]">
              Recent Consultation Bookings
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('admin-consultation-requests')}
              className="text-xs font-semibold text-[#1B3D34] hover:text-[#F28C28] cursor-pointer"
            >
              Manage queue →
            </button>
          </div>
          {data.recentConsultations.length === 0 ? (
            <p className="text-xs text-[#66716B] py-6 text-center bg-[#F8F8F6] rounded-xl border border-dashed border-[#E5E7EB]">
              No consultation bookings recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[#F0F1EE] text-xs">
              {data.recentConsultations.map((c) => (
                <div key={c.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#18211E] truncate">
                      {c.homeownerName || c.publicReference || 'Consultation Request'}
                    </div>
                    <div className="text-[11px] text-[#66716B] truncate">
                      {c.topic || 'Expert review'} · {c.publicReference || c.id.slice(0, 8)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-[#F8F8F6] border border-[#E5E7EB] text-[10px] font-bold text-[#18211E]">
                      {c.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Customer Leads */}
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold font-heading text-[#18211E]">
              Recent Leads (Last 30 Days)
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('leads')}
              className="text-xs font-semibold text-[#1B3D34] hover:text-[#F28C28] cursor-pointer"
            >
              Open CRM →
            </button>
          </div>
          {data.recentLeads.length === 0 ? (
            <p className="text-xs text-[#66716B] py-6 text-center bg-[#F8F8F6] rounded-xl border border-dashed border-[#E5E7EB]">
              No customer leads captured in this window.
            </p>
          ) : (
            <div className="divide-y divide-[#F0F1EE] text-xs">
              {data.recentLeads.map((l) => (
                <div key={l.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#18211E] truncate">{l.name}</div>
                    <div className="text-[11px] text-[#66716B] truncate">
                      {l.sourceLabel} {l.phoneVerified ? '· Phone Verified' : ''}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#E8EFE9] text-[#183B32] text-[10px] font-bold shrink-0">
                    {l.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Blog Articles */}
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold font-heading text-[#18211E]">
              Blog &amp; Editorial Activity
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('blogs')}
              className="text-xs font-semibold text-[#1B3D34] hover:text-[#F28C28] cursor-pointer"
            >
              Edit articles →
            </button>
          </div>
          {data.recentBlogs.length === 0 ? (
            <p className="text-xs text-[#66716B] py-6 text-center bg-[#F8F8F6] rounded-xl border border-dashed border-[#E5E7EB]">
              No blog articles created yet.
            </p>
          ) : (
            <div className="divide-y divide-[#F0F1EE] text-xs">
              {data.recentBlogs.map((b) => (
                <div key={b.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#18211E] truncate">{b.title}</div>
                    <div className="text-[11px] text-[#66716B] truncate">
                      {b.category} · {formatBlogDate(b.updatedAt)}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      b.status === 'PUBLISHED'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {b.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── QUICK WORKSPACE SHORTCUTS ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Report Tiers', icon: Tag, tab: 'pricing-tiers' as AdminTab },
          { label: 'Material Rates', icon: Coins, tab: 'material-prices' as AdminTab },
          { label: 'Setback Rules', icon: Compass, tab: 'plot-setbacks' as AdminTab },
          { label: '5-Step Analytics', icon: TrendingUp, tab: 'analytics' as AdminTab },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.tab}
              type="button"
              onClick={() => onNavigate(item.tab)}
              className="p-3.5 bg-white rounded-2xl border border-[#E5E7EB] hover:border-[#1B3D34] flex items-center justify-between text-xs font-bold text-[#18211E] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Icon className="w-4 h-4 text-[#F28C28]" />
                {item.label}
              </span>
              <FileText className="w-3.5 h-3.5 text-[#66716B] hidden sm:block" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
