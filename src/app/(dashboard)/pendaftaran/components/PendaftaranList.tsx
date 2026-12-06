'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Filter, Eye, Loader2, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { applicationService } from '@/src/services/applicationService';
import { ApiError } from '@/src/services/apiClient';
import { Application } from '@/src/types/application';

export default function PendaftaranList() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<Application | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const router = useRouter();

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const data = await applicationService.getApplications();
      setApplications(data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await applicationService.deleteApplication(deleteTarget.id);
      setApplications((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      window.dispatchEvent(new Event('applications_updated'));
      setToast({
        type: 'success',
        message: `Pendaftaran "${deleteTarget.businessName}" berhasil dihapus.`,
      });
      setDeleteTarget(null);
    } catch (error: any) {
      const message =
        error instanceof ApiError && error.status === 409
          ? error.message || 'Pendaftaran berstatus approved tidak diizinkan untuk dihapus.'
          : error?.message || 'Gagal menghapus data pendaftaran.';
      setToast({ type: 'error', message });
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredApplications = applications.filter((a) => {
    const matchSearch =
      (a.businessName?.toLowerCase() ?? '').includes(search.toLowerCase()) ||
      (a.applicantName?.toLowerCase() ?? '').includes(search.toLowerCase());
    const matchStatus =
      statusFilter === 'all' ||
      (a.status?.toLowerCase() ?? '') === statusFilter.toLowerCase();
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#1C2B20]">Pendaftaran Usaha/Jasa</h2>
        <p className="text-sm text-[#4a5c50] mt-0.5">
          Review dan verifikasi pendaftaran usaha baru dari warga kawasan Bedengan.
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8b9d91]" />
          <input
            type="text"
            placeholder="Cari nama usaha atau nama pemohon..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-[#d4e0d7] rounded-full text-sm text-[#1C2B20] placeholder-[#8b9d91] focus:outline-none focus:border-[#85BB45] focus:ring-2 focus:ring-[#85BB45]/15 transition"
          />
        </div>

        <div className="relative flex items-center">
          <Filter size={18} className="absolute left-3.5 text-[#8b9d91] pointer-events-none" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto pl-10 pr-8 py-2 bg-white border border-[#d4e0d7] rounded-full text-sm text-[#1C2B20] focus:outline-none focus:border-[#85BB45] transition cursor-pointer appearance-none"
          >
            <option value="all">Semua Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-[#d4e0d7] shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3 text-[#4a5c50]">
            <Loader2 className="animate-spin text-[#85BB45]" size={32} />
            <p className="text-sm font-medium">Memuat data pendaftaran...</p>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="p-12 text-center text-[#8b9d91] text-sm">
            Belum ada data pendaftaran yang sesuai.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#EEF5EA]/50 border-b border-[#d4e0d7] text-xs font-semibold text-[#4a5c50] uppercase tracking-wider">
                  <th className="py-3.5 px-4 sm:px-6">Usaha / Jasa</th>
                  <th className="py-3.5 px-4 sm:px-6">Pemohon</th>
                  <th className="py-3.5 px-4 sm:px-6">Kategori</th>
                  <th className="py-3.5 px-4 sm:px-6">Tanggal Masuk</th>
                  <th className="py-3.5 px-4 sm:px-6">Status</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d4e0d7]/60 text-sm">
                {filteredApplications.map((app) => (
                  <tr key={app.id} className="hover:bg-[#EEF5EA]/30 transition">
                    <td className="py-3.5 px-4 sm:px-6 font-semibold text-[#1C2B20]">
                      {app.businessName}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-[#4a5c50]">{app.applicantName}</td>
                    <td className="py-3.5 px-4 sm:px-6 text-[#4a5c50]">{app.category}</td>
                    <td className="py-3.5 px-4 sm:px-6 text-[#8b9d91]">
                      {new Date(app.submittedAt).toLocaleDateString('id-ID')}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          app.status === 'Approved'
                            ? 'bg-[#85BB45]/15 text-[#3F6900]'
                            : app.status === 'Rejected'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => router.push(`/admin/pendaftaran/${app.id}`)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#d4e0d7] hover:bg-[#EEF5EA] text-xs font-semibold text-[#1C2B20] transition"
                        >
                          <Eye size={14} /> Review
                        </button>
                        {app.status?.toLowerCase() !== 'approved' && (
                          <button
                            onClick={() => setDeleteTarget(app)}
                            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                            title="Hapus"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Konfirmasi Hapus */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl border border-[#d4e0d7] max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-[#1C2B20]">Hapus Pendaftaran Mitra?</h3>
            <p className="text-sm text-[#4a5c50] leading-relaxed">
              Apakah Anda yakin ingin menghapus log pendaftaran{' '}
              <span className="font-semibold text-[#1C2B20]">{deleteTarget.businessName}</span>{' '}
              oleh <span className="font-semibold text-[#1C2B20]">{deleteTarget.applicantName}</span>?
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-full border border-[#d4e0d7] text-xs font-semibold text-[#1C2B20] hover:bg-[#EEF5EA] transition disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition disabled:opacity-70"
              >
                {isDeleting && <Loader2 size={14} className="animate-spin" />}
                <span>Hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold transition ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle size={16} className="text-rose-600 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
