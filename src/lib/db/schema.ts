import {
  pgTable, text, timestamp, uuid, integer, boolean, jsonb, real, index, uniqueIndex, primaryKey, pgEnum,
} from 'drizzle-orm/pg-core';

/* ───────────────────────────── Users & sessions ───────────────────────────── */

export const planEnum = pgEnum('plan', ['free', 'premium']);

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull(),
  passwordHash: text('password_hash').notNull(),
  displayName: text('display_name').notNull(),
  plan: planEnum('plan').notNull().default('free'),
  /** Clearly labelled demonstration accounts are the only place sample data may appear. */
  isDemo: boolean('is_demo').notNull().default(false),
  preferences: jsonb('preferences').$type<UserPreferences>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  lastActiveAt: timestamp('last_active_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('users_email_idx').on(t.email)]);

export type UserPreferences = {
  examYear?: string;
  reducedMotion?: boolean;
  explanationLevel?: 'simple' | 'standard' | 'advanced';
  targetGrade?: string;
  revisionLevel?: 'simple' | 'standard' | 'advanced';
  defaultDifficulty?: 'foundation' | 'standard' | 'challenging' | 'advanced';
  dailyGoalMinutes?: number;
};

export const sessions = pgTable('sessions', {
  /** SHA-256 of the random session token. The raw token only ever lives in the httpOnly cookie. */
  id: text('id').primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('sessions_user_idx').on(t.userId)]);

export const loginAttempts = pgTable('login_attempts', {
  id: uuid('id').primaryKey().defaultRandom(),
  key: text('key').notNull(), // hashed email or ip
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('login_attempts_key_idx').on(t.key, t.createdAt)]);

/** One-time password reset links. Only the SHA-256 of the token is stored; the raw token exists only in the email. */
export const passwordResets = pgTable('password_resets', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('password_resets_token_idx').on(t.tokenHash), index('password_resets_user_idx').on(t.userId)]);

/* ───────────────────────────── Specification ───────────────────────────── */

export const topics = pgTable('topics', {
  code: text('code').primaryKey(), // e.g. '1.2.3'
  themeId: integer('theme_id').notNull(),
  sectionCode: text('section_code').notNull(),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  papers: jsonb('papers').$type<number[]>().notNull(),
  sortOrder: integer('sort_order').notNull(),
});

export const specPoints = pgTable('spec_points', {
  id: text('id').primaryKey(), // e.g. '1.2.3a'
  topicCode: text('topic_code').notNull().references(() => topics.code, { onDelete: 'cascade' }),
  ref: text('ref').notNull(),
  text: text('text').notNull(),
});

/** Catalogue of revision resources per topic (content itself is versioned in the codebase). */
export const revisionResources = pgTable('revision_resources', {
  id: text('id').primaryKey(),
  topicCode: text('topic_code').notNull().references(() => topics.code, { onDelete: 'cascade' }),
  kind: text('kind').notNull(), // notes | flashcard | diagram | exam-question
  title: text('title').notNull(),
});

/* ───────────────────────────── Revision progress ───────────────────────────── */

export const topicProgress = pgTable('topic_progress', {
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  topicCode: text('topic_code').notNull(),
  status: text('status').$type<'not_started' | 'learning' | 'revised' | 'confident'>().notNull().default('learning'),
  sectionsViewed: jsonb('sections_viewed').$type<string[]>().notNull().default([]),
  lastViewedAt: timestamp('last_viewed_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.topicCode] })]);

export const bookmarks = pgTable('bookmarks', {
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  topicCode: text('topic_code').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.topicCode] })]);

/** Spaced-repetition state per flashcard (SM-2 style). */
export const flashcardReviews = pgTable('flashcard_reviews', {
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  cardId: text('card_id').notNull(),
  topicCode: text('topic_code').notNull(),
  ease: real('ease').notNull().default(2.5),
  intervalDays: real('interval_days').notNull().default(0),
  reps: integer('reps').notNull().default(0),
  lapses: integer('lapses').notNull().default(0),
  dueAt: timestamp('due_at', { withTimezone: true }).notNull().defaultNow(),
  lastReviewedAt: timestamp('last_reviewed_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.cardId] }), index('flashcards_due_idx').on(t.userId, t.dueAt)]);

/* ───────────────────────────── Exams ───────────────────────────── */

export const papers = pgTable('papers', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  seriesId: uuid('series_id'),
  kind: text('kind').notNull(), // paper1 | paper2 | paper3 | custom
  title: text('title').notNull(),
  status: text('status').$type<'generating' | 'ready' | 'failed'>().notNull().default('generating'),
  progress: jsonb('progress').$type<{ stage: string; detail?: string; pct: number }>().notNull().default({ stage: 'queued', pct: 0 }),
  config: jsonb('config').$type<Record<string, unknown>>().notNull(),
  /** Front cover, instructions, sections, extracts. Questions and mark schemes live in their own tables. */
  content: jsonb('content').$type<Record<string, unknown>>(),
  validation: jsonb('validation').$type<Record<string, unknown>>(),
  totalMarks: integer('total_marks').notNull().default(0),
  durationMinutes: integer('duration_minutes').notNull().default(120),
  error: text('error'),
  saved: boolean('saved').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('papers_user_idx').on(t.userId, t.createdAt)]);

export const questions = pgTable('questions', {
  id: uuid('id').primaryKey().defaultRandom(),
  paperId: uuid('paper_id').notNull().references(() => papers.id, { onDelete: 'cascade' }),
  number: text('number').notNull(),
  questionGroup: text('question_group').notNull(),
  section: text('section').notNull(),
  sortOrder: integer('sort_order').notNull(),
  type: text('type').notNull(),
  commandWord: text('command_word').notNull(),
  marks: integer('marks').notNull(),
  choiceGroup: text('choice_group'),
  topicCodes: jsonb('topic_codes').$type<string[]>().notNull().default([]),
  /** { stem, options?, extractRefs?, requiresDiagram?, calculatorFriendly? } */
  content: jsonb('content').$type<QuestionContent>().notNull(),
}, (t) => [index('questions_paper_idx').on(t.paperId, t.sortOrder)]);

export type QuestionContent = {
  stem: string;
  context?: string;
  options?: { key: string; text: string }[];
  extractRefs?: string[];
  requiresDiagram?: boolean;
};

export const markSchemes = pgTable('mark_schemes', {
  questionId: uuid('question_id').primaryKey().references(() => questions.id, { onDelete: 'cascade' }),
  content: jsonb('content').$type<Record<string, unknown>>().notNull(),
});

export const attempts = pgTable('attempts', {
  id: uuid('id').primaryKey().defaultRandom(),
  paperId: uuid('paper_id').notNull().references(() => papers.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  status: text('status').$type<'in_progress' | 'submitted' | 'marking' | 'marked' | 'failed'>().notNull().default('in_progress'),
  timed: boolean('timed').notNull().default(true),
  timeLimitMinutes: integer('time_limit_minutes'),
  choices: jsonb('choices').$type<Record<string, string>>().notNull().default({}), // choiceGroup -> questionId
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  submittedAt: timestamp('submitted_at', { withTimezone: true }),
  markedAt: timestamp('marked_at', { withTimezone: true }),
  score: integer('score'),
  maxScore: integer('max_score'),
  summary: jsonb('summary').$type<Record<string, unknown>>(),
  error: text('error'),
}, (t) => [index('attempts_user_idx').on(t.userId, t.startedAt)]);

export const answers = pgTable('answers', {
  id: uuid('id').primaryKey().defaultRandom(),
  attemptId: uuid('attempt_id').notNull().references(() => attempts.id, { onDelete: 'cascade' }),
  questionId: uuid('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  text: text('text').notNull().default(''),
  selectedOption: text('selected_option'),
  source: text('source').$type<'typed' | 'handwriting' | 'pdf'>().notNull().default('typed'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('answers_attempt_question_idx').on(t.attemptId, t.questionId)]);

export const marks = pgTable('marks', {
  id: uuid('id').primaryKey().defaultRandom(),
  attemptId: uuid('attempt_id').notNull().references(() => attempts.id, { onDelete: 'cascade' }),
  questionId: uuid('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  awarded: integer('awarded').notNull(),
  maxMarks: integer('max_marks').notNull(),
  aoBreakdown: jsonb('ao_breakdown').$type<Record<string, number>>().notNull().default({}),
  flagged: boolean('flagged').notNull().default(false),
  flagReason: text('flag_reason'),
  confidence: text('confidence').$type<'high' | 'medium' | 'low'>().notNull().default('medium'),
  markedBy: text('marked_by').$type<'ai' | 'auto'>().notNull().default('ai'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('marks_attempt_question_idx').on(t.attemptId, t.questionId)]);

export const feedback = pgTable('feedback', {
  markId: uuid('mark_id').primaryKey().references(() => marks.id, { onDelete: 'cascade' }),
  content: jsonb('content').$type<Record<string, unknown>>().notNull(),
});

export const mistakeCategoryEnum = pgEnum('mistake_category', [
  'missing_knowledge', 'incorrect_definition', 'weak_application', 'underdeveloped_analysis', 'weak_evaluation',
  'calculation_error', 'diagram_error', 'exam_technique', 'command_word',
]);

export const mistakes = pgTable('mistakes', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  attemptId: uuid('attempt_id').references(() => attempts.id, { onDelete: 'cascade' }),
  questionId: uuid('question_id').references(() => questions.id, { onDelete: 'set null' }),
  topicCode: text('topic_code'),
  category: mistakeCategoryEnum('category').notNull(),
  description: text('description').notNull(),
  marksLost: integer('marks_lost').notNull().default(0),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('mistakes_user_idx').on(t.userId, t.createdAt)]);

/** Append-only progress history used for streaks, activity charts and improvement tracking. */
export const activity = pgTable('activity', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  kind: text('kind').notNull(), // topic_view | flashcard_review | paper_generated | attempt_submitted | attempt_marked | tutor_message
  ref: text('ref'),
  meta: jsonb('meta').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('activity_user_idx').on(t.userId, t.createdAt)]);

/** AI usage ledger for transparent daily limits. */
export const aiUsage = pgTable('ai_usage', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  kind: text('kind').notNull(),
  inputTokens: integer('input_tokens').notNull().default(0),
  outputTokens: integer('output_tokens').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('ai_usage_user_idx').on(t.userId, t.kind, t.createdAt)]);

export const tutorMessages = pgTable('tutor_messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  conversationId: uuid('conversation_id').notNull(),
  role: text('role').$type<'user' | 'assistant'>().notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('tutor_conv_idx').on(t.userId, t.conversationId, t.createdAt)]);
