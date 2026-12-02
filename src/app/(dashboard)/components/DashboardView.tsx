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
  ShieldCheck,
  Clock,
  Activity,
  MapPin,
  ExternalLink,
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
        <p className="text-sm font-medium">
          Gagal memuat data dashboard: {error.message || 'Terjadi kesalahan'}
        </p>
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

  const rawAnalytics = (data?.analytics || {}) as any;
  const aiAnalytics = rawAnalytics.ai_analytics || {
    total_chats: 0,
    avg_response_time_ms: 0,
    total_flagged_injection: 0,
    topic_distribution: [],
  };

  const rawTopicDist = aiAnalytics.topic_distribution;
  const normalizedTopics: Array<{ topic: string; count: number }> = Array.isArray(rawTopicDist)
    ? rawTopicDist.map((item: any) => ({
      topic: String(item?.detected_topic ?? item?.topic ?? 'umum'),
      count: Number(item?.total ?? item?.count ?? 0),
    }))
    : Object.entries(rawTopicDist || {}).map(([topic, count]) => ({
      topic,
      count: Number(count ?? 0),
    }));

  const totalTopicCount = normalizedTopics.reduce((sum, item) => sum + item.count, 0);

  const reviewDist = rawAnalytics.review_distribution || {
    average_rating: 0,
    total_reviews: 0,
    distribution: [],
  };
  const averageRating = Number(reviewDist.average_rating ?? 0);
  const totalReviews = Number(reviewDist.total_reviews ?? 0);

  const auditLogs: any[] = Array.isArray(rawAnalytics.recent_audit_logs)
    ? rawAnalytics.recent_audit_logs
    : [];

  const rawGoogleMaps = rawAnalytics.google_maps;
  const googleMaps =
    rawGoogleMaps && typeof rawGoogleMaps === 'object'
      ? {
          rating: Number(rawGoogleMaps.rating ?? 0),
          total_reviews: Number(rawGoogleMaps.total_reviews ?? 0),
          place_url: String(rawGoogleMaps.place_url ?? '').trim(),
        }
      : null;
  const googleMapsUrl =
    googleMaps?.place_url && /^https?:\/\//i.test(googleMaps.place_url)
      ? googleMaps.place_url
      : '';

  const statCards = [
    {
      title: 'Kawasan Camping',
      count: stats.totalKawasan,
      icon: Trees,
      bgColor: 'bg-[#85BB45]/15',
      iconColor: 'text-[#3F6900]',
    },
    {
      title: 'Warung & Kuliner',
      count: stats.totalWarung,
      icon: UtensilsCrossed,
      bgColor: 'bg-emerald-500/10',
      iconColor: 'text-emerald-700',
    },
    {
      title: 'Rental Camping',
      count: stats.totalRental,
      icon: Tent,
      bgColor: 'bg-[#1C2B20]/10',
      iconColor: 'text-[#1C2B20]',
    },
    {
      title: 'Fotografer',
      count: stats.totalFotografer,
      icon: Camera,
      bgColor: 'bg-[#4a5c50]/10',
      iconColor: 'text-[#4a5c50]',
    },
    {
      title: 'Pengajuan Baru',
      count: stats.pendingPendaftaran,
      icon: ClipboardList,
      bgColor: 'bg-amber-500/15',
      iconColor: 'text-amber-600',
    },
  ];

  return (
    <div className="space-y-7 pb-6">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#1C2B20]">Dashboard Admin</h2>
        <p className="text-sm text-[#4a5c50] mt-0.5">
          Pantau ringkasan statistik dan aktivitas ekosistem Bedengan Xplore.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {statCards.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-2xl p-4 border border-[#d4e0d7] shadow-xs hover:shadow-md transition flex items-center gap-3.5"
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.bgColor} ${item.iconColor}`}
              >
                <Icon size={20} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#8b9d91] leading-snug">{item.title}</p>
                <p className="text-2xl font-extrabold text-[#1C2B20] tabular-nums mt-0.5">
                  {item.count}
                </p>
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
            onClick={() => router.push('/admin/warung/create')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#d4e0d7] bg-white hover:bg-[#85BB45] hover:border-[#85BB45] text-[#1C2B20] hover:text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Plus size={16} /> Tambah Warung
          </button>
          <button
            onClick={() => router.push('/admin/rental/create')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#d4e0d7] bg-white hover:bg-[#85BB45] hover:border-[#85BB45] text-[#1C2B20] hover:text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Plus size={16} /> Tambah Rental
          </button>
          <button
            onClick={() => router.push('/admin/fotografer/create')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#d4e0d7] bg-white hover:bg-[#85BB45] hover:border-[#85BB45] text-[#1C2B20] hover:text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Plus size={16} /> Tambah Fotografer
          </button>
          <button
            onClick={() => router.push('/admin/pendaftaran')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1C2B20] hover:bg-[#2a3f30] text-white hover:text-[#85BB45] text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <ClipboardList size={16} />
            <span>Review Pengajuan</span>
            {stats.pendingPendaftaran > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-[#85BB45] text-white text-[10px] font-bold tabular-nums leading-none">
                {stats.pendingPendaftaran}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Balanced 2-Column Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2 Columns: Pending Reviews (Top) + AI Assistant Analytics (Bottom) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Pending Reviews */}
          <div className="space-y-3">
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
                <p className="text-xs text-[#8b9d91] text-center py-4">
                  Tidak ada pengajuan baru saat ini.
                </p>
              )}
            </div>
          </div>

          {/* AI Assistant Analytics */}
          <div className="bg-white rounded-2xl border border-[#d4e0d7] p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#85BB45]/15 text-[#3F6900] flex items-center justify-center shrink-0">
                  <Bot size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1C2B20]">Analitik AI Assistant</h3>
                  <p className="text-xs text-[#8b9d91]">
                    Ringkasan pertanyaan pengunjung dan keamanan chat
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF5EA] text-[#3F6900] text-[11px] font-semibold">
                <ShieldCheck size={13} />
                Filter Keamanan Aktif
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-[#EEF5EA]/50 border border-[#d4e0d7]/70">
                <p className="text-[11px] font-semibold text-[#8b9d91]">Total Chat</p>
                <p className="text-xl font-extrabold text-[#1C2B20] tabular-nums mt-0.5">
                  {Number(aiAnalytics.total_chats ?? 0)}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#EEF5EA]/50 border border-[#d4e0d7]/70">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#8b9d91]">
                  <Clock size={12} />
                  <span>Kecepatan Respon</span>
                </div>
                <p className="text-xl font-extrabold text-[#1C2B20] tabular-nums mt-0.5">
                  {Math.round(Number(aiAnalytics.avg_response_time_ms ?? 0))}{' '}
                  <span className="text-xs font-semibold text-[#4a5c50]">ms</span>
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/70">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-rose-700">
                  <ShieldAlert size={12} />
                  <span>Pesan Diblokir</span>
                </div>
                <p className="text-xl font-extrabold text-rose-700 tabular-nums mt-0.5">
                  {Number(aiAnalytics.total_flagged_injection ?? 0)}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#1C2B20]">Distribusi Topik Pertanyaan</p>
                <span className="text-[11px] text-[#8b9d91] tabular-nums">
                  {totalTopicCount} interaksi
                </span>
              </div>
              {normalizedTopics.length > 0 ? (
                <div className="space-y-2">
                  {normalizedTopics.map((item, idx) => {
                    const pct =
                      totalTopicCount > 0 ? Math.round((item.count / totalTopicCount) * 100) : 0;
                    return (
                      <div key={`${item.topic}-${idx}`} className="flex items-center gap-3 text-xs">
                        <span className="w-24 font-semibold text-[#1C2B20] capitalize truncate shrink-0">
                          {item.topic}
                        </span>
                        <div className="flex-1 h-2.5 rounded-full bg-[#EEF5EA] overflow-hidden">
                          <div
                            className="h-full bg-[#85BB45] rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-14 text-right font-semibold text-[#4a5c50] tabular-nums shrink-0">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[#8b9d91] italic">Belum ada data topik interaksi.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Recent Activities (Top) + Review Distribution (Bottom) */}
        <div className="flex flex-col gap-6">
          {/* Recent Activities */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-[#1C2B20]">Aktivitas Terbaru</h3>
            <div className="bg-white rounded-2xl border border-[#d4e0d7] p-5 shadow-xs">
              {activities.length > 0 ? (
                <div className="space-y-3.5">
                  {activities.slice(0, 4).map((act) => (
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
              ) : (
                <p className="text-xs text-[#8b9d91] text-center py-4">Belum ada aktivitas.</p>
              )}
            </div>
          </div>

          {/* Review Distribution */}
          <div className="bg-white rounded-2xl border border-[#d4e0d7] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0">
                  <Star size={20} className="fill-amber-500 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1C2B20]">Rating Ulasan</h3>
                  <p className="text-xs text-[#8b9d91]">Distribusi bintang 1–5</p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xl font-extrabold text-[#1C2B20] tabular-nums">
                  {averageRating.toFixed(1)}
                  <span className="text-xs font-semibold text-[#8b9d91]"> / 5.0</span>
                </p>
                <p className="text-[11px] text-[#8b9d91] tabular-nums">{totalReviews} ulasan</p>
              </div>
            </div>

            <div className="space-y-2.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const distArray = Array.isArray(reviewDist.distribution)
                  ? reviewDist.distribution
                  : [];
                const distItem = distArray.find((item: any) => Number(item?.rating) === star);
                const count = distItem
                  ? Number(distItem.count ?? distItem.total ?? 0)
                  : Number(reviewDist.ratings?.[String(star)] ?? 0);
                const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;

                return (
                  <div key={star} className="flex items-center gap-2.5 text-xs">
                    <span className="w-9 font-semibold text-[#1C2B20] flex items-center gap-1 tabular-nums shrink-0">
                      {star} <Star size={12} className="fill-amber-400 text-amber-400" />
                    </span>
                    <div className="flex-1 h-2.5 rounded-full bg-amber-100/70 overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-6 text-right font-semibold text-[#4a5c50] tabular-nums shrink-0">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>

            {googleMaps && (
              <div className="pt-3.5 border-t border-[#d4e0d7]/70">
                <div className="p-3 rounded-xl bg-[#EEF5EA]/60 border border-[#d4e0d7] flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-white border border-[#d4e0d7] text-[#3F6900] flex items-center justify-center shrink-0 shadow-2xs">
                      <MapPin size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#4a5c50] truncate">
                        Reputasi Google Maps
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1C2B20] tabular-nums">
                          <Star size={12} className="fill-amber-400 text-amber-400 shrink-0" />
                          {googleMaps.rating.toFixed(1)}
                        </span>
                        <span className="text-[11px] text-[#8b9d91] tabular-nums">
                          ({googleMaps.total_reviews.toLocaleString('id-ID')} ulasan)
                        </span>
                      </div>
                    </div>
                  </div>

                  {googleMapsUrl && (
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white hover:bg-[#85BB45] border border-[#d4e0d7] hover:border-[#85BB45] text-[#1C2B20] hover:text-white text-[11px] font-semibold transition shrink-0"
                      title="Lihat di Google Maps"
                    >
                      <span>Maps</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Audit Logs Card */}
      <div className="bg-white rounded-2xl border border-[#d4e0d7] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#85BB45]/15 text-[#3F6900] flex items-center justify-center shrink-0">
            <Activity size={20} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1C2B20]">Audit Log Sistem &amp; API</h3>
            <p className="text-xs text-[#8b9d91]">
              Rekam jejak mutasi data dan akses endpoint terbaru
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#d4e0d7] overflow-hidden">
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
                  {auditLogs.map((log) => {
                    const method = String(log.http_method || log.method || 'GET').toUpperCase();
                    const methodColor =
                      method === 'POST'
                        ? 'bg-emerald-100 text-emerald-700'
                        : method === 'PUT' || method === 'PATCH'
                          ? 'bg-amber-100 text-amber-700'
                          : method === 'DELETE'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-slate-100 text-slate-700';
                    const actorName = log.admin_name || log.actor;
                    const statusCode = Number(log.status_code ?? 200);

                    return (
                      <tr key={log.id} className="hover:bg-[#EEF5EA]/30 transition">
                        <td className="py-3 px-4 sm:px-6 text-[#4a5c50] tabular-nums whitespace-nowrap">
                          {log.created_at
                            ? new Date(log.created_at).toLocaleString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                            : '-'}
                        </td>
                        <td className="py-3 px-4 sm:px-6">
                          {actorName ? (
                            <span className="font-semibold text-[#1C2B20]">{actorName}</span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                              Public
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 sm:px-6 font-mono text-[11px] text-[#4a5c50]">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold mr-2 ${methodColor}`}
                          >
                            {method}
                          </span>
                          <span>{log.endpoint}</span>
                        </td>
                        <td className="py-3 px-4 sm:px-6 tabular-nums">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusCode >= 200 && statusCode < 300
                              ? 'bg-[#85BB45]/15 text-[#3F6900]'
                              : 'bg-rose-100 text-rose-700'
                              }`}
                          >
                            {statusCode}
                          </span>
                        </td>
                        <td className="py-3 px-4 sm:px-6 text-right font-medium text-[#4a5c50] tabular-nums">
                          {Number(log.latency_ms ?? 0)} ms
                        </td>
                      </tr>
                    );
                  })}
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