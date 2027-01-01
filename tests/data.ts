import type {
  Account,
  Attempt,
  AttemptResult,
  Course,
  Gradebook,
  Lab,
  LabReview,
  Question,
  SubjectAccess,
  SubjectCard,
  Test,
} from 'lms-client';

/*
 * Ответы сервера для тестов. Типы взяты из lms-client: когда контракт изменится, проверка типов покажет,
 * какие тесты нужно поправить.
 */

const DAY = 24 * 60 * 60 * 1000;
export const inDays = (days: number) => new Date(Date.now() + days * DAY).toISOString();

export const subjectCard: SubjectCard = {
  id: 1,
  title: 'Базы данных',
  description: null,
  subjectType: 'STANDARD',
  assessmentType: 'EXAM',
  published: true,
  groupCount: 1,
  lectureCount: 1,
  testCount: 1,
  grade: null,
};

export const course = (change: Partial<Course> = {}): Course => ({
  id: 1,
  title: 'Базы данных',
  description: null,
  subjectType: 'STANDARD',
  assessmentType: 'EXAM',
  grade: null,
  sections: [
    {
      id: 1,
      title: 'Основы',
      hidden: false,
      items: [
        {
          id: 1,
          title: 'Индексы',
          hidden: false,
          lecture: { id: 3, dateAdded: inDays(-1), files: [{ id: 31, name: 'indexes.pdf' }] },
          test: null,
          lab: null,
        },
        {
          id: 2,
          title: 'Запросы',
          hidden: true,
          lecture: null,
          test: null,
          lab: { id: 5, deadline: null, mandatory: true, maxScore: 10, score: null, state: 'NOT_SUBMITTED' },
        },
      ],
    },
  ],
  ...change,
});

export const version = (number: number, change: Partial<Lab['versions'][number]> = {}): Lab['versions'][number] => ({
  id: number,
  number,
  submissionTime: inDays(-1),
  late: false,
  score: null,
  teacherComment: null,
  files: [{ id: number, name: `solution-${number}.pdf` }],
  ...change,
});

export const lab = (change: Partial<Lab> = {}): Lab => ({
  id: 5,
  title: 'Запросы',
  subjectId: 1,
  subjectTitle: 'Базы данных',
  description: 'Напишите запросы.',
  attachments: [],
  accept: '.pdf,.docx,.zip',
  deadline: null,
  mandatory: true,
  maxScore: 10,
  hidden: false,
  score: null,
  canSubmit: true,
  versions: [],
  ...change,
});

export const test = (change: Partial<Test> = {}): Test => ({
  id: 7,
  title: 'Нормальные формы',
  subjectId: 1,
  subjectTitle: 'Базы данных',
  hidden: false,
  deadline: null,
  timeLimitMinutes: null,
  maxAttempts: null,
  attemptsUsed: 0,
  canTake: true,
  hasActiveAttempt: false,
  results: [],
  ...change,
});

const question = (answerId: number, change: Partial<Question>): Question => ({
  answerId,
  type: 'SINGLE',
  text: `Вопрос ${answerId}`,
  points: 1,
  fragments: [],
  items: [],
  options: [],
  saved: { answerId, selectedOptionIds: [], pairs: {}, gaps: [], text: null },
  ...change,
});

export const attempt = (change: Partial<Attempt> = {}): Attempt => ({
  id: 70,
  testId: 7,
  title: 'Нормальные формы',
  secondsLeft: null,
  questions: [
    question(1, {
      options: [
        { id: 'a', text: 'Первая' },
        { id: 'b', text: 'Вторая' },
      ],
    }),
    question(2, { type: 'SHORT_ANSWER' }),
  ],
  ...change,
});

export const result: AttemptResult = {
  id: 70,
  testId: 7,
  testTitle: 'Нормальные формы',
  subjectId: 1,
  score: 1.5,
  finishedAt: inDays(0),
};

export const labReview = (...versions: Lab['versions']): LabReview => ({
  id: 5,
  title: 'Запросы',
  subjectId: 1,
  subjectTitle: 'Базы данных',
  maxScore: 10,
  requirements: [],
  submissions: [{ id: 50, studentName: 'Петров Пётр', groupName: 'ПРИ-123', draft: null, versions }],
});

export const gradebook = (change: Partial<Gradebook['students'][number]> = {}): Gradebook => ({
  subjectId: 1,
  subjectTitle: 'Базы данных',
  assessmentType: 'EXAM',
  students: [
    {
      studentId: 's-1',
      studentName: 'Петров Пётр',
      groupName: 'ПРИ-123',
      calculatedScore: 75,
      manualScore: null,
      comment: null,
      grade: 'Хорошо',
      passing: true,
      signed: false,
      missingWorks: [],
      ...change,
    },
  ],
});

export const access = (change: Partial<SubjectAccess> = {}): SubjectAccess => ({
  subjectId: 1,
  subjectTitle: 'Базы данных',
  published: false,
  problems: [],
  groups: [
    { id: 1, name: 'ПРИ-123', enrolled: true },
    { id: 2, name: 'ПРИ-223', enrolled: false },
  ],
  ...change,
});

export const account = (change: Partial<Account> = {}): Account => ({
  id: 's-1',
  role: 'ROLE_STUDENT',
  fullName: 'Петров Пётр',
  email: 'petrov@test.com',
  description: null,
  blocked: false,
  groupId: 1,
  groupName: 'ПРИ-123',
  subjects: [],
  ...change,
});
