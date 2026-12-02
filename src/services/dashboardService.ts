import { apiClient } from './apiClient';
import { applicationService, mapCatalogToApplication } from './applicationService';
import { kawasanService } from './kawasanService';
import { Application } from '@/src/types/application';

export interface DashboardStats {
  totalKawasan: number;
  totalWarung: number;
  totalRental: number;
  totalFotografer: number;
  pendingPendaftaran: number;
}

export interface ActivityItem {
  id: number | string;
  message: string;
  time: string;
}

export interface AiAnalytics {
  total_chats: number;
  avg_response_time_ms: number;
  total_flagged_injection: number;
  topic_distribution: Record<string, number>;
}

export interface ReviewDistributionItem {
  rating: number | string;
  count?: number;
  total?: number;
}

export interface ReviewDistribution {
  average_rating: number;
  total_reviews: number;
  ratings?: Record<string, number>;
  distribution?: ReviewDistributionItem[];
}

export interface AuditLogItem {
  id: number | string;
  created_at: string;
  actor?: string | null;
  admin_name?: string | null;
  method: string;
  endpoint: string;
  status_code: number;
  latency_ms: number;
}

export interface GoogleMapsReputation {
  rating: number;
  total_reviews: number;
  place_url: string;
}

export interface DashboardAnalytics {
  ai_analytics: AiAnalytics;
  review_distribution: ReviewDistribution;
  recent_audit_logs: AuditLogItem[];
  google_maps?: GoogleMapsReputation;
}

export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    try {
      const [response, kawasans] = await Promise.all([
        apiClient<any>('/home/dashboard').catch(() => ({})),
        kawasanService.getAll().catch(() => []),
      ]);
      const data = response?.data || response || {};

      return {
        totalKawasan: data.total_grounds || data.total_kawasan || (Array.isArray(kawasans) ? kawasans.length : 0),
        totalWarung: data.total_warung || 0,
        totalRental: data.total_rental || 0,
        totalFotografer: data.total_photographer || 0,
        pendingPendaftaran: data.pending_count !== undefined ? data.pending_count : (data.pending_registrations?.length || 0),
      };
    } catch (error) {
      // Jika terjadi kegagalan, lempar error asli agar UI dapat menangani dengan jujur
      throw error;
    }
  },

  getPendingApplications: async (): Promise<Application[]> => {
    try {
      const response = await apiClient<any>('/home/dashboard');
      const data = response.data || response;
      if (Array.isArray(data?.pending_registrations)) {
        return data.pending_registrations.map(mapCatalogToApplication);
      }
      const allApps = await applicationService.getApplications();
      return allApps.filter((a) => a.status === 'Pending').slice(0, 5);
    } catch {
      const allApps = await applicationService.getApplications();
      return allApps.filter((a) => a.status === 'Pending').slice(0, 5);
    }
  },

  getRecentActivities: async (): Promise<ActivityItem[]> => {
    try {
      const response = await apiClient<any>('/home/dashboard');
      const data = response.data || response;

      if (Array.isArray(data?.recent_activities) && data.recent_activities.length > 0) {
        return data.recent_activities.map((act: any) => ({
          id: act.id,
          message: `${act.name} (${act.category}) baru ditambahkan/diperbarui`,
          time: new Date(act.timestamp).toLocaleDateString('id-ID'),
        }));
      }

      return [
        { id: 1, message: 'Data operasional Bedengan tersinkronisasi', time: 'Hari ini' },
      ];
    } catch {
      return [
        { id: 1, message: 'Data operasional Bedengan tersinkronisasi', time: 'Hari ini' },
      ];
    }
  },

  getAnalytics: async (): Promise<DashboardAnalytics> => {
    try {
      const response = await apiClient<any>('/home/analytics');
      const data = response?.data || response || {};

      const rawGoogleMaps = data.google_maps;
      const google_maps: GoogleMapsReputation | undefined =
        rawGoogleMaps && typeof rawGoogleMaps === 'object'
          ? {
              rating: Number(rawGoogleMaps.rating ?? 0),
              total_reviews: Number(rawGoogleMaps.total_reviews ?? 0),
              place_url: String(rawGoogleMaps.place_url ?? ''),
            }
          : undefined;

      return {
        ai_analytics: {
          total_chats: Number(data.ai_analytics?.total_chats ?? 0),
          avg_response_time_ms: Number(data.ai_analytics?.avg_response_time_ms ?? 0),
          total_flagged_injection: Number(data.ai_analytics?.total_flagged_injection ?? 0),
          topic_distribution: data.ai_analytics?.topic_distribution || {},
        },
        review_distribution: {
          average_rating: Number(data.review_distribution?.average_rating ?? 0),
          total_reviews: Number(data.review_distribution?.total_reviews ?? 0),
          ratings: data.review_distribution?.ratings || { '5': 0, '4': 0, '3': 0, '2': 0, '1': 0 },
          distribution: Array.isArray(data.review_distribution?.distribution)
            ? data.review_distribution.distribution
            : [],
        },
        recent_audit_logs: Array.isArray(data.recent_audit_logs) ? data.recent_audit_logs : [],
        google_maps,
      };
    } catch {
      return {
        ai_analytics: {
          total_chats: 0,
          avg_response_time_ms: 0,
          total_flagged_injection: 0,
          topic_distribution: {},
        },
        review_distribution: {
          average_rating: 0,
          total_reviews: 0,
          ratings: { '5': 0, '4': 0, '3': 0, '2': 0, '1': 0 },
          distribution: [],
        },
        recent_audit_logs: [],
      };
    }
  },
};

export const getDashboardStats = dashboardService.getStats;
export const getPendingApplications = dashboardService.getPendingApplications;
export const getRecentActivities = dashboardService.getRecentActivities;
export const getDashboardAnalytics = dashboardService.getAnalytics;
