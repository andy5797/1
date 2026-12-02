import { useRef, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  FileText,
  Paperclip,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import { SessionData } from '../../types/lms';
import { countWords } from '../../utils/lmsHelpers';

interface TaskPanelProps {
  session: SessionData;
  onJumpToSession: (sessionNumber: number) => void;
  onSaveTaskDraft: (payload: {
    answerText: string;
    fileName: string | null;
    fileSizeLabel: string | null;
  }) => void;
  onSubmitTask: (payload: {
    answerText: string;
    fileName: string | null;
    fileSizeLabel: string | null;
  }) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function TaskPanel({
  session,
  onJumpToSession,
  onSaveTaskDraft,
  onSubmitTask,
}: TaskPanelProps) {
  const task = session.task;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [answerText, setAnswerText] = useState(task?.answerText || '');
  const [fileName, setFileName] = useState<string | null>(task?.fileName || null);
  const [fileSizeLabel, setFileSizeLabel] = useState<string | null>(
    task?.fileSizeLabel || null
  );
  const [isEditingSubmitted, setIsEditingSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  if (!task) {
    return (
      <div className="py-8 px-6 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
        <div className="space-y-1.5">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Tidak Ada Tugas Tutorial pada Sesi {session.sessionNumber}
          </h3>
          <p className="text-sm text-slate-600 max-w-[65ch]">
            Pada sistem Tutorial Online Universitas Terbuka, penugasan wajib (Tugas 1, 2, dan 3) hanya dibuka pada Sesi 3, Sesi 5, dan Sesi 7.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onJumpToSession(3)}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:border-[#0B4EA2] hover:text-[#0B4EA2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buka Sesi 3 (Tugas 1)
          </button>
          <button
            type="button"
            onClick={() => onJumpToSession(5)}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:border-[#0B4EA2] hover:text-[#0B4EA2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buka Sesi 5 (Tugas 2)
          </button>
          <button
            type="button"
            onClick={() => onJumpToSession(7)}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:border-[#0B4EA2] hover:text-[#0B4EA2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buka Sesi 7 (Tugas 3)
          </button>
        </div>
      </div>
    );
  }

  const isSubmitted = task.status === 'terkirim' && !isEditingSubmitted;
  const wordCount = countWords(answerText);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxBytes = task.maxFileSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      setErrorMsg(`Ukuran berkas melebihi batas maksimal ${task.maxFileSizeMb} MB.`);
      return;
    }

    setErrorMsg('');
    setFileName(file.name);
    setFileSizeLabel(formatFileSize(file.size));
  };

  const handleRemoveFile = () => {
    setFileName(null);
    setFileSizeLabel(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSaveDraft = () => {
    onSaveTaskDraft({ answerText, fileName, fileSizeLabel });
    setErrorMsg('');
    setStatusMsg('Draf jawaban tugas tersimpan.');
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerText.trim() && !fileName) {
      setErrorMsg('Tuliskan jawaban langsung atau unggah berkas PDF/DOCX sebelum mengirim tugas.');
      return;
    }
    setErrorMsg('');
    onSubmitTask({
      answerText: answerText.trim(),
      fileName,
      fileSizeLabel,
    });
    setIsEditingSubmitted(false);
    setStatusMsg('Tugas berhasil dikumpulkan.');
    setTimeout(() => setStatusMsg(''), 4000);
  };

  return (
    <div className="space-y-8">
      {/* Deskripsi & Soal Tugas */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              Tugas Tutorial {task.taskNumber} · Bobot Penilaian Tuton
            </p>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              {task.title}
            </h3>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg tabular-nums">
            <CalendarClock className="w-4 h-4 shrink-0" />
            <span>Batas: {task.deadline}</span>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <h4 className="text-xs font-semibold text-slate-700">
            Instruksi Pengerjaan
          </h4>
          <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 leading-relaxed">
            {task.instructions.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ol>
        </div>
      </section>

      {/* Bukti Terkirim atau Form Pengisian */}
      {isSubmitted ? (
        <section className="p-6 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-emerald-800">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <div>
                <h4 className="font-display text-base font-semibold">
                  Tugas Sudah Dikumpulkan
                </h4>
                <p className="text-xs text-emerald-700 tabular-nums">
                  Dikirim pada {task.submittedAt}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsEditingSubmitted(true)}
              className="px-4 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Perbarui Pengumpulan
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-emerald-200/80 text-sm">
            <div>
              <span className="block text-xs text-slate-500 mb-1">Berkas Terlampir</span>
              {task.fileName ? (
                <div className="inline-flex items-center gap-2 text-slate-900 font-medium">
                  <FileText className="w-4 h-4 text-[#0B4EA2] shrink-0" />
                  <span className="truncate">{task.fileName}</span>
                  {task.fileSizeLabel && (
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      ({task.fileSizeLabel})
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-slate-600">Tidak ada berkas (jawaban teks online)</span>
              )}
            </div>

            <div>
              <span className="block text-xs text-slate-500 mb-1">Status Penilaian</span>
              <span className="font-medium text-slate-900 tabular-nums">
                {task.score !== null
                  ? `Estimasi Nilai Mandiri: ${task.score}/100`
                  : 'Menunggu pemeriksaan Tutor'}
              </span>
            </div>
          </div>

          {task.answerText && (
            <div className="pt-3 border-t border-emerald-200/80 space-y-1.5">
              <span className="block text-xs text-slate-500">Ringkasan Jawaban Teks</span>
              <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed bg-white p-4 rounded-lg border border-emerald-200/70">
                {task.answerText}
              </p>
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-base font-semibold text-slate-900">
              Pengumpulan Jawaban Tugas {task.taskNumber}
            </h4>
            {isEditingSubmitted && (
              <button
                type="button"
                onClick={() => setIsEditingSubmitted(false)}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Batal Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Online text submission */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`task-text-${session.sessionNumber}`}
                  className="text-sm font-medium text-slate-800"
                >
                  Jawaban Teks Langsung (Online Text)
                </label>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {wordCount} kata
                </span>
              </div>
              <textarea
                id={`task-text-${session.sessionNumber}`}
                rows={7}
                value={answerText}
                onChange={(e) => {
                  setAnswerText(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Ketik atau tempelkan uraian jawaban Tugas Tutorial Anda di sini..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
              />
            </div>

            {/* File upload submission */}
            <div className="space-y-2">
              <span className="block text-sm font-medium text-slate-800">
                Unggah Berkas Jawaban (PDF, DOC, DOCX · Maks. {task.maxFileSizeMb} MB)
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileChange}
                className="hidden"
                id={`task-file-${session.sessionNumber}`}
              />

              {fileName ? (
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Paperclip className="w-4 h-4 text-[#0B4EA2] shrink-0" />
                    <span className="text-sm font-medium text-slate-900 truncate">
                      {fileName}
                    </span>
                    {fileSizeLabel && (
                      <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                        {fileSizeLabel}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Berkas</span>
                  </button>
                </div>
              ) : (
                <label
                  htmlFor={`task-file-${session.sessionNumber}`}
                  className="flex flex-col items-center justify-center gap-2 p-6 rounded-lg border border-dashed border-slate-300 bg-slate-50/50 hover:bg-slate-50 hover:border-[#0B4EA2] transition-colors cursor-pointer text-center"
                >
                  <Upload className="w-5 h-5 text-slate-500" />
                  <span className="text-sm font-medium text-slate-700">
                    Pilih berkas dari perangkat Anda
                  </span>
                  <span className="text-xs text-slate-500">
                    Format disarankan: PDF atau Word (.docx)
                  </span>
                </label>
              )}
            </div>

            {errorMsg && (
              <p role="alert" className="text-sm text-red-600 font-medium">
                {errorMsg}
              </p>
            )}

            {statusMsg && (
              <p role="status" className="text-sm text-emerald-700 font-medium">
                {statusMsg}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={handleSaveDraft}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Simpan Draf
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0B4EA2] hover:bg-[#093E82] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>Kirim Tugas</span>
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
