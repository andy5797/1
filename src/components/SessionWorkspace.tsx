import {
  CheckCircle2,
  ClipboardCheck,
  FileText,
  HelpCircle,
  MessageSquare,
} from 'lucide-react';
import { Course, SessionActivityTab, SessionData } from '../types/lms';
import { getCourseMetrics, isSessionDone } from '../utils/lmsHelpers';
import AttendancePanel from './session/AttendancePanel';
import DiscussionPanel from './session/DiscussionPanel';
import QuizPanel from './session/QuizPanel';
import TaskPanel from './session/TaskPanel';

interface SessionWorkspaceProps {
  course: Course;
  sessionNumber: number;
  activityTab: SessionActivityTab;
  studentName: string;
  onSelectSession: (sessionNumber: number) => void;
  onSelectActivityTab: (tab: SessionActivityTab) => void;
  onToggleMaterialRead: (courseId: string, sessionNumber: number, readDone: boolean) => void;
  onSubmitAttendance: (courseId: string, sessionNumber: number, note: string) => void;
  onSaveDiscussionDraft: (
    courseId: string,
    sessionNumber: number,
    text: string,
    ref: string
  ) => void;
  onSubmitDiscussionReply: (
    courseId: string,
    sessionNumber: number,
    text: string,
    ref: string
  ) => void;
  onDeleteDiscussionReply: (
    courseId: string,
    sessionNumber: number,
    replyId: string
  ) => void;
  onSaveTaskDraft: (
    courseId: string,
    sessionNumber: number,
    payload: { answerText: string; fileName: string | null; fileSizeLabel: string | null }
  ) => void;
  onSubmitTask: (
    courseId: string,
    sessionNumber: number,
    payload: { answerText: string; fileName: string | null; fileSizeLabel: string | null }
  ) => void;
  onSubmitQuiz: (
    courseId: string,
    sessionNumber: number,
    answers: Record<string, number>,
    score: number
  ) => void;
  onResetQuiz: (courseId: string, sessionNumber: number) => void;
}

export default function SessionWorkspace({
  course,
  sessionNumber,
  activityTab,
  studentName,
  onSelectSession,
  onSelectActivityTab,
  onToggleMaterialRead,
  onSubmitAttendance,
  onSaveDiscussionDraft,
  onSubmitDiscussionReply,
  onDeleteDiscussionReply,
  onSaveTaskDraft,
  onSubmitTask,
  onSubmitQuiz,
  onResetQuiz,
}: SessionWorkspaceProps) {
  const session: SessionData =
    course.sessions.find((s) => s.sessionNumber === sessionNumber) || course.sessions[0];
  const metrics = getCourseMetrics(course);

  const activityTabs: {
    id: SessionActivityTab;
    label: string;
    statusText: string;
    done: boolean;
    icon: typeof ClipboardCheck;
  }[] = [
    {
      id: 'kehadiran',
      label: 'Materi & Kehadiran',
      statusText: session.attendance.status === 'hadir' ? 'Hadir' : 'Belum',
      done: session.attendance.status === 'hadir',
      icon: ClipboardCheck,
    },
    {
      id: 'diskusi',
      label: 'Forum Diskusi',
      statusText:
        session.discussion.status === 'terkirim'
          ? 'Terkirim'
          : session.discussion.status === 'draf'
            ? 'Draf'
            : 'Belum',
      done: session.discussion.status === 'terkirim',
      icon: MessageSquare,
    },
    {
      id: 'tugas',
      label: session.task ? `Tugas ${session.task.taskNumber}` : 'Tugas Tutorial',
      statusText: session.task
        ? session.task.status === 'terkirim'
          ? 'Terkirim'
          : session.task.status === 'draf'
            ? 'Draf'
            : 'Wajib'
        : 'Tidak ada',
      done: session.task ? session.task.status === 'terkirim' : false,
      icon: FileText,
    },
    {
      id: 'kuis',
      label: 'Kuis Formatif',
      statusText:
        session.quiz.submitted && session.quiz.score !== null
          ? `Skor ${session.quiz.score}`
          : 'Latihan',
      done: session.quiz.submitted,
      icon: HelpCircle,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Mata Kuliah & Pemilih Sesi 1–8 */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-[#0B4EA2]">
                {course.code}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{course.sks} SKS</span>
              <span aria-hidden="true">·</span>
              <span>{course.classGroup}</span>
              <span aria-hidden="true">·</span>
              <span>Tutor: {course.tutorName}</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900 text-balance">
              {course.name}
            </h1>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <span className="block text-xs text-slate-500">Progres Pengisian Kelas</span>
            <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
              {metrics.progressPercent}%
            </span>
            <span className="block text-xs text-slate-500 tabular-nums">
              {metrics.attendanceDone}/8 hadir · {metrics.discussionDone}/8 diskusi ·{' '}
              {metrics.tasksDone}/3 tugas
            </span>
          </div>
        </div>

        {/* Pemilih Sesi 1–8 */}
        <div className="pt-2 border-t border-slate-100">
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {course.sessions.map((s) => {
              const active = s.sessionNumber === session.sessionNumber;
              const done = isSessionDone(s);
              return (
                <button
                  key={s.sessionNumber}
                  type="button"
                  onClick={() => onSelectSession(s.sessionNumber)}
                  className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-lg border text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4EA2] ${
                    active
                      ? 'bg-[#0B4EA2] border-[#0B4EA2] text-white font-semibold'
                      : done
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900 hover:bg-emerald-50'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="tabular-nums">Sesi {s.sessionNumber}</span>
                  <span
                    className={`text-[11px] mt-0.5 tabular-nums ${
                      active
                        ? 'text-white/85'
                        : s.task
                          ? 'text-amber-700 font-medium'
                          : done
                            ? 'text-emerald-700'
                            : 'text-slate-400'
                    }`}
                  >
                    {s.task ? `Tugas ${s.task.taskNumber}` : done ? 'Selesai' : 'Terbuka'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ruang Kerja Sesi Aktif */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Info Sesi */}
        <div className="p-6 border-b border-slate-200 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-[#0B4EA2] tabular-nums">
              Sesi {session.sessionNumber} dari 8
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{session.period}</span>
            {isSessionDone(session) && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Aktivitas Wajib Lengkap</span>
                </span>
              </>
            )}
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900 text-balance">
            {session.title}
          </h2>
        </div>

        {/* Sub-navigasi Aktivitas */}
        <div className="border-b border-slate-200 bg-slate-50/70 px-4 sm:px-6 overflow-x-auto">
          <div className="flex items-center gap-1 sm:gap-2 py-2 min-w-max">
            {activityTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activityTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectActivityTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4EA2] ${
                    active
                      ? 'bg-white text-[#0B4EA2] border border-slate-200 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      tab.done
                        ? 'text-emerald-700'
                        : active
                          ? 'text-[#0B4EA2]'
                          : 'text-slate-400'
                    }`}
                  >
                    ({tab.statusText})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Konten Panel Pengisian */}
        <div className="p-6" key={`${course.id}-s${session.sessionNumber}-${activityTab}`}>
          {activityTab === 'kehadiran' && (
            <AttendancePanel
              session={session}
              onToggleMaterialRead={(readDone) =>
                onToggleMaterialRead(course.id, session.sessionNumber, readDone)
              }
              onSubmitAttendance={(note) =>
                onSubmitAttendance(course.id, session.sessionNumber, note)
              }
            />
          )}

          {activityTab === 'diskusi' && (
            <DiscussionPanel
              session={session}
              studentName={studentName}
              onSaveDraft={(text, ref) =>
                onSaveDiscussionDraft(course.id, session.sessionNumber, text, ref)
              }
              onSubmitReply={(text, ref) =>
                onSubmitDiscussionReply(course.id, session.sessionNumber, text, ref)
              }
              onDeleteReply={(replyId) =>
                onDeleteDiscussionReply(course.id, session.sessionNumber, replyId)
              }
            />
          )}

          {activityTab === 'tugas' && (
            <TaskPanel
              session={session}
              onJumpToSession={onSelectSession}
              onSaveTaskDraft={(payload) =>
                onSaveTaskDraft(course.id, session.sessionNumber, payload)
              }
              onSubmitTask={(payload) =>
                onSubmitTask(course.id, session.sessionNumber, payload)
              }
            />
          )}

          {activityTab === 'kuis' && (
            <QuizPanel
              session={session}
              onSubmitQuiz={(answers, score) =>
                onSubmitQuiz(course.id, session.sessionNumber, answers, score)
              }
              onResetQuiz={() => onResetQuiz(course.id, session.sessionNumber)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
