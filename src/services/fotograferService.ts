import { apiClient } from './apiClient';
import { Fotografer, FotograferServiceItem } from '@/src/types/fotografer';
import {
  ensureArray,
  sanitizeFormDataImageFields,
  sanitizeImageUrl,
} from '@/src/utils/format';

/**
 * Adapter untuk mengubah format database/backend catalog menjadi interface Fotografer frontend
 */
export const mapCatalogToFotografer = (item: any): Fotografer => {
  const statusStr = String(item.status || '').toLowerCase();
  const isActive = statusStr === 'approved' || statusStr === 'active';
  const tagsList = ensureArray(item.tags);
  const handle = item.social_handle || '@bedengan.photo';
  const cleanHandle = handle.replace(/^@/, '');

  let services: FotograferServiceItem[] = [];
  if (Array.isArray(item.services) && item.services.length > 0) {
    services = item.services.map((s: any, idx: number) => ({
      ...s,
      id: String(s.id || `${item.id}-${idx}`),
      name: String(s.name || '').replace(/^(paket\s+)+/i, 'Paket '),
      startingPrice: String(s.startingPrice ?? s.starting_price ?? item.price_text ?? '150000').replace(/\D/g, '') || '0',
    }));
  } else if (tagsList.length > 0) {
    const parsedPrice = String(item.price_text || '150000').replace(/\D/g, '') || '150000';
    services = tagsList.map((tag, idx) => {
      const cleanTag = String(tag).trim().replace(/^(paket\s+)+/i, '');
      return {
        id: `${item.id}-${idx}`,
        name: /^paket\s+/i.test(String(tag).trim()) ? String(tag).trim().replace(/^(paket\s+)+/i, 'Paket ') : `Paket ${cleanTag}`,
        description: item.description || 'Layanan pemotretan outdoor Bedengan.',
        startingPrice: parsedPrice,
        status: 'active',
      };
    });
  }

  const mainImage =
    sanitizeImageUrl(item.image_url) ||
    sanitizeImageUrl(item.banner_url) ||
    sanitizeImageUrl(item.profileImage) ||
    sanitizeImageUrl(item.image) ||
    sanitizeImageUrl(item.secure_url) ||
    sanitizeImageUrl(item.url) ||
    '';

  const sanitizedGallery = Array.isArray(item.gallery)
    ? item.gallery
        .map((g: unknown) => sanitizeImageUrl(g))
        .filter((g: string | null): g is string => Boolean(g))
    : [];

  return {
    id: String(item.id),
    name: item.name || '',
    instagramUsername: handle,
    instagramUrl: `https://instagram.com/${cleanHandle}`,
    whatsapp: item.contact_phone || item.whatsapp || '',
    location: item.location_note || item.location || 'Malang Raya',
    description: item.description || '',
    profileImage: mainImage,
    gallery: sanitizedGallery.length > 0 ? sanitizedGallery : mainImage ? [mainImage] : [],
    services,
    status: isActive ? 'active' : 'inactive',
    updatedAt: item.updated_at || item.created_at || new Date().toISOString(),
  };
};

export const fotograferService = {
  getAll: async (): Promise<Fotografer[]> => {
    const response = await apiClient<any>('/catalogs?category=photographer');
    const rawList = response.data || response;
    if (Array.isArray(rawList)) {
      return rawList.map(mapCatalogToFotografer);
    }
    return [];
  },

  getById: async (id: string): Promise<Fotografer | null> => {
    const response = await apiClient<any>(`/catalogs/${id}`);
    const data = response?.data?.catalog || response?.data || response;
    if (!data) return null;
    return mapCatalogToFotografer(data);
  },

  create: async (data: Omit<Fotografer, 'id'> | FormData): Promise<Fotografer> => {
    let body: any;

    if (typeof FormData !== 'undefined' && data instanceof FormData) {
      if (!data.has('category')) {
        data.append('category', 'photographer');
      }
      body = sanitizeFormDataImageFields(data);
    } else {
      const f = data as Omit<Fotografer, 'id'>;
      const serviceNames = (f.services || []).map((s) => s.name).filter(Boolean);
      const startingPrice = f.services && f.services.length > 0 ? `Mulai ${f.services[0].startingPrice}` : 'Mulai Rp 150.000';
      const cleanProfileImage = sanitizeImageUrl(f.profileImage);

      const payload: Record<string, any> = {
        category: 'photographer',
        name: f.name,
        description: f.description,
        contact_phone: f.whatsapp,
        location_note: f.location,
        social_handle: f.instagramUsername,
        tags: serviceNames.join(', '),
        price_text: startingPrice,
        status: f.status === 'active' ? 'approved' : 'pending',
      };
      if (cleanProfileImage) {
        payload.image_url = cleanProfileImage;
      }

      body = JSON.stringify(payload);
    }

    const response = await apiClient<any>('/catalogs', {
      method: 'POST',
      body,
    });

    const created = response?.data?.catalog || response?.data || response;
    return mapCatalogToFotografer(created);
  },

  update: async (id: string, data: Partial<Fotografer> | FormData): Promise<Fotografer> => {
    let body: any;

    if (typeof FormData !== 'undefined' && data instanceof FormData) {
      if (!data.has('category')) {
        data.append('category', 'photographer');
      }
      body = sanitizeFormDataImageFields(data);
    } else {
      const f = data as Partial<Fotografer>;
      const payload: Record<string, any> = {
        category: 'photographer',
      };

      if (f.name !== undefined) payload.name = f.name;
      if (f.description !== undefined) payload.description = f.description;
      if (f.whatsapp !== undefined) payload.contact_phone = f.whatsapp;
      if (f.location !== undefined) payload.location_note = f.location;
      if (f.instagramUsername !== undefined) payload.social_handle = f.instagramUsername;
      if (f.services !== undefined) {
        const names = f.services.map((s) => s.name).filter(Boolean);
        payload.tags = names.join(', ');
        if (f.services.length > 0) {
          payload.price_text = `Mulai ${f.services[0].startingPrice}`;
        }
      }
      if (f.status !== undefined) {
        payload.status = f.status === 'active' ? 'approved' : 'pending';
      }
      const cleanProfileImage = sanitizeImageUrl(f.profileImage);
      if (cleanProfileImage) {
        payload.image_url = cleanProfileImage;
      }

      body = JSON.stringify(payload);
    }

    const response = await apiClient<any>(`/catalogs/${id}`, {
      method: 'PUT',
      body,
    });

    const updated = response?.data?.catalog || response?.data || response;
    return mapCatalogToFotografer(updated);
  },

  delete: async (id: string): Promise<void> => {
    await apiClient(`/catalogs/${id}`, { method: 'DELETE' });
  },

  toggleStatus: async (id: string): Promise<Fotografer> => {
    const current = await fotograferService.getById(id);
    if (!current) throw new Error('Fotografer tidak ditemukan');

    const nextStatus = current.status === 'active' ? 'pending' : 'approved';

    const response = await apiClient<any>(`/catalogs/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        status: nextStatus,
      }),
    });

    const updated = response.data || response;
    return mapCatalogToFotografer(updated);
  },
};

// Backwards-compatible aliases
export const getFotografers = fotograferService.getAll;
export const getFotograferById = fotograferService.getById;
export const createFotografer = fotograferService.create;
export const updateFotografer = fotograferService.update;
export const deleteFotografer = fotograferService.delete;
export const toggleFotograferStatus = fotograferService.toggleStatus;
