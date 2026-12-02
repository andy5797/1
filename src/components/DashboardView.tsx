import { useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  MessageSquare,
} from 'lucide-react';
import { Course, SessionActivityTab, StudentProfile } from '../types/lms';
import { getCourseMetrics } from '../utils/lmsHelpers';

interface DashboardViewProps {
  profile: StudentProfile;
  courses: Course[];
  onOpenSessionActivity: (
    courseId: string,
    sessionNumber: number,
    tab: SessionActivityTab
  ) => void;
}

interface PendingActionItem {
  id: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  sessionNumber: number;
  type: 'kehadiran' | 'diskusi' | 'tugas';
  label: string;
  detail: string;
  priorityScore: number;
}

export default function DashboardView({
  profile,
  courses,
  onOpenSessionActivity,
}: DashboardViewProps) {
  const [filterType, setFilterType] = useState<'semua' | 'tugas' | 'diskusi' | 'kehadiran'>(
    'semua'
  );

  // Aggregate KPI totals
  let totalAttendance = 0;
  let totalAttendanceMax = courses.length * 8;
  let totalDiscussion = 0;
  let totalDiscussionMax = courses.length * 8;
  let totalTasks = 0;
  let totalTasksMax = courses.length * 3;

  const pendingItems: PendingActionItem[] = [];

  for (const course of courses) {
    const m = getCourseMetrics(course);
    totalAttendance += m.attendanceDone;
    totalDiscussion += m.discussionDone;
    totalTasks += m.tasksDone;

    for (const s of course.sessions) {
      // Surface pending items up to activeSession + 1 so the list stays focused and actionable
      if (s.sessionNumber <= Math.max(course.activeSession + 1, 3)) {
        if (s.task && s.task.status !== 'terkirim') {
          pendingItems.push({
            id: `${course.id}-s${s.sessionNumber}-task`,
            courseId: course.id,
            courseCode: course.code,
            courseName: course.name,
            sessionNumber: s.sessionNumber,
            type: 'tugas',
            label: s.task.title,
            detail: `Batas ${s.task.deadline}`,
            priorityScore: 1,
          });
        }
        if (s.attendance.status !== 'hadir') {
          pendingItems.push({
            id: `${course.id}-s${s.sessionNumber}-att`,
            courseId: course.id,
            courseCode: course.code,
            courseName: course.name,
            sessionNumber: s.sessionNumber,
            type: 'kehadiran',
            label: `Presensi Kehadiran Sesi ${s.sessionNumber}`,
            detail: s.period,
            priorityScore: 2,
          });
        }
        if (s.discussion.status !== 'terkirim') {
          pendingItems.push({
            id: `${course.id}-s${s.sessionNumber}-disc`,
            courseId: course.id,
            courseCode: course.code,
            courseName: course.name,
            sessionNumber: s.sessionNumber,
            type: 'diskusi',
            label: `Forum Diskusi Sesi ${s.sessionNumber}: ${s.title}`,
            detail: s.discussion.status === 'draf' ? 'Draf tersimpan' : s.period,
            priorityScore: 3,
          });
        }
      }
    }
  }

  pendingItems.sort((a, b) => a.priorityScore - b.priorityScore || a.sessionNumber - b.sessionNumber);

  const filteredPending = pendingItems.filter((item) =>
    filterType === 'semua' ? true : item.type === filterType
  );

  const primaryCourse = courses[0];

  return (
    <div className="space-y-8">
      {/* Hero Banner Split (2-column balanced stretch) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-slate-500">
              {profile.semester} · {profile.upbjj}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance leading-tight">
              Selamat Datang di Portal Pengisian Tuton, {profile.nama.split(' ')[0]}
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-[60ch]">
              Kelola presensi kehadiran, tanggapan forum diskusi, pengumpulan tugas tutorial, dan latihan kuis formatif untuk seluruh mata kuliah aktif Anda dalam satu ruang kerja.
            </p>
          </div>

          {primaryCourse && (
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() =>
                  onOpenSessionActivity(
                    primaryCourse.id,
                    primaryCourse.activeSession,
                    'kehadiran'
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0B4EA2] hover:bg-[#093E82] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  Lanjutkan {primaryCourse.code} Sesi {primaryCourse.activeSession}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <span className="text-xs text-slate-500">
                {pendingItems.length} aktivitas menunggu pengisian
              </span>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-full bg-slate-100">
          <img
            src="/src/assets/images/campus_study_banner_1796187429250.jpg"
            alt="Ruang belajar mahasiswa universitas"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* 4-Column KPI Strip directly below hero */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <span className="block text-xs font-medium text-slate-500">
            Mata Kuliah Aktif
          </span>
          <span className="block font-display text-2xl font-bold text-slate-900 tabular-nums mt-1.5">
            {courses.length} Kelas
          </span>
          <span className="block text-xs text-slate-500 tabular-nums mt-1">
            Total {courses.reduce((acc, c) => acc + c.sks, 0)} SKS berjalan
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <span className="block text-xs font-medium text-slate-500">
            Kehadiran Terisi
          </span>
          <span className="block font-display text-2xl font-bold text-slate-900 tabular-nums mt-1.5">
            {totalAttendance}/{totalAttendanceMax}
          </span>
          <span className="block text-xs text-slate-500 mt-1">
            Bobot penilaian 20%
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <span className="block text-xs font-medium text-slate-500">
            Diskusi Terkirim
          </span>
          <span className="block font-display text-2xl font-bold text-slate-900 tabular-nums mt-1.5">
            {totalDiscussion}/{totalDiscussionMax}
          </span>
          <span className="block text-xs text-slate-500 mt-1">
            Bobot penilaian 30%
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <span className="block text-xs font-medium text-slate-500">
            Tugas Tutorial
          </span>
          <span className="block font-display text-2xl font-bold text-slate-900 tabular-nums mt-1.5">
            {totalTasks}/{totalTasksMax}
          </span>
          <span className="block text-xs text-slate-500 mt-1">
            Bobot penilaian 50%
          </span>
        </div>
      </section>

      {/* Daftar Pengisian Prioritas */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Agenda Pengisian Terdekat
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Klik aktivitas di bawah untuk langsung membuka formulir pengisian sesi.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'semua', label: 'Semua' },
                { id: 'tugas', label: 'Tugas' },
                { id: 'kehadiran', label: 'Kehadiran' },
                { id: 'diskusi', label: 'Diskusi' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterType === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredPending.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <p className="font-display text-sm font-semibold text-slate-900">
              Seluruh aktivitas pada kategori ini telah terisi
            </p>
            <p className="text-xs text-slate-500">
              Anda dapat memilih mata kuliah untuk meninjau sesi berikutnya.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredPending.slice(0, 8).map((item) => {
              const Icon =
                item.type === 'tugas'
                  ? FileText
                  : item.type === 'kehadiran'
                    ? ClipboardCheck
                    : MessageSquare;

              return (
                <div
                  key={item.id}
                  className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <Icon
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        item.type === 'tugas' ? 'text-amber-600' : 'text-[#0B4EA2]'
                      }`}
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-700">
                          {item.courseCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.courseName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">Sesi {item.sessionNumber}</span>
                      </div>
                      <p className="text-sm font-medium text-slate-900 truncate max-w-xl">
                        {item.label}
                      </p>
                      <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                        <CalendarClock className="w-3.5 h-3.5" />
                        <span>{item.detail}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenSessionActivity(item.courseId, item.sessionNumber, item.type)
                    }
                    className="px-4 py-2 text-xs font-medium text-[#0B4EA2] bg-[#0B4EA2]/8 hover:bg-[#0B4EA2] hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Isi Sekarang
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Ringkasan Kelas Mata Kuliah */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Daftar Mata Kuliah Semester Ini
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {courses.length} kelas aktif
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map((course) => {
            const m = getCourseMetrics(course);
            return (
              <div
                key={course.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-[#0B4EA2]">
                      {course.code} · {course.sks} SKS · {course.classGroup}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {m.progressPercent}%
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    {course.name}
                  </h3>
                  <p className="text-xs text-slate-500">Tutor: {course.tutorName}</p>
                </div>

                <div className="space-y-3">
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0B4EA2] transition-all duration-200"
                      style={{ width: `${m.progressPercent}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 tabular-nums">
                    <span>
                      Hadir {m.attendanceDone}/8 · Diskusi {m.discussionDone}/8 · Tugas{' '}
                      {m.tasksDone}/3
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenSessionActivity(
                          course.id,
                          course.activeSession,
                          'kehadiran'
                        )
                      }
                      className="inline-flex items-center gap-1 font-semibold text-[#0B4EA2] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Buka Ruang Sesi</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
