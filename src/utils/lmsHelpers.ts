import { Course, SessionData } from '../types/lms';

export function formatWibNow(): string {
  const now = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const day = String(now.getDate()).padStart(2, '0');
  const month = months[now.getMonth()];
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year}, ${hours}:${minutes} WIB`;
}

export function isSessionDone(session: SessionData): boolean {
  const attDone = session.attendance.status === 'hadir';
  const discDone = session.discussion.status === 'terkirim';
  const taskDone = session.task ? session.task.status === 'terkirim' : true;
  return attDone && discDone && taskDone;
}

export interface CourseMetrics {
  attendanceDone: number;
  discussionDone: number;
  tasksDone: number;
  quizzesDone: number;
  totalItems: number;
  completedItems: number;
  progressPercent: number;
  estimatedTutonScore: number;
}

export function getCourseMetrics(course: Course): CourseMetrics {
  let attendanceDone = 0;
  let discussionDone = 0;
  let tasksDone = 0;
  let quizzesDone = 0;

  let taskScoreSum = 0;

  for (const s of course.sessions) {
    if (s.attendance.status === 'hadir') attendanceDone += 1;
    if (s.discussion.status === 'terkirim') discussionDone += 1;
    if (s.task && s.task.status === 'terkirim') {
      tasksDone += 1;
      taskScoreSum += s.task.score ?? 85;
    }
    if (s.quiz.submitted) quizzesDone += 1;
  }

  // UT Tuton core weighted progress (8 attendance + 8 discussions + 3 tasks = 19 mandatory items, plus 8 optional formatives)
  const totalItems = 19 + 8;
  const completedItems = attendanceDone + discussionDone + tasksDone + quizzesDone;
  const progressPercent = Math.round((completedItems / totalItems) * 100);

  // UT Tuton official weighting: Kehadiran 20%, Diskusi 30%, Tugas 50%
  const attPart = (attendanceDone / 8) * 100 * 0.2;
  const discPart = (discussionDone / 8) * 88 * 0.3;
  const taskPart = tasksDone > 0 ? (taskScoreSum / 3) * 0.5 : 0;
  const estimatedTutonScore = Math.round(attPart + discPart + taskPart);

  return {
    attendanceDone,
    discussionDone,
    tasksDone,
    quizzesDone,
    totalItems,
    completedItems,
    progressPercent,
    estimatedTutonScore,
  };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
