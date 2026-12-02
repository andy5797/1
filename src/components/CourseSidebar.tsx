import { BookOpen, CheckCircle2, Circle, FileText } from 'lucide-react';
import { Course, MainTab, StudentProfile } from '../types/lms';
import { getCourseMetrics, isSessionDone } from '../utils/lmsHelpers';

interface CourseSidebarProps {
  profile: StudentProfile;
  courses: Course[];
  selectedCourseId: string;
  selectedSessionNumber: number;
  activeTab: MainTab;
  onSelectCourse: (courseId: string) => void;
  onSelectSession: (sessionNumber: number) => void;
}

export default function CourseSidebar({
  profile,
  courses,
  selectedCourseId,
  selectedSessionNumber,
  activeTab,
  onSelectCourse,
  onSelectSession,
}: CourseSidebarProps) {
  const activeCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];

  return (
    <aside className="w-full lg:w-[272px] shrink-0 space-y-6">
      {/* Identitas Mahasiswa */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
            <img
              src="/src/assets/images/student_avatar_portrait_1796187429329.jpg"
              alt={profile.nama}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold text-slate-900 truncate">
              {profile.nama}
            </p>
            <p className="font-mono text-xs text-slate-500 tabular-nums mt-0.5">
              NIM {profile.nim}
            </p>
          </div>
        </div>
        <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-1 text-xs text-slate-600">
          <p className="truncate font-medium text-slate-700">{profile.programStudi}</p>
          <p className="truncate text-slate-500">{profile.upbjj}</p>
        </div>
      </div>

      {/* Daftar Mata Kuliah */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center justify-between px-1 mb-3">
          <h2 className="font-display text-xs font-semibold text-slate-500 tracking-wide">
            Mata Kuliah Aktif
          </h2>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {courses.length} kelas
          </span>
        </div>

        <div className="space-y-1.5">
          {courses.map((course) => {
            const metrics = getCourseMetrics(course);
            const isSelected = course.id === selectedCourseId;
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => onSelectCourse(course.id)}
                className={`w-full text-left p-3 rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4EA2] ${
                  isSelected
                    ? 'bg-[#0B4EA2]/8 text-slate-900'
                    : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-xs font-medium ${
                      isSelected ? 'text-[#0B4EA2]' : 'text-slate-500'
                    }`}
                  >
                    {course.code}
                  </span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {metrics.progressPercent}%
                  </span>
                </div>
                <p
                  className={`text-sm mt-1 truncate ${
                    isSelected ? 'font-semibold text-slate-900' : 'font-medium text-slate-800'
                  }`}
                >
                  {course.name}
                </p>
                <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      isSelected ? 'bg-[#0B4EA2]' : 'bg-slate-400'
                    }`}
                    style={{ width: `${metrics.progressPercent}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Daftar Sesi 1-8 pada mata kuliah terpilih */}
      {activeCourse && activeTab === 'sesi' && (
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 px-1 mb-3">
            <BookOpen className="w-4 h-4 text-[#0B4EA2] shrink-0" />
            <h2 className="font-display text-xs font-semibold text-slate-700 truncate">
              Sesi {activeCourse.code}
            </h2>
          </div>

          <div className="space-y-1">
            {activeCourse.sessions.map((session) => {
              const done = isSessionDone(session);
              const active = session.sessionNumber === selectedSessionNumber;
              return (
                <button
                  key={session.sessionNumber}
                  type="button"
                  onClick={() => onSelectSession(session.sessionNumber)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-left text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4EA2] ${
                    active
                      ? 'bg-[#0B4EA2] text-white font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {done ? (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-white' : 'text-emerald-600'
                        }`}
                      />
                    ) : (
                      <Circle
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-white/80' : 'text-slate-300'
                        }`}
                      />
                    )}
                    <span className="truncate tabular-nums">
                      Sesi {session.sessionNumber}
                    </span>
                  </div>

                  {session.task && (
                    <span
                      className={`inline-flex items-center gap-1 shrink-0 text-[11px] font-medium ${
                        active
                          ? 'text-white/90'
                          : session.task.status === 'terkirim'
                            ? 'text-emerald-700'
                            : 'text-amber-700'
                      }`}
                    >
                      <FileText className="w-3 h-3" />
                      <span>T{session.task.taskNumber}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
