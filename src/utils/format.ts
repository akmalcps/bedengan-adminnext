export const formatRupiah = (number?: number | string | null): string => {
  if (number === undefined || number === null || number === '') return 'Rp0';
  
  const num = typeof number === 'string' ? parseFloat(number) : number;
  if (isNaN(num)) return 'Rp0';

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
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
 * Normalisasi URL Gambar (Cloudinary / Local Backend / Fallback)
 * - Jika kosong/null atau bernilai rusak ("undefined", "null", "/undefined"), kembalikan fallback placeholder
 * - Jika preview lokal browser (blob: / data:), kembalikan langsung
 * - Jika sudah diawali 'http://' atau 'https://' (misal: Cloudinary), kembalikan langsung
 * - Jika diawali '/' (path relatif backend seperti /uploads/...), gabungkan dengan origin backend
 */
export const getImageUrl = (
  path?: string | null,
  fallback = 'https://images.unsplash.com/photo-1537565266751-34feee3794b6?w=800'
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
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  const backendOrigin = apiUrl.replace(/\/api\/?$/, '');

  if (clean.startsWith('/')) {
    return `${backendOrigin}${clean}`;
  }

  return `${backendOrigin}/${clean}`;
};


