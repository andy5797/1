export type MainTab = 'beranda' | 'sesi' | 'rekap' | 'profil';

export type SessionActivityTab = 'kehadiran' | 'diskusi' | 'tugas' | 'kuis';

export interface StudentProfile {
  nama: string;
  nim: string;
  programStudi: string;
  fakultas: string;
  semester: string;
  upbjj: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DiscussionReply {
  id: string;
  author: string;
  role: 'Mahasiswa' | 'Tutor';
  content: string;
  references?: string;
  submittedAt: string;
}

export interface TaskSubmission {
  taskNumber: 1 | 2 | 3;
  title: string;
  instructions: string[];
  deadline: string;
  maxFileSizeMb: number;
  status: 'belum' | 'draf' | 'terkirim';
  answerText: string;
  fileName: string | null;
  fileSizeLabel: string | null;
  submittedAt: string | null;
  score: number | null;
}

export interface SessionData {
  sessionNumber: number;
  title: string;
  period: string;
  learningObjectives: string[];
  initiationMaterial: {
    title: string;
    bmpModule: string;
    summary: string;
    keyPoints: string[];
    readDone: boolean;
  };
  attendance: {
    status: 'belum' | 'hadir';
    note: string;
    submittedAt: string | null;
  };
  discussion: {
    prompt: string;
    rubricHint: string;
    status: 'belum' | 'draf' | 'terkirim';
    draftText: string;
    draftRef: string;
    submittedReplies: DiscussionReply[];
    peerPosts: DiscussionReply[];
  };
  task: TaskSubmission | null;
  quiz: {
    title: string;
    questions: QuizQuestion[];
    answers: Record<string, number>;
    submitted: boolean;
    score: number | null;
    submittedAt: string | null;
  };
}

export interface Course {
  id: string;
  code: string;
  name: string;
  sks: number;
  classGroup: string;
  tutorName: string;
  activeSession: number;
  sessions: SessionData[];
}
