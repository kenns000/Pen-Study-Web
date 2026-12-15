// Progress storage for the static web app.
//
// The Bun/server version keeps this in SQLite on the server. Here
// there is no server, so progress lives in the browser's localStorage
// under one key. The rules are the same:
//
//   - The streak is earned, never tapped: there is deliberately no
//     "mark done" action. A study day is written only by
//     completeQuizRound (after a full 5-question round) or by
//     answerEarnCheck (the day's one-attempt check).
//   - A day can only be earned on the day itself (today, or yesterday
//     for the just-after-midnight edge). Past and future dates are
//     refused, so a streak can't be back- or forward-dated.
//   - An earn check is one attempt per day: once tried, the attempt
//     (and its lock) is stored in localStorage, so it survives a
//     reload. A failed check can still be redeemed the other way —
//     by finishing a full quiz round.
//   - Earned days are insert-only: the first source recorded for a
//     day is the one that stays.
//
// Honest trade-off vs the server version: in a static app the earn
// check answers live in this client bundle (there is nowhere else to
// grade them), and progress lives in this browser only — clearing
// browser data, or switching browser/device, starts the streak over.
// Nothing is sent anywhere; all of it stays on this device.

export interface StudyDay {
  date: string;
  source: string;
}

export interface QuizAttempt {
  round_id: string;
  score: number;
  learned: number;
  date: string;
  completed_at: string;
}

export interface TodayCheck {
  check_id: string;
  passed: boolean;
  correct_index: number;
}

export interface Progress {
  days: StudyDay[];
  attempts: QuizAttempt[];
  today_check: TodayCheck | null;
}

const STORAGE_KEY = "pen-study.progress.v1";

const QUIZ_ROUND_LENGTHS: Record<string, number> = {
  v23: 5,
  practice24: 5,
  practice25: 5,
  practice26: 5,
  practice27: 5,
};

/* Daily rounds are generated deterministically by date in the client
   from the question bank (round id `daily-YYYY-MM-DD`). They are real
   rounds of 5, but only for the day they are dated: the date in the
   round id must match the study day being earned, so a daily round
   cannot be replayed on a later day to earn that later day. */
const DAILY_ROUND_ID = /^daily-(\d{4}-\d{2}-\d{2})$/;

function quizRoundLength(roundId: string, todayKey: string): number | undefined {
  const fixed = QUIZ_ROUND_LENGTHS[roundId];
  if (fixed !== undefined) return fixed;
  const m = DAILY_ROUND_ID.exec(roundId);
  if (m && m[1] === todayKey) return 5;
  return undefined;
}

/* Earn checks for the non-quiz daily tasks. `correct` is the index of
   the right option in the client's option list. */
const EARN_CHECKS: Record<string, { correct: number; label: string }> = {
  ports: { correct: 0, label: "ports drill" },
  http: { correct: 0, label: "HTTP status codes" },
  bandit: { correct: 0, label: "one Bandit level" },
  banditrun: { correct: 0, label: "Bandit run" },
  portswigger: { correct: 0, label: "PortSwigger lab set" },
  htb: { correct: 0, label: "HTB Starting Point machine" },
};

interface StoredState {
  days: StudyDay[];
  attempts: QuizAttempt[];
  checks: Record<string, { check_id: string; passed: boolean }>;
}

function emptyState(): StoredState {
  return { days: [], attempts: [], checks: {} };
}

function loadState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    return {
      days: Array.isArray(parsed.days) ? parsed.days : [],
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      checks:
        parsed.checks && typeof parsed.checks === "object"
          ? parsed.checks
          : {},
    };
  } catch {
    return emptyState();
  }
}

function saveState(state: StoredState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full / unavailable in this browser — progress just
    // won't persist, but the app keeps working for this session.
  }
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/* In-progress round saving: the static equivalent of the live
   platform's server-side save-as-you-go. An unfinished round is
   saved in this browser only (same key family as the streak above),
   so reopening the page restores the round, answers and position.
   It never travels to another device — the progress section in the
   app says so. Finishing the round, restarting it or switching
   rounds clears the saved state; a saved round from a previous day
   (in particular yesterday's Daily round) is dropped, never resumed. */

export interface InProgressRound {
  round_id: string;
  date: string;
  answers: Record<number, true | false | "learned">;
  chosen: Record<number, number>;
  current_q: number;
  hint_shown: boolean;
}

const IN_PROGRESS_KEY = "pen-study.inprogress.v1";

const KNOWN_ROUNDS = new Set([
  "v23",
  "practice24",
  "practice25",
  "practice26",
  "practice27",
]);

export function saveInProgress(p: InProgressRound): void {
  try {
    localStorage.setItem(IN_PROGRESS_KEY, JSON.stringify(p));
  } catch {
    // Storage full / unavailable — the round just won't resume.
  }
}

export function clearInProgress(): void {
  try {
    localStorage.removeItem(IN_PROGRESS_KEY);
  } catch {
    /* ignore */
  }
}

export function loadInProgress(todayKey: string): InProgressRound | null {
  try {
    const raw = localStorage.getItem(IN_PROGRESS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<InProgressRound>;
    if (typeof parsed !== "object" || parsed === null) return null;
    // A saved round belongs to the day it was started.
    if (parsed.date !== todayKey) return null;
    const roundId = parsed.round_id;
    if (typeof roundId !== "string") return null;
    const isDaily = roundId === `daily-${todayKey}`;
    if (!isDaily && !KNOWN_ROUNDS.has(roundId)) return null;
    if (
      typeof parsed.answers !== "object" ||
      parsed.answers === null ||
      Array.isArray(parsed.answers)
    ) {
      return null;
    }
    const answers: Record<number, true | false | "learned"> = {};
    for (const [k, v] of Object.entries(parsed.answers)) {
      const q = Number(k);
      if (!Number.isInteger(q) || q < 0 || q > 4) return null;
      if (v !== true && v !== false && v !== "learned") return null;
      answers[q] = v;
    }
    if (Object.keys(answers).length === 0) return null;
    if (
      typeof parsed.chosen !== "object" ||
      parsed.chosen === null ||
      Array.isArray(parsed.chosen)
    ) {
      return null;
    }
    const chosen: Record<number, number> = {};
    for (const [k, v] of Object.entries(parsed.chosen)) {
      const q = Number(k);
      if (!Number.isInteger(q) || q < 0 || q > 4) return null;
      if (typeof v !== "number" || !Number.isInteger(v) || v < 0 || v > 3) {
        return null;
      }
      chosen[q] = v;
    }
    const currentQ = parsed.current_q;
    if (
      typeof currentQ !== "number" ||
      !Number.isInteger(currentQ) ||
      currentQ < 0 ||
      currentQ > 4
    ) {
      return null;
    }
    return {
      round_id: roundId,
      date: todayKey,
      answers,
      chosen,
      current_q: currentQ,
      hint_shown: parsed.hint_shown === true,
    };
  } catch {
    return null;
  }
}

function localDateKey(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** A day is only believable if it is today or yesterday (the
    just-after-midnight edge); anything else is refused. */
function assertPlausibleDay(key: string): void {
  if (key !== localDateKey(0) && key !== localDateKey(-1)) {
    throw new Error(
      "That date isn't today — a day can only be earned on the day itself.",
    );
  }
}

function toProgress(state: StoredState, todayKey: string): Progress {
  const check = state.checks[todayKey];
  const def = check ? EARN_CHECKS[check.check_id] : undefined;
  return {
    days: [...state.days].sort((a, b) => a.date.localeCompare(b.date)),
    attempts: [...state.attempts],
    today_check:
      check && def
        ? {
            check_id: check.check_id,
            passed: check.passed,
            correct_index: def.correct,
          }
        : null,
  };
}

export function getProgress(todayKey: string): Progress {
  return toProgress(loadState(), todayKey);
}

function earnDay(
  state: StoredState,
  date: string,
  source: string,
): boolean {
  if (state.days.some((d) => d.date === date)) return false;
  state.days.push({ date, source });
  return true;
}

export function completeQuizRound(args: {
  round_id: string;
  score: number;
  learned: number;
  today_key: string;
}): { earned_now: boolean; progress: Progress } {
  const { round_id, score, learned, today_key } = args;
  const total = quizRoundLength(round_id, today_key);
  if (total === undefined) throw new Error("Unknown quiz round.");
  if (score < 0 || score > total || learned < 0 || learned > total) {
    throw new Error("That result is out of range for this round.");
  }
  if (score + learned > total) {
    throw new Error(
      "That result adds up to more questions than the round has.",
    );
  }
  assertPlausibleDay(today_key);
  const state = loadState();
  state.attempts.push({
    round_id,
    score,
    learned,
    date: today_key,
    completed_at: new Date().toISOString(),
  });
  const earnedNow = earnDay(
    state,
    today_key,
    `Finished a full quiz round (${score} / ${total})`,
  );
  saveState(state);
  return { earned_now: earnedNow, progress: toProgress(state, today_key) };
}

export function answerEarnCheck(args: {
  check_id: string;
  choice: number;
  today_key: string;
}): {
  status: "passed" | "failed" | "locked" | "already_earned";
  correct_index: number;
  progress: Progress;
} {
  const { check_id, choice, today_key } = args;
  const def = EARN_CHECKS[check_id];
  if (!def) throw new Error("Unknown earn check.");
  assertPlausibleDay(today_key);
  const state = loadState();
  if (state.days.some((d) => d.date === today_key)) {
    return {
      status: "already_earned",
      correct_index: def.correct,
      progress: toProgress(state, today_key),
    };
  }
  const prior = state.checks[today_key];
  if (prior) {
    return {
      status: "locked",
      correct_index: def.correct,
      progress: toProgress(state, today_key),
    };
  }
  const passed = choice === def.correct;
  state.checks[today_key] = { check_id, passed };
  if (passed) {
    earnDay(state, today_key, `Passed today's earn check — ${def.label}`);
  }
  saveState(state);
  return {
    status: passed ? "passed" : "failed",
    correct_index: def.correct,
    progress: toProgress(state, today_key),
  };
}
