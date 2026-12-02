import { useState } from 'react';
import { BookOpen, CheckCircle2, Clock } from 'lucide-react';
import { SessionData } from '../../types/lms';

interface AttendancePanelProps {
  session: SessionData;
  onToggleMaterialRead: (readDone: boolean) => void;
  onSubmitAttendance: (note: string) => void;
}

export default function AttendancePanel({
  session,
  onToggleMaterialRead,
  onSubmitAttendance,
}: AttendancePanelProps) {
  const [selectedHadir, setSelectedHadir] = useState(session.attendance.status === 'hadir');
  const [note, setNote] = useState(session.attendance.note);
  const [errorMsg, setErrorMsg] = useState('');

  const isSubmitted = session.attendance.status === 'hadir';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHadir) {
      setErrorMsg('Pilih opsi "Hadir" terlebih dahulu sebelum menyimpan presensi.');
      return;
    }
    setErrorMsg('');
    onSubmitAttendance(note.trim());
  };

  return (
    <div className="space-y-8">
      {/* Materi Inisiasi & Modul BMP */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-xs text-slate-500">
              {session.initiationMaterial.bmpModule}
            </p>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              {session.initiationMaterial.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => onToggleMaterialRead(!session.initiationMaterial.readDone)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4EA2] ${
              session.initiationMaterial.readDone
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {session.initiationMaterial.readDone
                ? 'Materi Sudah Dipelajari'
                : 'Tandai Sudah Dipelajari'}
            </span>
          </button>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed max-w-[75ch]">
          {session.initiationMaterial.summary}
        </p>

        <div className="pt-2">
          <h4 className="text-xs font-semibold text-slate-500 mb-2.5">
            Poin Inti Pembelajaran
          </h4>
          <ul className="space-y-2">
            {session.initiationMaterial.keyPoints.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                <BookOpen className="w-4 h-4 text-[#0B4EA2] shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <hr className="border-slate-200" />

      {/* Formulir Pengisian Kehadiran */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Formulir Kehadiran Sesi {session.sessionNumber}
            </h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Presensi kehadiran berbobot 20% dari komponen penilaian Tutorial Online.
            </p>
          </div>

          {isSubmitted && session.attendance.submittedAt && (
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">Tercatat · {session.attendance.submittedAt}</span>
            </div>
          )}
        </div>

        {isSubmitted && (
          <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-sm text-emerald-900 space-y-1">
              <p className="font-semibold">
                Status Kehadiran: Hadir (100%)
              </p>
              <p className="text-emerald-800 text-xs tabular-nums">
                Terkirim pada {session.attendance.submittedAt}. Anda masih dapat memperbarui catatan belajar di bawah ini jika diperlukan.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2.5">
            <span className="block text-sm font-medium text-slate-800">
              Konfirmasi Kehadiran Mahasiswa
            </span>
            <label
              className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                selectedHadir
                  ? 'border-[#0B4EA2] bg-[#0B4EA2]/5'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name={`attendance-s-${session.sessionNumber}`}
                checked={selectedHadir}
                onChange={() => {
                  setSelectedHadir(true);
                  setErrorMsg('');
                }}
                className="w-4 h-4 text-[#0B4EA2] accent-[#0B4EA2]"
              />
              <div>
                <span className="block text-sm font-medium text-slate-900">
                  Hadir — Mengikuti kegiatan pembelajaran Sesi {session.sessionNumber}
                </span>
                <span className="block text-xs text-slate-500 mt-0.5">
                  Menyatakan telah mengakses ruang belajar dan mempelajari materi sesi ini.
                </span>
              </div>
            </label>
          </div>

          <div className="space-y-2">
            <label
              htmlFor={`att-note-${session.sessionNumber}`}
              className="block text-sm font-medium text-slate-800"
            >
              Catatan Belajar Sesi (Opsional)
            </label>
            <textarea
              id={`att-note-${session.sessionNumber}`}
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Tuliskan ringkasan singkat atau poin materi yang perlu didalami kembali..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-sm text-red-600 font-medium">
              {errorMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              <span>Periode aktif: {session.period}</span>
            </span>

            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#0B4EA2] hover:bg-[#093E82] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4EA2]"
            >
              {isSubmitted ? 'Perbarui Kehadiran' : 'Simpan Kehadiran'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
