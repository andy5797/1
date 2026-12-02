import { useState } from 'react';
import { CheckCircle2, Circle, Download, FileEdit } from 'lucide-react';
import { Course, SessionActivityTab } from '../types/lms';
import { getCourseMetrics } from '../utils/lmsHelpers';

interface RecapViewProps {
  courses: Course[];
  selectedCourseId: string;
  onSelectCourse: (courseId: string) => void;
  onJumpToSession: (
    courseId: string,
    sessionNumber: number,
    tab: SessionActivityTab
  ) => void;
}

export default function RecapView({
  courses,
  selectedCourseId,
  onSelectCourse,
  onJumpToSession,
}: RecapViewProps) {
  const [filterCourseId, setFilterCourseId] = useState<string>(selectedCourseId);
  const inspectedCourse =
    courses.find((c) => c.id === filterCourseId) || courses[0];

  const handleDownloadCsv = () => {
    const header = [
      'Kode Matkul',
      'Nama Mata Kuliah',
      'SKS',
      'Sesi',
      'Kehadiran',
      'Forum Diskusi',
      'Tugas Tutorial',
      'Skor Kuis Formatif',
    ];
    const rows: string[][] = [header];

    for (const course of courses) {
      for (const s of course.sessions) {
        rows.push([
          course.code,
          `"${course.name.replace(/"/g, '""')}"`,
          String(course.sks),
          `Sesi ${s.sessionNumber}`,
          s.attendance.status === 'hadir' ? 'Hadir' : 'Belum',
          s.discussion.status === 'terkirim'
            ? 'Terkirim'
            : s.discussion.status === 'draf'
              ? 'Draf'
              : 'Belum',
          s.task
            ? `Tugas ${s.task.taskNumber}: ${s.task.status}`
            : 'Tidak ada',
          s.quiz.submitted && s.quiz.score !== null ? String(s.quiz.score) : '-',
        ]);
      }
    }

    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'rekap-pengisian-tuton-ut.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Rekapitulasi Pengisian &amp; Estimasi Nilai Tuton
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Ringkasan keterisian seluruh komponen penilaian Tuton (Kehadiran 20%, Diskusi 30%, Tugas 50%).
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Unduh Rekap CSV</span>
        </button>
      </div>

      {/* Ringkasan Seluruh Mata Kuliah */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Ringkasan Per Mata Kuliah
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Kode &amp; Mata Kuliah</th>
                <th className="py-3 px-4 text-right">SKS</th>
                <th className="py-3 px-4 text-right">Kehadiran</th>
                <th className="py-3 px-4 text-right">Diskusi</th>
                <th className="py-3 px-4 text-right">Tugas</th>
                <th className="py-3 px-4 text-right">Kuis</th>
                <th className="py-3 px-6 text-right">Estimasi Tuton</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {courses.map((course) => {
                const m = getCourseMetrics(course);
                return (
                  <tr
                    key={course.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-6">
                      <button
                        type="button"
                        onClick={() => {
                          setFilterCourseId(course.id);
                          onSelectCourse(course.id);
                        }}
                        className="text-left group cursor-pointer"
                      >
                        <span className="font-mono text-xs text-[#0B4EA2] font-semibold block">
                          {course.code}
                        </span>
                        <span className="font-medium text-slate-900 group-hover:underline">
                          {course.name}
                        </span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600">
                      {course.sks}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                      {m.attendanceDone}/8
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                      {m.discussionDone}/8
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                      {m.tasksDone}/3
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600">
                      {m.quizzesDone}/8
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono font-semibold tabular-nums text-[#0B4EA2]">
                      {m.estimatedTutonScore}/100
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Matriks Rinci Sesi 1–8 per Mata Kuliah */}
      {inspectedCourse && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Matriks Pengisian Sesi 1–8
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Klik status aktivitas untuk langsung menuju formulir sesi terkait.
              </p>
            </div>

            <select
              aria-label="Pilih mata kuliah untuk matriks sesi"
              value={inspectedCourse.id}
              onChange={(e) => setFilterCourseId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#0B4EA2] focus:outline-none"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-6">Sesi &amp; Topik</th>
                  <th className="py-3 px-4">Kehadiran</th>
                  <th className="py-3 px-4">Diskusi</th>
                  <th className="py-3 px-4">Tugas Tutorial</th>
                  <th className="py-3 px-6 text-right">Kuis Formatif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {inspectedCourse.sessions.map((s) => (
                  <tr key={s.sessionNumber} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-6 max-w-xs">
                      <span className="font-mono text-xs text-slate-500 block tabular-nums">
                        Sesi {s.sessionNumber} · {s.period}
                      </span>
                      <span className="font-medium text-slate-900 line-clamp-1">
                        {s.title}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          onJumpToSession(
                            inspectedCourse.id,
                            s.sessionNumber,
                            'kehadiran'
                          )
                        }
                        className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer hover:underline ${
                          s.attendance.status === 'hadir'
                            ? 'text-emerald-700'
                            : 'text-slate-500'
                        }`}
                      >
                        {s.attendance.status === 'hadir' ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 shrink-0 text-slate-300" />
                        )}
                        <span>
                          {s.attendance.status === 'hadir' ? 'Hadir' : 'Belum diisi'}
                        </span>
                      </button>
                    </td>

                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          onJumpToSession(
                            inspectedCourse.id,
                            s.sessionNumber,
                            'diskusi'
                          )
                        }
                        className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer hover:underline ${
                          s.discussion.status === 'terkirim'
                            ? 'text-emerald-700'
                            : s.discussion.status === 'draf'
                              ? 'text-amber-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {s.discussion.status === 'terkirim' ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : s.discussion.status === 'draf' ? (
                          <FileEdit className="w-4 h-4 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 shrink-0 text-slate-300" />
                        )}
                        <span>
                          {s.discussion.status === 'terkirim'
                            ? 'Terkirim'
                            : s.discussion.status === 'draf'
                              ? 'Draf'
                              : 'Belum diisi'}
                        </span>
                      </button>
                    </td>

                    <td className="py-3.5 px-4">
                      {s.task ? (
                        <button
                          type="button"
                          onClick={() =>
                            onJumpToSession(
                              inspectedCourse.id,
                              s.sessionNumber,
                              'tugas'
                            )
                          }
                          className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer hover:underline ${
                            s.task.status === 'terkirim'
                              ? 'text-emerald-700'
                              : s.task.status === 'draf'
                                ? 'text-amber-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {s.task.status === 'terkirim' ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 shrink-0 text-amber-500" />
                          )}
                          <span>
                            Tugas {s.task.taskNumber} (
                            {s.task.status === 'terkirim'
                              ? 'Terkirim'
                              : s.task.status === 'draf'
                                ? 'Draf'
                                : 'Wajib'}
                            )
                          </span>
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>

                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onJumpToSession(
                            inspectedCourse.id,
                            s.sessionNumber,
                            'kuis'
                          )
                        }
                        className={`text-xs font-mono tabular-nums cursor-pointer hover:underline ${
                          s.quiz.submitted && s.quiz.score !== null
                            ? 'font-semibold text-[#0B4EA2]'
                            : 'text-slate-500'
                        }`}
                      >
                        {s.quiz.submitted && s.quiz.score !== null
                          ? `${s.quiz.score}/100`
                          : 'Belum dikerjakan'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
