export const formatRupiah = (number?: number | string | null): string => {
  if (number === undefined || number === null || number === '') return 'Rp0';

  let num: number;
  if (typeof number === 'string') {
    const cleaned = number.replace(/[^\d-]/g, '');
    num = cleaned ? parseFloat(cleaned) : NaN;
  } else {
    num = number;
  }
  if (isNaN(num)) return 'Rp0';

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

export const parseNumericString = (value: string): string => {
  return value.replace(/\D/g, '');
};

export const formatThousandSeparator = (value?: string | number | null): string => {
  if (value === undefined || value === null || value === '') return '';
  const digits = String(value).replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('id-ID');
};

export const formatDate = (dateString?: string | null): string => {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateString;
  }
};

/**
 * Memastikan nilai yang diterima selalu berupa Array string[] aman
 */
export const ensureArray = (val: any): string[] => {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        // Fallback ke pemisahan koma
      }
    }
    return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
};

/**
 * Menghapus semua karakter non-digit agar input nomor telepon hanya menerima angka
 */
export const sanitizePhoneInput = (value: string): string => {
  return value.replace(/\D/g, '');
};

/**
 * Validasi nomor HP / WhatsApp Indonesia (08xx, 628xx, +628xx)
 */
export const validatePhoneNumber = (phone: string): boolean => {
  if (!phone) return false;
  const cleaned = phone.replace(/[\s\-().]/g, '');
  return /^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(cleaned);
};

/**
 * Format string jam operasional lengkap dengan akhiran WIB
 */
export const formatOperatingHours = (open?: string, close?: string): string => {
  const o = open ? open.trim() : '08:00';
  const c = close ? close.trim() : '17:00';
  return `${o} - ${c} WIB`;
};

/**
 * Memecah string jam buka dari backend ("08:00 - 17:00 WIB" atau "08:00 - 17:00")
 * menjadi objek { openingTime, closingTime }
 */
export const parseOperatingHours = (raw?: string): { openingTime: string; closingTime: string } => {
  const defaultTimes = { openingTime: '08:00', closingTime: '17:00' };
  if (!raw || typeof raw !== 'string') return defaultTimes;

  const parts = raw.split('-');
  if (parts.length >= 2) {
    const open = parts[0].trim();
    const close = parts[1].replace(/WIB/i, '').trim();
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
    return {
      openingTime: timeRegex.test(open) ? open : defaultTimes.openingTime,
      closingTime: timeRegex.test(close) ? close : defaultTimes.closingTime,
    };
  }

  return defaultTimes;
};

export const DEFAULT_IMAGES = {
  general: 'https://images.unsplash.com/photo-1537565266751-34feee3794b6?w=800',
  kawasan: 'https://images.unsplash.com/photo-1537565266751-34feee3794b6?w=800',
  warung: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500',
  rental: 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=800',
  fotografer: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500',
} as const;

/**
 * Memvalidasi dan membersihkan string URL gambar agar tidak pernah mengandung
 * nilai rusak seperti "undefined", "null", "/undefined", atau blob URL lokal.
 */
export const sanitizeImageUrl = (url?: unknown): string | null => {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (
    lower === 'undefined' ||
    lower === 'null' ||
    lower === '/undefined' ||
    lower === '/null' ||
    lower === 'nan' ||
    lower.endsWith('/undefined') ||
    lower.endsWith('/null') ||
    lower.startsWith('blob:')
  ) {
    return null;
  }

  return trimmed;
};

/**
 * Memastikan FormData tidak pernah mengirim string rusak ("undefined", "null", "blob:")
 * pada field image_url / banner_url, dan menghapus URL lama jika ada file gambar baru.
 */
export const sanitizeFormDataImageFields = (
  fd: FormData,
  fileFieldName = 'image'
): FormData => {
  const hasUploadedFile =
    typeof File !== 'undefined' && fd.get(fileFieldName) instanceof File;

  for (const key of ['image_url', 'banner_url'] as const) {
    if (!fd.has(key)) continue;
    const val = fd.get(key);
    if (hasUploadedFile || typeof val !== 'string' || !sanitizeImageUrl(val)) {
      fd.delete(key);
    }
  }

  return fd;
};

/**
 * Handler onError aman untuk elemen <img> agar URL mati (misal legacy /uploads/... 404)
 * langsung fallback ke gambar placeholder tanpa memicu infinite loop.
 */
export const handleImageError = (
  e: { currentTarget: HTMLImageElement },
  fallback: string = DEFAULT_IMAGES.general
): void => {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  img.src = fallback;
};

/**
 * Normalisasi URL Gambar (Cloudinary / Local Backend / Fallback)
 * - Jika kosong/null atau bernilai rusak ("undefined", "null", "/undefined"), kembalikan fallback placeholder
 * - Jika preview lokal browser (blob: / data:), kembalikan langsung
 * - Jika sudah diawali 'http://' atau 'https://' (misal: Cloudinary), kembalikan langsung
 * - Jika diawali '/' (path relatif backend seperti /uploads/...), gabungkan dengan origin backend
 */
export const getImageUrl = (
  path?: string | null,
  fallback: string = DEFAULT_IMAGES.general
): string => {
  if (!path || typeof path !== 'string' || !path.trim()) {
    return fallback;
  }

  const trimmed = path.trim();

  // Izinkan preview blob / data URL lokal browser
  if (trimmed.startsWith('blob:') || trimmed.startsWith('data:')) {
    return trimmed;
  }

  // Tolak nilai string rusak seperti "undefined" atau "/undefined"
  const clean = sanitizeImageUrl(trimmed);
  if (!clean) {
    return fallback;
  }

  // Jika URL Cloudinary atau eksternal
  if (clean.startsWith('http://') || clean.startsWith('https://')) {
    return clean;
  }

  // Jika path lokal backend (/uploads/...)
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || 'https://bedengan-be-production.up.railway.app/api';
  const backendOrigin = apiUrl.replace(/\/api\/?$/, '');

  if (clean.startsWith('/')) {
    return `${backendOrigin}${clean}`;
  }

  return `${backendOrigin}/${clean}`;
};


