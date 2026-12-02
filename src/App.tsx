import { useEffect, useState } from 'react';
import AddCourseModal from './components/AddCourseModal';
import CourseSidebar from './components/CourseSidebar';
import DashboardView from './components/DashboardView';
import HeaderBar from './components/HeaderBar';
import ProfileView from './components/ProfileView';
import RecapView from './components/RecapView';
import SessionWorkspace from './components/SessionWorkspace';
import {
  createCourseObject,
  DEFAULT_STUDENT_PROFILE,
  INITIAL_COURSES,
} from './data/utCourses';
import {
  Course,
  MainTab,
  SessionActivityTab,
  SessionData,
  StudentProfile,
} from './types/lms';
import { formatWibNow } from './utils/lmsHelpers';

const STORAGE_PROFILE_KEY = 'tuton_lms_profile_v1';
const STORAGE_COURSES_KEY = 'tuton_lms_courses_v1';

function loadInitialProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (!raw) return DEFAULT_STUDENT_PROFILE;
    return { ...DEFAULT_STUDENT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STUDENT_PROFILE;
  }
}

function loadInitialCourses(): Course[] {
  try {
    const raw = localStorage.getItem(STORAGE_COURSES_KEY);
    if (!raw) return INITIAL_COURSES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_COURSES;
  } catch {
    return INITIAL_COURSES;
  }
}

export default function App() {
  const [profile, setProfile] = useState<StudentProfile>(loadInitialProfile);
  const [courses, setCourses] = useState<Course[]>(loadInitialCourses);
  const [activeTab, setActiveTab] = useState<MainTab>('beranda');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    () => loadInitialCourses()[0]?.id || 'ekma4116'
  );
  const [selectedSessionNumber, setSelectedSessionNumber] = useState<number>(3);
  const [activityTab, setActivityTab] = useState<SessionActivityTab>('kehadiran');
  const [addCourseOpen, setAddCourseOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota issues
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COURSES_KEY, JSON.stringify(courses));
    } catch {
      // Ignore storage quota issues
    }
  }, [courses]);

  const activeCourse =
    courses.find((c) => c.id === selectedCourseId) || courses[0];

  const updateSession = (
    courseId: string,
    sessionNumber: number,
    updater: (session: SessionData) => SessionData
  ) => {
    setCourses((prev) =>
      prev.map((course) => {
        if (course.id !== courseId) return course;
        return {
          ...course,
          sessions: course.sessions.map((s) =>
            s.sessionNumber === sessionNumber ? updater(s) : s
          ),
        };
      })
    );
  };

  const handleOpenSessionActivity = (
    courseId: string,
    sessionNumber: number,
    tab: SessionActivityTab
  ) => {
    setSelectedCourseId(courseId);
    setSelectedSessionNumber(sessionNumber);
    setActivityTab(tab);
    setActiveTab('sesi');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCourseFromSidebar = (courseId: string) => {
    const found = courses.find((c) => c.id === courseId);
    setSelectedCourseId(courseId);
    if (found) {
      setSelectedSessionNumber(found.activeSession);
    }
    setActiveTab('sesi');
    setMobileMenuOpen(false);
  };

  const handleToggleMaterialRead = (
    courseId: string,
    sessionNumber: number,
    readDone: boolean
  ) => {
    updateSession(courseId, sessionNumber, (s) => ({
      ...s,
      initiationMaterial: { ...s.initiationMaterial, readDone },
    }));
  };

  const handleSubmitAttendance = (
    courseId: string,
    sessionNumber: number,
    note: string
  ) => {
    const timestamp = formatWibNow();
    updateSession(courseId, sessionNumber, (s) => ({
      ...s,
      initiationMaterial: { ...s.initiationMaterial, readDone: true },
      attendance: {
        status: 'hadir',
        note,
        submittedAt: timestamp,
      },
    }));
  };

  const handleSaveDiscussionDraft = (
    courseId: string,
    sessionNumber: number,
    text: string,
    ref: string
  ) => {
    updateSession(courseId, sessionNumber, (s) => ({
      ...s,
      discussion: {
        ...s.discussion,
        status: s.discussion.submittedReplies.length > 0 ? 'terkirim' : 'draf',
        draftText: text,
        draftRef: ref,
      },
    }));
  };

  const handleSubmitDiscussionReply = (
    courseId: string,
    sessionNumber: number,
    text: string,
    ref: string
  ) => {
    const timestamp = formatWibNow();
    updateSession(courseId, sessionNumber, (s) => ({
      ...s,
      discussion: {
        ...s.discussion,
        status: 'terkirim',
        draftText: '',
        draftRef: '',
        submittedReplies: [
          ...s.discussion.submittedReplies,
          {
            id: `reply-${Date.now()}`,
            author: profile.nama,
            role: 'Mahasiswa',
            content: text,
            references: ref || undefined,
            submittedAt: timestamp,
          },
        ],
      },
    }));
  };

  const handleDeleteDiscussionReply = (
    courseId: string,
    sessionNumber: number,
    replyId: string
  ) => {
    updateSession(courseId, sessionNumber, (s) => {
      const remaining = s.discussion.submittedReplies.filter(
        (r) => r.id !== replyId
      );
      return {
        ...s,
        discussion: {
          ...s.discussion,
          submittedReplies: remaining,
          status:
            remaining.length > 0
              ? 'terkirim'
              : s.discussion.draftText.trim()
                ? 'draf'
                : 'belum',
        },
      };
    });
  };

  const handleSaveTaskDraft = (
    courseId: string,
    sessionNumber: number,
    payload: {
      answerText: string;
      fileName: string | null;
      fileSizeLabel: string | null;
    }
  ) => {
    updateSession(courseId, sessionNumber, (s) => {
      if (!s.task) return s;
      return {
        ...s,
        task: {
          ...s.task,
          status: s.task.status === 'terkirim' ? 'terkirim' : 'draf',
          answerText: payload.answerText,
          fileName: payload.fileName,
          fileSizeLabel: payload.fileSizeLabel,
        },
      };
    });
  };

  const handleSubmitTask = (
    courseId: string,
    sessionNumber: number,
    payload: {
      answerText: string;
      fileName: string | null;
      fileSizeLabel: string | null;
    }
  ) => {
    const timestamp = formatWibNow();
    updateSession(courseId, sessionNumber, (s) => {
      if (!s.task) return s;
      return {
        ...s,
        task: {
          ...s.task,
          status: 'terkirim',
          answerText: payload.answerText,
          fileName: payload.fileName,
          fileSizeLabel: payload.fileSizeLabel,
          submittedAt: timestamp,
          score: s.task.score ?? 88,
        },
      };
    });
  };

  const handleSubmitQuiz = (
    courseId: string,
    sessionNumber: number,
    answers: Record<string, number>,
    score: number
  ) => {
    const timestamp = formatWibNow();
    updateSession(courseId, sessionNumber, (s) => ({
      ...s,
      quiz: {
        ...s.quiz,
        answers,
        submitted: true,
        score,
        submittedAt: timestamp,
      },
    }));
  };

  const handleResetQuiz = (courseId: string, sessionNumber: number) => {
    updateSession(courseId, sessionNumber, (s) => ({
      ...s,
      quiz: {
        ...s.quiz,
        answers: {},
        submitted: false,
        score: null,
        submittedAt: null,
      },
    }));
  };

  const handleCreateCourse = (params: {
    code: string;
    name: string;
    sks: number;
    classGroup: string;
    tutorName: string;
  }) => {
    const newCourse = createCourseObject(params);
    setCourses((prev) => [...prev, newCourse]);
    setSelectedCourseId(newCourse.id);
    setSelectedSessionNumber(1);
    setActivityTab('kehadiran');
    setActiveTab('sesi');
  };

  const handleResetAllData = () => {
    setProfile(DEFAULT_STUDENT_PROFILE);
    setCourses(INITIAL_COURSES);
    setSelectedCourseId(INITIAL_COURSES[0].id);
    setSelectedSessionNumber(INITIAL_COURSES[0].activeSession);
    setActivityTab('kehadiran');
    localStorage.removeItem(STORAGE_PROFILE_KEY);
    localStorage.removeItem(STORAGE_COURSES_KEY);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-slate-900">
      <HeaderBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setMobileMenuOpen(false);
        }}
        onOpenAddCourse={() => setAddCourseOpen(true)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Sidebar: always visible on lg+, toggleable on mobile */}
        <div className={`${mobileMenuOpen ? 'block' : 'hidden'} lg:block`}>
          <CourseSidebar
            profile={profile}
            courses={courses}
            selectedCourseId={selectedCourseId}
            selectedSessionNumber={selectedSessionNumber}
            activeTab={activeTab}
            onSelectCourse={handleSelectCourseFromSidebar}
            onSelectSession={(num) => {
              setSelectedSessionNumber(num);
              setMobileMenuOpen(false);
            }}
          />
        </div>

        {/* Main Viewport */}
        <main className="flex-1 min-w-0">
          {activeTab === 'beranda' && (
            <DashboardView
              profile={profile}
              courses={courses}
              onOpenSessionActivity={handleOpenSessionActivity}
            />
          )}

          {activeTab === 'sesi' && activeCourse && (
            <SessionWorkspace
              course={activeCourse}
              sessionNumber={selectedSessionNumber}
              activityTab={activityTab}
              studentName={profile.nama}
              onSelectSession={setSelectedSessionNumber}
              onSelectActivityTab={setActivityTab}
              onToggleMaterialRead={handleToggleMaterialRead}
              onSubmitAttendance={handleSubmitAttendance}
              onSaveDiscussionDraft={handleSaveDiscussionDraft}
              onSubmitDiscussionReply={handleSubmitDiscussionReply}
              onDeleteDiscussionReply={handleDeleteDiscussionReply}
              onSaveTaskDraft={handleSaveTaskDraft}
              onSubmitTask={handleSubmitTask}
              onSubmitQuiz={handleSubmitQuiz}
              onResetQuiz={handleResetQuiz}
            />
          )}

          {activeTab === 'rekap' && (
            <RecapView
              courses={courses}
              selectedCourseId={selectedCourseId}
              onSelectCourse={setSelectedCourseId}
              onJumpToSession={handleOpenSessionActivity}
            />
          )}

          {activeTab === 'profil' && (
            <ProfileView
              profile={profile}
              courses={courses}
              onSaveProfile={setProfile}
              onResetAllData={handleResetAllData}
            />
          )}
        </main>
      </div>

      <footer className="border-t border-slate-200 bg-white py-5 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            Tuton LMS · Portal Simulasi Pengisian Pembelajaran Jarak Jauh
          </span>
          <span className="tabular-nums">
            {profile.semester} · Tersimpan otomatis di peramban
          </span>
        </div>
      </footer>

      <AddCourseModal
        open={addCourseOpen}
        onClose={() => setAddCourseOpen(false)}
        onCreateCourse={handleCreateCourse}
      />
    </div>
  );
}
