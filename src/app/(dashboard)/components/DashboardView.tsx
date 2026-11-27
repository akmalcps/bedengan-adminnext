'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import {
  UtensilsCrossed,
  Tent,
  Camera,
  ClipboardList,
  Trees,
  Plus,
  ChevronRight,
  Loader2,
  AlertCircle,
  Bot,
  Star,
  ShieldAlert,
  Clock,
  Activity,
} from 'lucide-react';
import {
  dashboardService,
  DashboardStats,
  ActivityItem,
  DashboardAnalytics,
} from '@/src/services/dashboardService';
import { Application } from '@/src/types/application';

interface DashboardCombinedData {
  stats: DashboardStats;
  pendingApps: Application[];
  activities: ActivityItem[];
  analytics: DashboardAnalytics;
}

const fetchDashboardCombined = async (): Promise<DashboardCombinedData> => {
  const [stats, pendingApps, activities, analytics] = await Promise.all([
    dashboardService.getStats(),
    dashboardService.getPendingApplications(),
    dashboardService.getRecentActivities(),
    dashboardService.getAnalytics(),
  ]);
  return { stats, pendingApps, activities, analytics };
};

export default function DashboardView() {
  const router = useRouter();

  const { data, error, isLoading, mutate } = useSWR<DashboardCombinedData>(
    '/home/dashboard',
    fetchDashboardCombined,
    {
      revalidateOnFocus: true,
      dedupingInterval: 5000,
    }
  );

  if (isLoading) {
    return (
      <div className="p-12 flex flex-col items-center justify-center gap-3 text-[#4a5c50]">
        <Loader2 className="animate-spin text-[#85BB45]" size={32} />
        <p className="text-sm font-medium">Memuat data Dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-12 flex flex-col items-center justify-center gap-3 text-red-600">
        <AlertCircle size={32} />
        <p className="text-sm font-medium">Gagal memuat data dashboard: {error.message || 'Terjadi kesalahan'}</p>
        <button
          onClick={() => mutate()}
          className="mt-2 px-4 py-2 bg-[#85BB45] text-white rounded-lg text-xs font-semibold"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  const stats = data?.stats || {
    totalKawasan: 0,
    totalWarung: 0,
    totalRental: 0,
    totalFotografer: 0,
    pendingPendaftaran: 0,
  };
  const pendingApps = data?.pendingApps || [];
  const activities = data?.activities || [];
  const analytics = data?.analytics;
  const aiAnalytics = analytics?.ai_analytics || {
    total_chats: 0,
    avg_response_time_ms: 0,
    total_flagged_injection: 0,
    topic_distribution: {},
  };
  const reviewDist = analytics?.review_distribution || {
    average_rating: 0,
    total_reviews: 0,
    ratings: { '5': 0, '4': 0, '3': 0, '2': 0, '1': 0 },
  };
  const auditLogs = analytics?.recent_audit_logs || [];

  const statCards = [
    {
      title: 'Total Kawasan Camping',
      count: stats.totalKawasan,
      icon: Trees,
      bgColor: 'bg-[#85BB45]/15',
      iconColor: 'text-[#3F6900]',
    },
    {
      title: 'Total Warung & Kuliner',
      count: stats.totalWarung,
      icon: UtensilsCrossed,
      bgColor: 'bg-emerald-500/10',
      iconColor: 'text-emerald-700',
    },
    {
      title: 'Total Rental Camping',
      count: stats.totalRental,
      icon: Tent,
      bgColor: 'bg-[#1C2B20]/10',
      iconColor: 'text-[#1C2B20]',
    },
    {
      title: 'Total Fotografer',
      count: stats.totalFotografer,
      icon: Camera,
      bgColor: 'bg-[#4a5c50]/10',
      iconColor: 'text-[#4a5c50]',
    },
    {
      title: 'Pendaftaran Menunggu',
      count: stats.pendingPendaftaran,
      icon: ClipboardList,
      bgColor: 'bg-amber-500/15',
      iconColor: 'text-amber-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#1C2B20]">Dashboard Admin</h2>
        <p className="text-sm text-[#4a5c50] mt-0.5">
          Pantau ringkasan statistik dan aktivitas ekosistem Bedengan Xplore.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-5">
        {statCards.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-2xl p-5 border border-[#d4e0d7] shadow-xs hover:shadow-md transition flex items-center gap-4"
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${item.bgColor} ${item.iconColor}`}
              >
                <Icon size={26} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#8b9d91] truncate">{item.title}</p>
                <p className="text-2xl font-extrabold text-[#1C2B20] mt-0.5">{item.count}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-[#1C2B20]">Aksi Cepat</h3>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => router.push('/admin/kawasan/create')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#85BB45] hover:bg-[#74A934] text-white text-xs font-semibold shadow-xs transition"
          >
            <Plus size={16} /> Tambah Kawasan
          </button>
          <button
            onClick={() => router.push('/admin/warung/create')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#85BB45] hover:bg-[#74A934] text-white text-xs font-semibold shadow-xs transition"
          >
            <Plus size={16} /> Tambah Warung
          </button>
          <button
            onClick={() => router.push('/admin/rental/create')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#85BB45] hover:bg-[#74A934] text-white text-xs font-semibold shadow-xs transition"
          >
            <Plus size={16} /> Tambah Rental
          </button>
          <button
            onClick={() => router.push('/admin/fotografer/create')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#85BB45] hover:bg-[#74A934] text-white text-xs font-semibold shadow-xs transition"
          >
            <Plus size={16} /> Tambah Fotografer
          </button>
          <button
            onClick={() => router.push('/admin/pendaftaran')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#d4e0d7] bg-white hover:bg-[#EEF5EA] text-[#1C2B20] text-xs font-semibold shadow-xs transition"
          >
            <ClipboardList size={16} /> Review Pengajuan
          </button>
        </div>
      </div>

      {/* 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Pending Reviews */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#1C2B20]">Pengajuan Menunggu Review</h3>
            <Link
              href="/admin/pendaftaran"
              className="text-xs font-semibold text-[#85BB45] hover:underline"
            >
              Lihat Semua &rarr;
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-[#d4e0d7] p-4 sm:p-5 shadow-xs">
            {pendingApps.length > 0 ? (
              <div className="divide-y divide-[#d4e0d7]/70">
                {pendingApps.map((app) => (
                  <div
                    key={app.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1C2B20] truncate">
                        {app.businessName}
                      </p>
                      <p className="text-xs text-[#8b9d91] truncate mt-0.5">
                        {app.category} • {app.applicantName}
                      </p>
                    </div>
                    <button
                      onClick={() => router.push(`/admin/pendaftaran/${app.id}`)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#85BB45]/15 text-[#3F6900] hover:bg-[#85BB45] hover:text-white text-xs font-semibold transition shrink-0"
                    >
                      <span>Review</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#8b9d91] text-center py-6">
                Tidak ada pengajuan baru saat ini.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Recent Activities */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-[#1C2B20]">Aktivitas Terbaru</h3>
          <div className="bg-white rounded-2xl border border-[#d4e0d7] p-5 shadow-xs">
            <div className="space-y-4">
              {activities.map((act) => (
                <div key={act.id} className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#85BB45] mt-1.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-[#1C2B20] leading-snug">
                      {act.message}
                    </p>
                    <span className="text-[10px] text-[#8b9d91] block mt-0.5">{act.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Row: AI Assistant & Review Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Assistant Analytics */}
        <div className="bg-white rounded-2xl border border-[#d4e0d7] p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#85BB45]/15 text-[#3F6900] flex items-center justify-center">
                <Bot size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1C2B20]">Analitik AI Assistant</h3>
                <p className="text-xs text-[#8b9d91]">Performa dan keamanan interaksi chatbot</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-[#EEF5EA]/50 border border-[#d4e0d7]/70">
              <p className="text-[11px] font-semibold text-[#8b9d91]">Total Chat</p>
              <p className="text-lg font-extrabold text-[#1C2B20] mt-0.5">
                {aiAnalytics.total_chats}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#EEF5EA]/50 border border-[#d4e0d7]/70">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[#8b9d91]">
                <Clock size={12} />
                <span>Rata-rata</span>
              </div>
              <p className="text-lg font-extrabold text-[#1C2B20] mt-0.5">
                {aiAnalytics.avg_response_time_ms} <span className="text-xs font-semibold">ms</span>
              </p>
            </div>
            <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200/70">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-rose-700">
                <ShieldAlert size={12} />
                <span>Flagged</span>
              </div>
              <p className="text-lg font-extrabold text-rose-700 mt-0.5">
                {aiAnalytics.total_flagged_injection}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#1C2B20]">Distribusi Topik</p>
            {Object.keys(aiAnalytics.topic_distribution).length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {Object.entries(aiAnalytics.topic_distribution).map(([topic, count]) => (
                  <span
                    key={topic}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF5EA] text-[#3F6900] text-xs font-semibold"
                  >
                    <span className="capitalize">{topic}</span>
                    <span className="px-1.5 py-0.2 rounded-full bg-white text-[10px] font-bold">
                      {count}
                    </span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#8b9d91] italic">Belum ada data topik interaksi.</p>
            )}
          </div>
        </div>

        {/* Review Distribution */}
        <div className="bg-white rounded-2xl border border-[#d4e0d7] p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center">
                <Star size={20} className="fill-amber-500 text-amber-500" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1C2B20]">Rating &amp; Ulasan Pengunjung</h3>
                <p className="text-xs text-[#8b9d91]">Distribusi penilaian bintang 1–5</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-extrabold text-[#1C2B20]">
                {reviewDist.average_rating.toFixed(1)}
                <span className="text-xs font-semibold text-[#8b9d91]"> / 5.0</span>
              </p>
              <p className="text-[11px] text-[#8b9d91]">{reviewDist.total_reviews} ulasan</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {['5', '4', '3', '2', '1'].map((star) => {
              const count = Number(reviewDist.ratings?.[star] ?? 0);
              const pct =
                reviewDist.total_reviews > 0
                  ? Math.round((count / reviewDist.total_reviews) * 100)
                  : 0;
              return (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <span className="w-10 font-semibold text-[#1C2B20] flex items-center gap-1 shrink-0">
                    {star} <Star size={12} className="fill-amber-400 text-amber-400" />
                  </span>
                  <div className="flex-1 h-2.5 rounded-full bg-[#EEF5EA] overflow-hidden">
                    <div
                      className="h-full bg-[#85BB45] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-semibold text-[#4a5c50] shrink-0">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Audit Logs Table */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Activity size={18} className="text-[#85BB45]" />
          <h3 className="text-base font-bold text-[#1C2B20]">Log Aktivitas Sistem Terbaru</h3>
        </div>
        <div className="bg-white rounded-2xl border border-[#d4e0d7] shadow-xs overflow-hidden">
          {auditLogs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#EEF5EA]/50 border-b border-[#d4e0d7] text-xs font-semibold text-[#4a5c50] uppercase tracking-wider">
                    <th className="py-3 px-4 sm:px-6">Waktu</th>
                    <th className="py-3 px-4 sm:px-6">Aktor / Admin</th>
                    <th className="py-3 px-4 sm:px-6">Endpoint</th>
                    <th className="py-3 px-4 sm:px-6">Status</th>
                    <th className="py-3 px-4 sm:px-6 text-right">Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d4e0d7]/60 text-xs">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#EEF5EA]/30 transition">
                      <td className="py-3 px-4 sm:px-6 text-[#4a5c50] whitespace-nowrap">
                        {log.created_at
                          ? new Date(log.created_at).toLocaleString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '-'}
                      </td>
                      <td className="py-3 px-4 sm:px-6 font-semibold text-[#1C2B20]">
                        {log.actor || 'System'}
                      </td>
                      <td className="py-3 px-4 sm:px-6 font-mono text-[11px] text-[#4a5c50]">
                        <span className="font-bold text-[#3F6900] mr-1.5">{log.method}</span>
                        <span>{log.endpoint}</span>
                      </td>
                      <td className="py-3 px-4 sm:px-6">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            log.status_code >= 200 && log.status_code < 300
                              ? 'bg-[#85BB45]/15 text-[#3F6900]'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {log.status_code}
                        </span>
                      </td>
                      <td className="py-3 px-4 sm:px-6 text-right font-medium text-[#4a5c50]">
                        {log.latency_ms} ms
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-8 text-center text-xs text-[#8b9d91]">
              Belum ada log aktivitas sistem terbaru.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
