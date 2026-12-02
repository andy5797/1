import { useState } from 'react';
import { X } from 'lucide-react';

interface AddCourseModalProps {
  open: boolean;
  onClose: () => void;
  onCreateCourse: (params: {
    code: string;
    name: string;
    sks: number;
    classGroup: string;
    tutorName: string;
  }) => void;
}

export default function AddCourseModal({
  open,
  onClose,
  onCreateCourse,
}: AddCourseModalProps) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [sks, setSks] = useState(3);
  const [classGroup, setClassGroup] = useState('Kelas 101');
  const [tutorName, setTutorName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) {
      setErrorMsg('Kode dan nama mata kuliah wajib diisi.');
      return;
    }

    onCreateCourse({
      code: code.trim().toUpperCase(),
      name: name.trim(),
      sks,
      classGroup: classGroup.trim() || 'Kelas 101',
      tutorName: tutorName.trim() || 'Tim Tutor UT',
    });

    setCode('');
    setName('');
    setSks(3);
    setClassGroup('Kelas 101');
    setTutorName('');
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-course-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 id="add-course-title" className="font-display text-lg font-semibold text-slate-900">
            Tambah Mata Kuliah Tuton
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="new-code" className="text-sm font-medium text-slate-800">
                Kode Mata Kuliah
              </label>
              <input
                id="new-code"
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Contoh: ESPA4110"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono uppercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-sks" className="text-sm font-medium text-slate-800">
                Bobot SKS
              </label>
              <select
                id="new-sks"
                value={sks}
                onChange={(e) => setSks(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4EA2] focus:outline-none"
              >
                <option value={2}>2 SKS</option>
                <option value={3}>3 SKS</option>
                <option value={4}>4 SKS</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="new-name" className="text-sm font-medium text-slate-800">
              Nama Mata Kuliah
            </label>
            <input
              id="new-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Contoh: Pengantar Ekonomi Makro"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="new-class" className="text-sm font-medium text-slate-800">
                Nomor Kelas Tuton
              </label>
              <input
                id="new-class"
                type="text"
                value={classGroup}
                onChange={(e) => setClassGroup(e.target.value)}
                placeholder="Kelas 101"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-tutor" className="text-sm font-medium text-slate-800">
                Nama Tutor
              </label>
              <input
                id="new-tutor"
                type="text"
                value={tutorName}
                onChange={(e) => setTutorName(e.target.value)}
                placeholder="Contoh: Dr. Andi Pratama, M.Si."
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
              />
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="text-sm text-red-600 font-medium">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-[#0B4EA2] hover:bg-[#093E82] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Buat 8 Sesi Kelas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
