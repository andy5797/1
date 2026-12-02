import { useState } from 'react';
import { CheckCircle2, Download, RotateCcw } from 'lucide-react';
import { Course, StudentProfile } from '../types/lms';

interface ProfileViewProps {
  profile: StudentProfile;
  courses: Course[];
  onSaveProfile: (updated: StudentProfile) => void;
  onResetAllData: () => void;
}

export default function ProfileView({
  profile,
  courses,
  onSaveProfile,
  onResetAllData,
}: ProfileViewProps) {
  const [form, setForm] = useState<StudentProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      nama: form.nama.trim() || profile.nama,
      nim: form.nim.trim() || profile.nim,
      programStudi: form.programStudi.trim() || profile.programStudi,
      fakultas: form.fakultas.trim() || profile.fakultas,
      semester: form.semester.trim() || profile.semester,
      upbjj: form.upbjj.trim() || profile.upbjj,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      courses,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `cadangan-tuton-${profile.nim}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Profil Mahasiswa &amp; Pengelolaan Data
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Sesuaikan identitas mahasiswa dan kelola penyimpanan lokal seluruh aktivitas pengisian Anda.
        </p>
      </div>

      {/* Form Identitas Mahasiswa */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Identitas Akademik
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="prof-nama" className="text-sm font-medium text-slate-800">
                Nama Lengkap
              </label>
              <input
                id="prof-nama"
                type="text"
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-nim" className="text-sm font-medium text-slate-800">
                Nomor Induk Mahasiswa (NIM)
              </label>
              <input
                id="prof-nim"
                type="text"
                value={form.nim}
                onChange={(e) => setForm({ ...form, nim: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-prodi" className="text-sm font-medium text-slate-800">
                Program Studi
              </label>
              <input
                id="prof-prodi"
                type="text"
                value={form.programStudi}
                onChange={(e) => setForm({ ...form, programStudi: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-upbjj" className="text-sm font-medium text-slate-800">
                UT Daerah (UPBJJ)
              </label>
              <input
                id="prof-upbjj"
                type="text"
                value={form.upbjj}
                onChange={(e) => setForm({ ...form, upbjj: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-sem" className="text-sm font-medium text-slate-800">
              Masa Registrasi / Semester
            </label>
            <input
              id="prof-sem"
              type="text"
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            {savedNotice ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                <span>Profil mahasiswa berhasil diperbarui.</span>
              </span>
            ) : (
              <span className="text-xs text-slate-500">
                Perubahan otomatis tersimpan di peramban Anda.
              </span>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#0B4EA2] hover:bg-[#093E82] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </section>

      {/* Cadangan & Reset Data */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Cadangan &amp; Atur Ulang Data
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Unduh salinan lengkap seluruh jawaban diskusi, tugas, dan presensi atau kembalikan ke kondisi awal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Ekspor Cadangan JSON</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>Reset ke Data Awal</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ya, Hapus &amp; Reset Semua
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
