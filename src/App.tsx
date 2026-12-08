import { useMemo, useRef, useState } from "react";
import {
  COMMANDS,
  ENTRIES,
  OWASP,
  QUIZ_HINTS,
  QUIZ_ROUNDS,
  TOPICS,
  calcStreak,
  cmdLabs,
  dateKey,
  earnCheckFor,
  labsFor,
  owaspLabs,
  shiftFor,
  taskFor,
  type LabLink,
} from "./data";
import {
  CHECKLIST,
  COURSE_CARDS,
  COURSE_LAB_CARDS,
  LAB_PLATFORMS,
  LAB_ROUTE,
  LAB_TOPICS,
  METHODOLOGY_FRAMEWORKS,
  METHODOLOGY_STEPS,
  PORTS,
  SOURCES,
} from "./content";
import { dailyRoundFor } from "./daily-bank";
import {
  answerEarnCheck,
  clearProgress,
  completeQuizRound,
  getProgress,
  type Progress,
} from "./store";

type TabId =
  | "today"
  | "library"
  | "labs"
  | "cert-quiz"
  | "methodology"
  | "owasp"
  | "commands"
  | "ports"
  | "checklist"
  | "sources";

const TABS: { id: TabId; label: string; short: string }[] = [
  { id: "today", label: "Today", short: "Today" },
  { id: "library", label: "Library", short: "Library" },
  { id: "labs", label: "Labs", short: "Labs" },
  { id: "cert-quiz", label: "Certificate Quiz", short: "Quiz" },
  { id: "methodology", label: "Methodology", short: "Method" },
  { id: "owasp", label: "OWASP Top 10", short: "OWASP" },
  { id: "commands", label: "Command Shelf", short: "Commands" },
  { id: "ports", label: "Ports", short: "Ports" },
  { id: "checklist", label: "Pre-flight Checklist", short: "Checklist" },
  { id: "sources", label: "Sources", short: "Sources" },
];

/* ---------- shared bits ---------- */

function Bold({ text }: { text: string }) {
  const segs = text.split("**");
  if (segs.length === 1) return <>{text}</>;
  return (
    <>
      {segs.map((s, j) =>
        j % 2 === 1 ? (
          <strong key={j} className="text-[var(--text)]">
            {s}
          </strong>
        ) : (
          <span key={j}>{s}</span>
        ),
      )}
    </>
  );
}

function Rich({ text }: { text: string }) {
  const parts = text.split("`");
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <code
            key={i}
            className="font-mono text-[0.85em] bg-[var(--surface2)] border border-[var(--border)] rounded px-1 py-px"
          >
            {p}
          </code>
        ) : (
          <Bold key={i} text={p} />
        ),
      )}
    </>
  );
}

function LabLinks({ links }: { links: LabLink[] }) {
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {links.map(([name, url]) => (
        <a
          key={name + url}
          href={url}
          target="_blank"
          rel="noopener"
          className="text-[0.82rem] font-bold text-[var(--accent)] border border-[var(--border)] bg-[var(--surface2)] rounded-full px-3 py-1.5 inline-flex items-center min-h-9"
        >
          {name} ↗
        </a>
      ))}
    </div>
  );
}

function Practise({ links }: { links: LabLink[] }) {
  if (!links.length) return null;
  return (
    <div className="mt-3 pt-3 border-t border-dashed border-[var(--border)]">
      <span className="font-mono text-[0.68rem] font-semibold tracking-wider uppercase text-[var(--dim)]">
        Practise in a lab
      </span>
      <LabLinks links={links} />
    </div>
  );
}

function CmdBlock({ cmd }: { cmd: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = cmd;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* clipboard unavailable — the command stays readable on screen */
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="flex items-stretch rounded-[10px] overflow-hidden my-2.5 bg-[var(--code-bg)]">
      <code className="flex-1 min-w-0 font-mono text-[0.85rem] leading-relaxed text-[var(--code-text)] px-3.5 py-2.5 whitespace-pre-wrap [overflow-wrap:anywhere]">
        {cmd}
      </code>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy command: ${cmd}`}
        className="shrink-0 font-sans font-bold text-[0.8rem] px-3.5 bg-[var(--code-bg)] text-[var(--code-text)] border-l border-white/15 cursor-pointer"
      >
        {copied ? "Copied ✓" : "Copy"}
      </button>
    </div>
  );
}

function SectionHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <>
      <h2 className="text-[1.5rem] font-extrabold leading-tight mt-7 mb-1.5">
        {title}
      </h2>
      {sub ? (
        <p className="text-[var(--dim)] text-[0.95rem] leading-relaxed m-0 max-w-[68ch]">
          <Rich text={sub} />
        </p>
      ) : null}
    </>
  );
}

const tagCls =
  "font-mono text-[0.7rem] font-semibold tracking-wider uppercase text-[var(--accent)] bg-[var(--accent-soft)] inline-block px-2.5 py-1 rounded-md mb-2";
const foldCls =
  "bg-[var(--surface)] border border-[var(--border)] rounded-2xl px-[18px] pb-4 mt-4 shadow-[var(--shadow)]";
const foldSummaryCls =
  "cursor-pointer font-extrabold text-[1.02rem] pt-3 pb-1";

/** Streak ring: a circle that fills with the current streak (out of 14). */
function StreakRing({ streak, size = 92 }: { streak: number; size?: number }) {
  const r = 40;
  const c = 2 * Math.PI * r;
  const frac = Math.min(1, streak / 14);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      className="streak-ring shrink-0"
      role="img"
      aria-label={`${streak} day streak`}
    >
      <circle cx="48" cy="48" r={r} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="8" />
      <circle
        cx="48"
        cy="48"
        r={r}
        fill="none"
        stroke="#5eead4"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - frac)}
      />
      <text
        x="48"
        y="45"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="26"
        fontWeight="800"
        transform="rotate(90 48 48)"
      >
        {streak}
      </text>
      <text
        x="48"
        y="62"
        textAnchor="middle"
        fill="rgba(255,255,255,0.85)"
        fontSize="10"
        fontWeight="700"
        transform="rotate(90 48 48)"
      >
        day streak
      </text>
    </svg>
  );
}

/* ---------- Today ---------- */

function TodayTab({
  progress,
  todayKey,
  onGoto,
  onProgress,
}: {
  progress: Progress;
  todayKey: string;
  onGoto: (tab: TabId) => void;
  onProgress: (p: Progress) => void;
}) {
  const today = useMemo(() => new Date(), []);
  const shift = shiftFor(todayKey);
  const info = taskFor(todayKey, shift);
  const check = earnCheckFor(info.task);

  const doneSet = useMemo(
    () => new Set(progress.days.map((d) => d.date)),
    [progress],
  );
  const earnedToday = doneSet.has(todayKey);
  const todaySource = progress.days.find((d) => d.date === todayKey)?.source;
  const streak = calcStreak(doneSet, today);

  const serverCheck = progress.today_check;
  const [localResult, setLocalResult] = useState<{
    status: "passed" | "failed";
    correctIndex: number;
    chosen: number;
  } | null>(null);
  const [earnError, setEarnError] = useState("");
  const [earnBusy, setEarnBusy] = useState(false);

  const attempt = localResult
    ? {
        correctIndex: localResult.correctIndex,
        chosen: localResult.chosen as number | null,
        passed: localResult.status === "passed",
      }
    : serverCheck
      ? {
          correctIndex: serverCheck.correct_index,
          chosen: null as number | null,
          passed: serverCheck.passed,
        }
      : null;

  const nextDays = [1, 2, 3, 4].map((i) => {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const k = dateKey(d);
    const sh = shiftFor(k);
    const t = taskFor(k, sh);
    return {
      d,
      sh,
      title: t.task.t.replace(/^(10-minute touch|Deep session) — /, ""),
    };
  });
  const calDays = Array.from({ length: 14 }, (_, idx) => {
    const i = 13 - idx;
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const k = dateKey(d);
    return { d, k, sh: shiftFor(k), done: doneSet.has(k), isToday: i === 0 };
  });

  const answerCheck = (choice: number) => {
    if (!check || attempt || earnBusy) return;
    setEarnBusy(true);
    setEarnError("");
    try {
      const res = answerEarnCheck({
        check_id: check.id,
        choice,
        today_key: todayKey,
      });
      if (res.status === "passed" || res.status === "failed") {
        setLocalResult({
          status: res.status,
          correctIndex: res.correct_index,
          chosen: choice,
        });
      }
      onProgress(res.progress);
    } catch (e) {
      setEarnError(e instanceof Error ? e.message : "Try again.");
    } finally {
      setEarnBusy(false);
    }
  };

  return (
    <section aria-label="Today's task and streak">
      <div className="hero rounded-[20px] p-5 sm:p-6 mt-4 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
        <div className="flex items-center gap-4 sm:contents">
          <StreakRing streak={streak.streak} />
          <div className="min-w-0 flex-1">
          <p className="m-0 text-[0.78rem] font-mono tracking-widest uppercase opacity-80">
            {today.toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          <h1 className="text-[1.5rem] sm:text-[1.8rem] font-extrabold leading-tight m-0 mt-1">
            {earnedToday
              ? "Today earned — nice work."
              : shift === "OFF"
                ? "Deep session day. Make it count."
                : "Ten focused minutes is enough today."}
          </h1>
          <p className="m-0 mt-1 text-[0.95rem] opacity-90">
            {shift === "D"
              ? "Day shift · 10-min touch tonight."
              : shift === "N"
                ? "Night shift · study this afternoon — your day ends when the shift starts."
                : "Off day · a proper deep session, 1.5–2 hours."}
          </p>
        </div>
        </div>
        <div className="flex gap-5 text-center">
          <div>
            <div className="text-[1.6rem] font-extrabold leading-none">{streak.best}</div>
            <div className="text-[0.75rem] opacity-80 mt-1">best streak</div>
          </div>
          <div>
            <div className="text-[1.6rem] font-extrabold leading-none">{streak.total14}</div>
            <div className="text-[0.75rem] opacity-80 mt-1">/ 14 days</div>
          </div>
        </div>
      </div>

      <div className="card mt-4">
        <span className={tagCls}>Today's task · {info.kind}</span>
        <h3 className="text-[1.15rem] font-bold leading-snug mt-1.5 mb-1">
          {info.task.t}
        </h3>
        <p className="text-[var(--dim)] text-[0.93rem] leading-relaxed m-0 mb-1.5">
          {info.task.b}
        </p>
        <p className="text-[0.85rem] m-0">{info.when}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          <button
            type="button"
            onClick={() => onGoto(info.task.tab as TabId)}
            className="font-bold text-[0.9rem] px-4 py-2 rounded-full border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] cursor-pointer min-h-[44px]"
          >
            {info.task.label} →
          </button>
          <span className="self-center text-[0.88rem] font-bold text-[var(--accent)]">
            {earnedToday ? "Earned ✓" : "Not earned yet"}
          </span>
        </div>

        <div className="mt-4 pt-4 border-t border-dashed border-[var(--border)]">
          <span className="font-mono text-[0.7rem] font-semibold tracking-wider uppercase text-[var(--accent)] block mb-1.5">
            {earnedToday
              ? "Today earned ✓"
              : check
                ? "To earn today — do the task, then pass this check"
                : "To earn today — finish the quiz"}
          </span>
          {earnedToday ? (
            <div className="bg-[var(--surface2)] border border-[var(--accent)] rounded-[10px] px-3.5 py-2.5 text-[0.92rem]">
              <strong className="text-[var(--accent)]">Earned:</strong>{" "}
              {todaySource ?? "Activity completed"}. Streak updated — and saved
              in this browser, so it's still here tomorrow.
            </div>
          ) : !check ? (
            <p className="text-[0.9rem] m-0">
              This task is earned in the Certificate Quiz tab:{" "}
              <strong>answer all 5 questions in any round</strong> (the Daily
              round, v23 or any Practice Round) and today fills in
              automatically. There is no
              mark-done button — finishing the round is the proof.
            </p>
          ) : (
            <>
              <p className="font-bold text-[0.95rem] m-0">{check.q}</p>
              <div className="grid gap-1.5 mt-2">
                {check.options.map((opt, oi) => {
                  let cls =
                    "text-left w-full px-3 py-2.5 border border-[var(--border)] rounded-[10px] bg-[var(--surface2)] text-[var(--text)] text-[0.9rem] leading-snug cursor-pointer min-h-10";
                  if (attempt) {
                    cls += " cursor-default";
                    if (oi === attempt.correctIndex)
                      cls +=
                        " border-[var(--good-border)] bg-[var(--good-bg)] text-[var(--good-text)]";
                    else if (attempt.chosen === oi)
                      cls +=
                        " border-[var(--bad-border)] bg-[var(--bad-bg)] text-[var(--bad-text)]";
                  }
                  return (
                    <button
                      key={oi}
                      type="button"
                      className={cls}
                      disabled={!!attempt || earnBusy}
                      onClick={() => answerCheck(oi)}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {earnError ? (
                <p className="text-[0.88rem] mt-2 mb-0 text-[var(--bad-text)]">
                  {earnError}
                </p>
              ) : attempt ? (
                <p className="text-[0.88rem] mt-2 mb-0" aria-live="polite">
                  {attempt.passed
                    ? `Correct. ${check.explain}`
                    : `Not quite — the correct answer is highlighted. ${check.explain} This check is now locked: earn today instead by finishing a full quiz round in the Certificate Quiz tab.`}
                </p>
              ) : (
                <p className="text-[0.85rem] text-[var(--dim)] mt-2 mb-0">
                  One attempt — guess wrong and this check locks. You can still
                  earn today the other way: finish any full quiz round. An
                  external lab on its own does not earn it; this check is the
                  proof the lab taught you something.
                </p>
              )}
            </>
          )}
        </div>
        {earnedToday ? (
          <p className="text-[0.82rem] text-[var(--dim)] mt-2 mb-0" aria-live="polite">
            {streak.streak > 1
              ? `${streak.streak} days in a row — all earned. Same again tomorrow.`
              : "Earned, not tapped. Come back tomorrow to build the streak."}
          </p>
        ) : null}
      </div>

      <details className={foldCls}>
        <summary className={foldSummaryCls}>Last 14 days &amp; next up</summary>
        <h3 className="text-[0.95rem] font-bold mt-2 mb-0.5">Last 14 days</h3>
        <p className="text-[0.82rem] text-[var(--dim)] mt-0 mb-2">
          Earned days only — a day fills when its activity is finished. D = day
          · N = night · · = off.
        </p>
        <div
          className="grid grid-cols-7 gap-1 sm:gap-1.5"
          role="group"
          aria-label="Last 14 days — earned days are filled"
        >
          {calDays.map(({ d, k, sh, done, isToday }) => (
            <div
              key={k}
              role="img"
              aria-label={`${d.toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}, ${sh === "OFF" ? "Off" : `${sh} shift`}${done ? ", earned" : ", not earned"}`}
              className={`border rounded-lg px-0.5 py-1.5 text-center min-h-12 ${
                done
                  ? "bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-ink)]"
                  : "bg-[var(--surface)] border-[var(--border)] text-[var(--text)]"
              } ${isToday ? "outline-2 outline-[var(--accent)] outline-offset-1" : ""}`}
            >
              <span
                className={`font-mono text-[0.62rem] tracking-wider uppercase block ${done ? "opacity-85" : "text-[var(--dim)]"}`}
              >
                {d.toLocaleDateString("en-GB", { weekday: "short" })}
              </span>
              <span className="text-[0.95rem] font-extrabold block leading-tight">
                {d.getDate()}
              </span>
              <span
                className={`text-[0.75rem] block leading-tight font-extrabold min-h-[0.85em] ${done ? "" : "text-[var(--accent)]"}`}
              >
                {done ? "✓" : ""}
              </span>
              <span
                className={`font-mono text-[0.6rem] block leading-tight ${done ? "opacity-85" : "text-[var(--dim)]"}`}
              >
                {sh === "OFF" ? "· off" : sh}
              </span>
            </div>
          ))}
        </div>
        <h3 className="text-[0.95rem] font-bold mt-4 mb-0.5">Next up</h3>
        <p className="text-[0.82rem] text-[var(--dim)] mt-0 mb-2">
          Your rota, next 4 days.
        </p>
        <div className="grid gap-1.5">
          {nextDays.map(({ d, sh, title }) => (
            <div
              key={d.toISOString()}
              className="flex gap-2 items-baseline bg-[var(--surface)] border border-[var(--border)] rounded-lg px-2.5 py-[7px] text-[0.85rem] leading-snug"
            >
              <span className="font-mono text-[0.75rem] font-semibold whitespace-nowrap">
                {d.toLocaleDateString("en-GB", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </span>
              <span className="font-bold whitespace-nowrap">
                {sh === "OFF" ? "Off" : sh === "N" ? "Night" : "Day"}
              </span>
              <span className="text-[var(--dim)]">{title}</span>
            </div>
          ))}
        </div>
      </details>

      <p className="text-[0.82rem] text-[var(--dim)] mt-3.5 pt-2.5 border-t border-[var(--border)]">
        <strong className="text-[var(--text)]">Off:</strong> deep session in
        the morning &nbsp;·&nbsp;{" "}
        <strong className="text-[var(--text)]">Day:</strong> 10 min after your
        shift &nbsp;·&nbsp;{" "}
        <strong className="text-[var(--text)]">Night:</strong> 10 min in the
        afternoon, done before your shift starts. No tap-to-done — only
        finished work keeps the streak alive, and every earned day is saved
        in this browser.
      </p>
    </section>
  );
}

/* ---------- Certificate Quiz ---------- */

type AnswerState = true | false | "learned";

function QuizTab({
  progress,
  todayKey,
  onProgress,
}: {
  progress: Progress;
  todayKey: string;
  onProgress: (p: Progress) => void;
}) {
  const [roundId, setRoundId] = useState<string>("daily");
  const [answers, setAnswers] = useState<Record<number, AnswerState>>({});
  const [chosen, setChosen] = useState<Record<number, number>>({});
  const [currentQ, setCurrentQ] = useState(0);
  const [hintShown, setHintShown] = useState(false);
  const [doneMsg, setDoneMsg] = useState("");
  const [submitError, setSubmitError] = useState("");
  const submittedSig = useRef("");

  const daily = useMemo(() => dailyRoundFor(todayKey), [todayKey]);
  const isDaily = roundId === "daily";
  const submitRoundId = isDaily ? daily.id : roundId;
  const round = isDaily
    ? daily.round
    : (QUIZ_ROUNDS[roundId] ??
      (QUIZ_ROUNDS["v23"] as NonNullable<(typeof QUIZ_ROUNDS)[string]>));
  const total = round.questions.length;
  const answeredCount = Object.keys(answers).length;
  const score = Object.values(answers).filter((a) => a === true).length;
  const learned = Object.values(answers).filter(
    (a) => a === "learned",
  ).length;
  const finished = answeredCount === total;
  const summary = currentQ >= total;

  const reset = (nextRound?: string) => {
    if (nextRound) setRoundId(nextRound);
    setAnswers({});
    setChosen({});
    setCurrentQ(0);
    setHintShown(false);
    setDoneMsg("");
    setSubmitError("");
    submittedSig.current = "";
  };

  const resolve = (mode: "answer" | "dontknow", choice: number) => {
    const item = round.questions[currentQ];
    if (!item || answers[currentQ] !== undefined) return;
    const isCorrect = mode === "answer" && choice === item.correct;
    const next: Record<number, AnswerState> = {
      ...answers,
      [currentQ]: mode === "answer" ? isCorrect : "learned",
    };
    setAnswers(next);
    if (mode === "answer") {
      setChosen((c) => ({ ...c, [currentQ]: choice }));
    }
    if (Object.keys(next).length === total) {
      const s = Object.values(next).filter((a) => a === true).length;
      const l = Object.values(next).filter((a) => a === "learned").length;
      const sig = `${submitRoundId}:${s}:${l}:${todayKey}`;
      if (submittedSig.current !== sig) {
        submittedSig.current = sig;
        setSubmitError("");
        try {
          const res = completeQuizRound({
            round_id: submitRoundId,
            score: s,
            learned: l,
            today_key: todayKey,
          });
          onProgress(res.progress);
          setDoneMsg(
            res.earned_now
              ? "Today earned ✓ — see the Today tab."
              : "Today already earned ✓.",
          );
        } catch (e) {
          submittedSig.current = "";
          setSubmitError(
            e instanceof Error
              ? e.message
              : "Your round finished but couldn't be saved — restart the round to try again.",
          );
        }
      }
    }
  };

  const item = summary ? undefined : round.questions[currentQ];
  const resolved = item ? answers[currentQ] : undefined;
  const hints = isDaily ? daily.hints : (QUIZ_HINTS[roundId] ?? []);
  const attempts = progress.attempts;

  return (
    <section aria-label="Certificate Quiz">
      <SectionHead title="Google Cybersecurity Certificate — Daily Quiz" />
      <p className="text-[var(--dim)] text-[0.95rem] leading-relaxed m-0">
        Five scenario questions, one per course — shown{" "}
        <strong className="text-[var(--text)]">one at a time</strong>. The{" "}
        <strong className="text-[var(--text)]">Daily round</strong> is fresh
        every day: five new questions drawn from the question bank for
        today's date, the same all day, different tomorrow. The fixed rounds
        (v23 and Practice Rounds 24–27) stay below for replay. Stuck on one?
        Tap <strong className="text-[var(--text)]">Hint</strong> for a clue,
        or <strong className="text-[var(--text)]">I don't know</strong>{" "}
        to be shown the answer and learn it — no blind guessing, and you can
        always move on. Your scores, the course notes and the full topic list
        are folded away underneath the quiz.
      </p>
      <div className="card mt-3 !p-4 sm:!p-6">
        <div className="flex flex-wrap gap-2.5 items-center justify-between mb-1.5">
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Choose quiz round"
          >
            {(
              [
                ["daily", "Daily round — today's new questions"],
                ["v23", "Quiz v23 — Latest session"],
                ["practice24", "Practice Round 24"],
                ["practice25", "Practice Round 25"],
                ["practice26", "Practice Round 26"],
                ["practice27", "Practice Round 27"],
              ] as [string, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={roundId === id}
                onClick={() => reset(id)}
                className={`px-3.5 py-2 rounded-full border font-bold text-[0.88rem] cursor-pointer min-h-9 ${
                  roundId === id
                    ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                    : "bg-[var(--surface)] text-[var(--text)] border-[var(--border)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span
            className="font-mono text-[0.85rem] bg-[var(--accent-soft)] text-[var(--accent)] px-3 py-1.5 rounded-full font-semibold"
            aria-live="polite"
          >
            Score: {score} / {total}
            {answeredCount ? ` · ${answeredCount} answered` : ""}
          </span>
        </div>
        <p className="text-[var(--dim)] text-[0.9rem] mt-1 mb-0">{round.intro}</p>
        <div className="flex gap-1.5 mt-3" aria-hidden="true">
          {round.questions.map((_, i) => (
            <span
              key={i}
              className={`flex-1 h-1.5 rounded-full border ${
                answers[i] !== undefined
                  ? "bg-[var(--accent)] border-[var(--accent)]"
                  : i === currentQ
                    ? "border-[var(--accent)] shadow-[0_0_0_1px_var(--accent)] bg-[var(--surface2)]"
                    : "bg-[var(--surface2)] border-[var(--border)]"
              }`}
            />
          ))}
        </div>

        {summary || !item ? (
          <div className="pt-4">
            <div className="font-mono text-[0.74rem] tracking-wider uppercase text-[var(--accent)] font-semibold">
              Round complete
            </div>
            <p className="text-[1rem] font-semibold mt-1.5 mb-3 leading-relaxed">
              You scored {score} of {total}
              {learned
                ? ` — and learned ${learned} along the way instead of guessing.`
                : "."}
            </p>
            <div>
              {round.questions.map((q, qi) => {
                const st = answers[qi];
                return (
                  <div
                    key={qi}
                    className="flex gap-2.5 py-2 border-t border-[var(--border)] text-[0.92rem] items-baseline"
                  >
                    <span className="font-mono text-[0.75rem] font-semibold whitespace-nowrap text-[var(--accent)]">
                      {st === true
                        ? "✓ Correct"
                        : st === "learned"
                          ? "Learned — shown"
                          : "✗ Missed"}
                    </span>
                    <span>
                      <strong>{q.course}:</strong> {q.options[q.correct] ?? ""}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="text-[var(--dim)] text-[0.9rem] mt-2.5 mb-0">
              Want any of them again? Restart the round below, or drill the
              topic in the Labs tab.
            </p>
          </div>
        ) : (
          <div className="pt-4">
            <div className="font-mono text-[0.74rem] tracking-wider uppercase text-[var(--accent)] font-semibold">
              Question {currentQ + 1} of {total} · {item.course}
            </div>
            <p className="text-[1rem] font-semibold mt-1.5 mb-3 leading-relaxed">
              {item.q}
            </p>
            <div className="grid gap-2">
              {item.options.map((opt, oi) => {
                let cls =
                  "text-left w-full px-3.5 py-3 border border-[var(--border)] rounded-[10px] bg-[var(--surface2)] text-[var(--text)] text-[0.94rem] leading-snug cursor-pointer";
                if (resolved !== undefined) {
                  cls += " cursor-default";
                  if (oi === item.correct)
                    cls +=
                      " border-[var(--good-border)] bg-[var(--good-bg)] text-[var(--good-text)]";
                  else if (chosen[currentQ] === oi)
                    cls +=
                      " border-[var(--bad-border)] bg-[var(--bad-bg)] text-[var(--bad-text)]";
                }
                return (
                  <button
                    key={oi}
                    type="button"
                    className={cls}
                    disabled={resolved !== undefined}
                    onClick={() => resolve("answer", oi)}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 flex-wrap mt-3">
              <button
                type="button"
                disabled={resolved !== undefined || hintShown}
                onClick={() => setHintShown(true)}
                className="px-3.5 py-2 min-h-10 rounded-full border border-dashed border-[var(--accent)] bg-transparent text-[var(--accent)] font-bold text-[0.87rem] cursor-pointer disabled:opacity-50 disabled:cursor-default"
              >
                {hintShown ? "Hint shown" : "Hint"}
              </button>
              <button
                type="button"
                disabled={resolved !== undefined}
                onClick={() => resolve("dontknow", -1)}
                className="px-3.5 py-2 min-h-10 rounded-full border border-dashed border-[var(--accent)] bg-transparent text-[var(--accent)] font-bold text-[0.87rem] cursor-pointer disabled:opacity-50 disabled:cursor-default"
              >
                I don't know
              </button>
            </div>
            {hintShown && hints[currentQ] ? (
              <div className="mt-2.5 bg-[var(--amber-bg)] rounded-[10px] px-3.5 py-3 text-[0.92rem]">
                <strong>Hint:</strong> {hints[currentQ]}
              </div>
            ) : null}
            {resolved !== undefined ? (
              <div className="mt-2.5 bg-[var(--surface2)] rounded-[10px] px-3.5 py-3 text-[0.92rem] text-[var(--dim)]">
                <strong className="text-[var(--text)]">
                  {resolved === "learned"
                    ? `No guessing needed — the answer is “${item.options[item.correct] ?? ""}”. `
                    : resolved === true
                      ? "Correct. "
                      : `Not quite — the correct answer is “${item.options[item.correct] ?? ""}”. `}
                </strong>
                {item.explain}
              </div>
            ) : null}
            {resolved !== undefined ? (
              <div className="mt-3.5 flex">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentQ((c) => c + 1);
                    setHintShown(false);
                  }}
                  className="px-[18px] py-2.5 min-h-11 rounded-full border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] font-extrabold text-[0.92rem] cursor-pointer"
                >
                  {currentQ === total - 1
                    ? "See my result →"
                    : "Next question →"}
                </button>
              </div>
            ) : null}
          </div>
        )}

        <div className="mt-4 flex gap-2.5 flex-wrap items-center">
          <button
            type="button"
            onClick={() => reset()}
            className="px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] font-bold cursor-pointer min-h-9"
          >
            Restart this round
          </button>
          <span className="text-[var(--dim)] text-[0.88rem]" aria-live="polite">
            {submitError
              ? submitError
              : finished
                ? `Round complete — ${score} of ${total}. Restart to retry, and use the hints freely.${doneMsg ? ` ${doneMsg}` : ""}`
                : ""}
          </span>
        </div>
      </div>

      <details className={foldCls}>
        <summary className={foldSummaryCls}>
          Your progress in this browser
        </summary>
        <div
          className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 my-2"
          aria-label="Quiz progress snapshot"
        >
          {(
            [
              [String(attempts.length), "quiz rounds finished in this browser"],
              [
                String(
                  attempts.reduce((n, a) => n + a.score, 0),
                ),
                "correct answers across finished rounds",
              ],
              [
                String(progress.days.length),
                "days earned in this browser",
              ],
            ] as [string, string][]
          ).map(([b, s]) => (
            <div
              key={s}
              className="bg-[var(--surface2)] border border-[var(--border)] rounded-[10px] px-3.5 py-3"
            >
              <b className="text-[1.7rem] leading-none block tracking-tight">
                {b}
              </b>
              <span className="text-[0.85rem] text-[var(--dim)] block mt-1">
                {s}
              </span>
            </div>
          ))}
        </div>
        <p className="text-[var(--dim)] text-[0.92rem] mt-0 mb-1">
          Progress is saved in this browser only — it doesn't travel to
          another device, and clearing browser data starts it over.
        </p>
        <h3 className="font-bold mt-4 mb-1.5">
          Rounds finished in this browser
        </h3>
        {attempts.length ? (
          <div>
            {attempts.map((a, i) => (
              <div
                key={i}
                className="flex gap-2.5 py-2 border-t border-[var(--border)] text-[0.92rem] items-baseline"
              >
                <span className="font-mono text-[0.75rem] font-semibold whitespace-nowrap text-[var(--accent)]">
                  {a.score} / 5{a.learned ? ` · ${a.learned} learned` : ""}
                </span>
                <span>
                  <strong>
                    {a.round_id.startsWith("daily-")
                      ? "Daily round"
                      : a.round_id === "v23"
                        ? "Quiz v23"
                        : a.round_id === "practice24"
                          ? "Practice Round 24"
                          : a.round_id === "practice25"
                            ? "Practice Round 25"
                            : a.round_id === "practice26"
                              ? "Practice Round 26"
                              : a.round_id === "practice27"
                                ? "Practice Round 27"
                                : a.round_id}
                  </strong>{" "}
                  ·{" "}
                  {new Date(`${a.date}T12:00:00`).toLocaleDateString("en-GB", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[var(--dim)] text-[0.92rem] m-0">
            None recorded yet — finish a round above and it is saved here, for
            good.
          </p>
        )}
      </details>

      <details className={foldCls}>
        <summary className={foldSummaryCls}>
          The five courses in scope &amp; their lab drills
        </summary>
        <h3 className="font-bold mt-4 mb-1.5">The five courses in scope</h3>
        <p className="text-[var(--dim)] text-[0.95rem] m-0">
          Strictly Courses 1–5 of the 8-course certificate. Courses 6, 7 and 8
          have not been started in this quiz series yet.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-3.5">
          {COURSE_CARDS.map((c) => (
            <div key={c.cnum} className="card card-hover">
              <span className={tagCls}>{c.cnum}</span>
              <h3 className="font-bold mt-0 mb-1.5">{c.title}</h3>
              <p className="text-[var(--dim)] text-[0.92rem] m-0 leading-relaxed">
                <Rich text={c.body} />
              </p>
            </div>
          ))}
        </div>
        <h3 className="font-bold mt-6 mb-1.5">Drill each course in a lab</h3>
        <p className="text-[var(--dim)] text-[0.95rem] m-0">
          The quiz tests recognition; these known labs build the thing being
          recognised. One lab route per course — and two commonly confused topics
          get a hands-on fix: SSH vs RDP stops being a fact to memorise once
          you've connected both ways (Bandit is SSH; HTB's Explosion machine
          is RDP), and Availability under DoS/DDoS is covered in TryHackMe's
          networking rooms.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-3.5">
          {COURSE_LAB_CARDS.map((c) => (
            <div key={c.cnum} className="card card-hover">
              <span className={tagCls}>{c.cnum}</span>
              <h3 className="font-bold mt-0 mb-1.5">{c.title}</h3>
              <p className="text-[var(--dim)] text-[0.92rem] m-0 leading-relaxed">
                <Rich text={c.body} />
              </p>
              {c.links ? <LabLinks links={c.links} /> : null}
            </div>
          ))}
        </div>
      </details>

      <TopicsFold />
    </section>
  );
}

function TopicsFold() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const query = q.trim().toLowerCase();
  const allTotal = TOPICS.reduce((n, g) => n + g.items.length, 0);
  let shown = 0;
  const groups = TOPICS.filter((g) => filter === "all" || filter === g.id)
    .map((g) => {
      const items = g.items.filter((it) => {
        const ok = !query || it.toLowerCase().includes(query);
        if (ok) shown++;
        return ok;
      });
      return { g, items };
    })
    .filter(({ items }) => items.length > 0);

  return (
    <details className={foldCls}>
      <summary className={foldSummaryCls}>Topics covered</summary>
      <h3 className="font-bold mt-4 mb-1.5">Topics covered</h3>
      <p className="text-[var(--dim)] text-[0.95rem] m-0">
        Every topic covered in the example quiz rounds, grouped by course.
        Search to check whether something has already come up.
      </p>
      <div className="flex gap-2.5 flex-wrap my-3.5 items-center">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search covered topics — try “CVSS”, “SOAR”, “ARP”, “JOIN”…"
          aria-label="Search covered quiz topics"
          className="flex-1 min-w-60 px-3.5 py-2.5 border border-[var(--border)] rounded-[10px] bg-[var(--surface)] text-[var(--text)] text-[0.95rem] font-sans"
        />
        <span
          className="font-mono text-[0.82rem] text-[var(--dim)]"
          aria-live="polite"
        >
          {shown} topics shown · {allTotal} covered in total
        </span>
      </div>
      <div
        className="flex flex-wrap gap-1.5 mb-3"
        role="group"
        aria-label="Filter topics by course"
      >
        {[
          ["all", "All courses"],
          ["c1", "Course 1"],
          ["c2", "Course 2"],
          ["c3", "Course 3"],
          ["c4", "Course 4"],
          ["c5", "Course 5"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id as string)}
            className={`px-3 py-1.5 rounded-full border font-bold text-[0.85rem] cursor-pointer min-h-9 ${
              filter === id
                ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                : "bg-[var(--surface)] text-[var(--text)] border-[var(--border)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {groups.map(({ g, items }) => (
        <div
          key={g.id}
          className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 mb-3"
        >
          <h3 className="font-bold mt-0 mb-2">{g.label}</h3>
          <div className="flex flex-wrap gap-1.5">
            {items.map((it) => (
              <span
                key={it}
                className="text-[0.82rem] bg-[var(--surface2)] border border-[var(--border)] rounded-full px-[11px] py-[5px]"
              >
                {it}
              </span>
            ))}
          </div>
        </div>
      ))}
      {shown === 0 ? (
        <div className="text-center text-[var(--dim)] py-6 border border-dashed border-[var(--border)] rounded-xl">
          No covered topic matches that search.
        </div>
      ) : null}
      <div className="bg-[var(--amber-bg)] border border-[var(--border)] rounded-xl px-[18px] py-4 mt-4 text-[0.94rem] leading-relaxed">
        <strong>What's next:</strong> the quiz continues in the same Courses
        1–5 format — 5 scenario questions, one per course — starting with
        Practice Round 24 above. Courses 6, 7 and 8 stay out of scope for
        now.
      </div>
    </details>
  );
}

/* ---------- Library ---------- */

const LIB_FILTERS: [string, string][] = [
  ["all", "All"],
  ["methodology", "Methodology"],
  ["owasp", "OWASP"],
  ["payloads", "Payloads"],
  ["recon", "Recon"],
  ["tools", "Tools"],
  ["linux", "Linux"],
  ["quiz", "Certificate Quiz"],
];

function LibraryTab() {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const query = q.trim().toLowerCase();
  const shown = ENTRIES.filter((e) => {
    if (filter !== "all" && e.cat !== filter) return false;
    if (!query) return true;
    const labs = labsFor(e)
      .map((l) => l[0])
      .join(" ");
    const text =
      `${e.title} ${e.body} ${e.cmd ?? ""} ${e.meta ?? ""} lab practise practice ${labs}`.toLowerCase();
    return text.includes(query);
  });

  return (
    <section aria-label="Reference library">
      <div className="pt-7">
        <div className="font-mono text-[0.78rem] tracking-wider uppercase text-[var(--accent)] font-semibold">
          Reference Library · Kali / Debian
        </div>
        <h1 className="text-[clamp(1.7rem,4.5vw,2.4rem)] leading-[1.12] font-extrabold mt-1.5 mb-2">
          Reference Library
        </h1>
        <p className="text-[var(--dim)] text-[1.02rem] leading-relaxed max-w-[65ch] m-0">
          Searchable desk reference for authorised security testing —
          methodology, OWASP, payload categories from Payloads All The Things,
          recon, tools and Linux, with copy buttons on every command. Every
          card ends with <strong className="text-[var(--text)]">Practise in a lab</strong>{" "}
          links to a known, legal lab for that topic — and the Labs tab maps
          the whole library to a learning route.
        </p>
        <div className="bg-[var(--amber-bg)] border border-[var(--border)] rounded-xl px-[18px] py-3.5 mt-4 text-[0.94rem] leading-relaxed">
          <strong>Scope first, always:</strong> only test systems you own or
          have explicit written permission to test. Every command below uses
          placeholder targets (<code>TARGET</code>, <code>10.10.10.10</code>,{" "}
          <code>example.com</code>) — swap in your in-scope lab or engagement
          target.
        </div>
      </div>
      <div className="mt-5">
        <div className="flex gap-2.5 flex-wrap items-center">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search the library — try “nmap”, “XSS”, “OSSTMM”, “reverse shell”…"
            aria-label="Search the reference library"
            className="flex-1 min-w-60 px-3.5 py-2.5 border border-[var(--border)] rounded-[10px] bg-[var(--surface)] text-[var(--text)] text-[0.95rem] font-sans"
          />
          <span
            className="font-mono text-[0.82rem] text-[var(--dim)]"
            aria-live="polite"
          >
            {shown.length} of {ENTRIES.length} entries
          </span>
        </div>
        <div
          className="flex flex-wrap gap-1.5 mt-3"
          role="group"
          aria-label="Filter by category"
        >
          {LIB_FILTERS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={`px-3 py-1.5 rounded-full border font-bold text-[0.85rem] cursor-pointer min-h-9 ${
                filter === id
                  ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                  : "bg-[var(--surface)] text-[var(--text)] border-[var(--border)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-3.5 mt-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((e) => (
          <article key={e.title} className="card card-hover">
            <span className={tagCls}>{e.tag}</span>
            <h3 className="font-bold mt-0 mb-1.5 leading-snug">{e.title}</h3>
            <p className="text-[var(--dim)] text-[0.93rem] leading-relaxed m-0">
              {e.body}
            </p>
            {e.cmd ? <CmdBlock cmd={e.cmd} /> : null}
            {e.meta ? (
              <div className="font-mono text-[0.78rem] text-[var(--dim)] mt-1.5">
                {e.meta}
              </div>
            ) : null}
            <Practise links={labsFor(e)} />
          </article>
        ))}
      </div>
      {shown.length === 0 ? (
        <div className="text-center text-[var(--dim)] py-6 border border-dashed border-[var(--border)] rounded-xl mt-4">
          Nothing matches that search. Try a shorter term — “sql”, “scan”,
          “shell”, “hash”.
        </div>
      ) : null}
    </section>
  );
}

/* ---------- Labs ---------- */

function StepsGrid({
  steps,
}: {
  steps: { n: string; title: string; body: string; links: LabLink[] }[];
}) {
  return (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {steps.map((s) => (
        <div key={s.n} className="card card-hover">
          <span className={tagCls}>{s.n}</span>
          <h3 className="font-bold mt-0 mb-1.5 leading-snug">{s.title}</h3>
          <p className="text-[var(--dim)] text-[0.93rem] leading-relaxed m-0">
            <Rich text={s.body} />
          </p>
          <LabLinks links={s.links} />
        </div>
      ))}
    </div>
  );
}

function LabBox({
  title,
  body,
  links,
}: {
  title: string;
  body: string;
  links: LabLink[];
}) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl px-[18px] py-4 mt-[18px] shadow-[var(--shadow)]">
      <h3 className="font-bold mt-0 mb-1.5">{title}</h3>
      <p className="text-[var(--dim)] text-[0.94rem] leading-relaxed m-0">
        <Rich text={body} />
      </p>
      <LabLinks links={links} />
    </div>
  );
}

function LabsTab() {
  return (
    <section aria-label="Labs">
      <SectionHead
        title="Labs — practise everything in this library"
        sub="Reading a technique is not the same as having done it. Every topic in this library is now paired with a known, legal lab where you can do it for real — the same platforms working testers learn on. Work inside the lab's own targets only: these platforms exist so you never have to practise on a system you don't own."
      />
      <h3 className="font-bold mt-4 mb-1.5">
        Start here — a route through the labs
      </h3>
      <p className="text-[var(--dim)] text-[0.95rem] mt-0 mb-3">
        In order. Each step makes the next one easier, and together they cover
        everything else in this library.
      </p>
      <StepsGrid steps={LAB_ROUTE} />
      <h3 className="font-bold mt-6 mb-1.5">The platforms, honestly labelled</h3>
      <p className="text-[var(--dim)] text-[0.95rem] mt-0 mb-3">
        What each one is, what it costs to start, and which part of this
        library it trains.
      </p>
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {LAB_PLATFORMS.map((p) => (
          <article key={p.title} className="card card-hover">
            <span className={tagCls}>{p.cost}</span>
            <h3 className="font-bold mt-0 mb-1.5 leading-snug">{p.title}</h3>
            <p className="text-[var(--dim)] text-[0.93rem] leading-relaxed m-0">
              {p.body}
            </p>
            <div className="font-mono text-[0.78rem] text-[var(--dim)] mt-1.5">
              {p.meta}
            </div>
            <div className="mt-3 pt-3 border-t border-dashed border-[var(--border)]">
              <span className="font-mono text-[0.68rem] font-semibold tracking-wider uppercase text-[var(--dim)]">
                Go to the lab
              </span>
              <LabLinks links={p.links} />
            </div>
          </article>
        ))}
      </div>
      <h3 className="font-bold mt-6 mb-3">Which lab for which topic</h3>
      <div>
        {LAB_TOPICS.map((t) => (
          <div
            key={t.code}
            className="grid grid-cols-[64px_1fr] sm:grid-cols-[88px_1fr] gap-3.5 py-4 border-t border-[var(--border)]"
          >
            <div className="font-mono font-semibold text-[var(--accent)] text-[1.05rem] leading-tight">
              {t.code}
            </div>
            <div>
              <h3 className="font-bold mt-0 mb-1 leading-snug">{t.title}</h3>
              <p className="text-[var(--dim)] text-[0.94rem] leading-relaxed m-0">
                {t.body}
              </p>
              <LabLinks links={t.links} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Methodology ---------- */

function MethodologyTab() {
  return (
    <section aria-label="Methodology">
      <SectionHead
        title="Methodology — how an engagement runs"
        sub="OSSTMM (ISECOM's Open Source Security Testing Methodology Manual) organises testing around operational security and measurable controls; PTES gives a widely used seven-phase engagement structure. In practice most testers blend the two:"
      />
      <div className="mt-4">
        <StepsGrid steps={METHODOLOGY_STEPS} />
      </div>

      <SectionHead
        title="The public frameworks — all seven, alongside PTES & OSSTMM"
        sub="PTES and OSSTMM above are the engagement structure. These seven public frameworks each add something different — government process, attacker behaviour, web and mobile test detail, verification criteria, and compliance rules. All are free to read at their primary source."
      />
      <div className="grid gap-3.5 mt-4">
        {METHODOLOGY_FRAMEWORKS.map((f) => (
          <article key={f.name} className="card card-hover">
            <span className={tagCls}>{f.tag}</span>
            <h3 className="font-bold mt-0 mb-1.5 leading-snug">{f.name}</h3>
            <p className="text-[var(--dim)] text-[0.93rem] leading-relaxed m-0">
              {f.what}
            </p>
            <h4 className="font-bold text-[0.92rem] mt-3.5 mb-1.5">
              Phases / steps
            </h4>
            <ol className="m-0 pl-[18px] grid gap-1.5">
              {f.phases.map((p) => (
                <li
                  key={p}
                  className="text-[var(--dim)] text-[0.92rem] leading-relaxed"
                >
                  <Rich text={p} />
                </li>
              ))}
            </ol>
            <h4 className="font-bold text-[0.92rem] mt-3.5 mb-1.5">
              What it adds
            </h4>
            <p className="text-[var(--dim)] text-[0.93rem] leading-relaxed m-0">
              {f.adds}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-dashed border-[var(--border)]">
              <a
                href={f.url}
                target="_blank"
                rel="noopener"
                className="text-[0.82rem] font-bold text-[var(--accent)] border border-[var(--border)] bg-[var(--surface2)] rounded-full px-3 py-1.5 inline-flex items-center min-h-9"
              >
                Primary source — {f.linkLabel} ↗
              </a>
            </div>
            {f.note ? (
              <p className="text-[0.82rem] text-[var(--dim)] mt-2 mb-0">
                {f.note}
              </p>
            ) : null}
          </article>
        ))}
      </div>

      <LabBox
        title="Practise the process end-to-end"
        body="Methodology only sticks when you run it whole. TryHackMe's Jr Penetration Tester path works through these same phases in order against live targets; HTB Academy's Penetration Testing Process module teaches the structure, and VulnHub VMs are where you run a full engagement unguided — scope notes, enumeration, exploitation, privesc and a written report."
        links={[
          [
            "TryHackMe — Jr Penetration Tester path",
            "https://tryhackme.com/resources/blog/jr-penetration-tester-learning-path-rebuilt-for-2026",
          ],
          ["HTB Academy", "https://academy.hackthebox.com"],
          ["VulnHub", "https://vulnhub.com/"],
        ]}
      />
    </section>
  );
}

/* ---------- OWASP ---------- */

function OwaspTab() {
  return (
    <section aria-label="OWASP Top 10">
      <SectionHead
        title="OWASP Top 10 — 2021"
        sub="The standard awareness list for web application risk, with the test focus for each category. Work through the OWASP Web Security Testing Guide (WSTG) for the full test cases behind each one — and every row below names the known lab where you practise that category: PortSwigger Academy per class, Juice Shop and DVWA for the whole list at once."
      />
      <div>
        {OWASP.map((row) => {
          const [id = "", name = "", desc = "", test = ""] = row;
          return (
            <div
              key={id}
              className="grid grid-cols-[64px_1fr] sm:grid-cols-[88px_1fr] gap-3.5 py-4 border-t border-[var(--border)]"
            >
              <div className="font-mono font-semibold text-[var(--accent)] text-[1.05rem] leading-tight">
                {id.split(":")[0]}
              </div>
              <div>
                <h3 className="font-bold mt-0 mb-1 leading-snug">{name}</h3>
                <p className="text-[var(--dim)] text-[0.94rem] leading-relaxed m-0">
                  {desc}
                </p>
                <p className="text-[0.94rem] leading-relaxed mt-1 mb-0">
                  <strong>Test focus:</strong> {test.replace(/^Test: /, "")}
                </p>
                <Practise links={owaspLabs(id)} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Command Shelf ---------- */

function CommandsTab() {
  return (
    <section aria-label="Command Shelf">
      <SectionHead
        title="Command shelf — Kali & Debian essentials"
        sub="The commands that cover most lab and engagement days. Tap Copy, paste, replace the placeholder target. Every command below is one you will run for real in the linked labs — Bandit for shell fluency, TryHackMe and HTB for the scanning commands."
      />
      <div className="grid gap-3.5 mt-4 sm:grid-cols-2 lg:grid-cols-3">
        {COMMANDS.map((x) => (
          <article key={x.t} className="card card-hover">
            <h3 className="font-bold mt-0 mb-1.5 leading-snug">{x.t}</h3>
            <CmdBlock cmd={x.c} />
            <p className="text-[var(--dim)] text-[0.93rem] leading-relaxed m-0">
              {x.n}
            </p>
            <Practise links={cmdLabs(x.t)} />
          </article>
        ))}
      </div>
      <LabBox
        title="Drill these commands in a lab"
        body="OverTheWire Bandit turns the shell commands (SSH, `find`, `grep`, `cut`, netcat) into 34 levels. TryHackMe's Nmap rooms and HTB Academy's Network Enumeration with Nmap module give you live targets for the scanning half of this shelf."
        links={[
          ["OverTheWire — Bandit", "https://overthewire.org/wargames/bandit/"],
          ["TryHackMe — free rooms", "https://tryhackme.com/free-rooms"],
          ["HTB Academy", "https://academy.hackthebox.com"],
        ]}
      />
    </section>
  );
}

/* ---------- Ports ---------- */

function PortsTab() {
  return (
    <section aria-label="Ports">
      <SectionHead
        title="Ports worth knowing cold"
        sub="See one of these open in a scan and you should already know what to try next."
      />
      <div className="grid gap-2 mt-4 sm:grid-cols-2 lg:grid-cols-3">
        {PORTS.map(([port, note]) => (
          <div
            key={port}
            className="flex gap-3 items-baseline bg-[var(--surface)] border border-[var(--border)] rounded-[10px] px-3.5 py-3 shadow-[var(--shadow)]"
          >
            <b className="font-mono text-[var(--accent)] text-[1.05rem] whitespace-nowrap">
              {port}
            </b>
            <span className="text-[0.92rem] text-[var(--dim)] leading-snug">
              {note}
            </span>
          </div>
        ))}
      </div>
      <LabBox
        title="Practise by port — Hack The Box Starting Point"
        body="Starting Point is this list turned into machines, one service at a time: **Meow** — Telnet (23) · **Fawn** — FTP (21) · **Dancing** — SMB (445) · **Redeemer** — Redis (6379) · **Explosion** — RDP (3389) · **Appointment** — web / SQL injection · **Sequel** — MySQL (3306) · **Archetype** — MSSQL (1433, xp_cmdshell). Clear Tier 0 and Tier 1 and these ports stop being a list and start being reflexes."
        links={[
          ["HTB Labs — Starting Point", "https://hackthebox.com/"],
          ["TryHackMe — networking rooms", "https://tryhackme.com/free-rooms"],
        ]}
      />
    </section>
  );
}

/* ---------- Checklist ---------- */

function ChecklistTab() {
  return (
    <section aria-label="Pre-flight Checklist">
      <SectionHead
        title="Pre-flight checklist"
        sub="Run through this before the first packet leaves your machine."
      />
      <ul className="list-none m-0 mt-4 p-0 grid gap-2">
        {CHECKLIST.map((item) => (
          <li
            key={item}
            className="flex gap-3 items-start bg-[var(--surface)] border border-[var(--border)] rounded-[10px] px-4 py-3 text-[0.95rem] leading-relaxed shadow-[var(--shadow)]"
          >
            <span className="text-[var(--accent)] font-extrabold leading-relaxed">
              ✓
            </span>
            <span>
              <Rich text={item} />
            </span>
          </li>
        ))}
      </ul>
      <LabBox
        title="Your standing lab"
        body="Keep one local target ready so this checklist is a habit, not a theory: Juice Shop or DVWA in Docker on localhost for web work, and a VulnHub VM for full-machine work. If a technique hasn't worked there first, it doesn't go on a real target."
        links={[
          ["OWASP Juice Shop", "https://owasp.org/projects/juice-shop"],
          ["DVWA", "https://github.com/digininja/DVWA"],
          ["VulnHub", "https://vulnhub.com/"],
        ]}
      />
    </section>
  );
}

/* ---------- Sources ---------- */

function SourcesTab() {
  return (
    <section aria-label="Sources">
      <SectionHead
        title="Primary sources"
        sub="The library this page summarises. Bookmark the originals — they are deeper and kept current by their communities."
      />
      <div className="grid gap-3.5 mt-4 sm:grid-cols-2 lg:grid-cols-3">
        {SOURCES.map((s) => (
          <div key={s.title} className="card card-hover">
            <h3 className="font-bold mt-0 mb-1.5 leading-snug">{s.title}</h3>
            <p className="text-[var(--dim)] text-[0.93rem] leading-relaxed m-0">
              {s.body}
            </p>
            <div className="mt-3">
              <a
                href={s.url}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center min-h-9 font-bold text-[0.88rem] text-[var(--accent-ink)] bg-[var(--accent)] rounded-full px-4 py-2"
              >
                {s.linkLabel}
              </a>
            </div>
          </div>
        ))}
      </div>
      <p className="text-[var(--dim)] text-[0.88rem] mt-5 pt-4 border-t border-[var(--border)] leading-relaxed">
        About this library: vulnerability data follows the OWASP Top 10
        (2021); methodology summaries follow OSSTMM 3 and PTES. Certificate Quiz questions and topic lists in this example cover
        Courses 1–5. Always
        confirm payloads and techniques against the primary sources above —
        and only ever against systems you are authorised to test.
      </p>
    </section>
  );
}

/* ---------- App shell ---------- */

export function App() {
  const [tab, setTab] = useState<TabId>("today");
  const todayK = useMemo(() => dateKey(new Date()), []);
  const [progress, setProgress] = useState<Progress>(() =>
    getProgress(todayK),
  );
  const doneSet = useMemo(
    () => new Set(progress.days.map((d) => d.date)),
    [progress],
  );
  const streak = calcStreak(doneSet, new Date());
  const earnedToday = doneSet.has(todayK);

  const goto = (next: TabId) => {
    setTab(next);
    window.scrollTo(0, 0);
  };

  return (
    <div className="max-w-[1120px] mx-auto px-3.5 sm:px-5 pb-16">
      <header className="pt-5 pb-1">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="m-0 font-mono text-[0.72rem] font-semibold tracking-[0.18em] uppercase text-[var(--accent)]">
              Pen-Study · Web app
            </p>
            <h1 className="text-[clamp(1.7rem,5vw,2.4rem)] font-extrabold leading-tight m-0 mt-1">
              Penetration Testing Study Platform
            </h1>
            <p className="text-[var(--dim)] text-[0.95rem] m-0 mt-1 max-w-[68ch]">
              Library, labs, OWASP Top 10 and a certificate quiz — with an
              earned streak. Runs entirely in your browser; nothing is sent
              anywhere.
            </p>
          </div>
          <div
            className="flex items-center gap-2.5 bg-[var(--surface)] border border-[var(--border)] rounded-full px-4 py-2 shadow-[var(--shadow)]"
            aria-label="Streak summary"
          >
            <span className="text-[1.35rem] leading-none" aria-hidden="true">
              🔥
            </span>
            <span className="font-extrabold text-[1.05rem] leading-none">
              {streak.streak}
            </span>
            <span className="text-[var(--dim)] text-[0.85rem]">
              day streak{earnedToday ? " · earned today ✓" : ""}
            </span>
          </div>
        </div>
      </header>

      <nav
        aria-label="Sections"
        className="sticky top-0 z-10 bg-[var(--bg)] py-2.5 -mx-1 px-1"
      >
        <div
          className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:thin]"
          role="tablist"
          aria-label="Choose a section"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => goto(t.id)}
              className={`whitespace-nowrap px-3.5 py-2 rounded-full border font-bold text-[0.88rem] cursor-pointer min-h-9 shrink-0 ${
                tab === t.id
                  ? "bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]"
                  : "bg-[var(--surface)] text-[var(--text)] border-[var(--border)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      {tab === "today" ? (
        <TodayTab
          progress={progress}
          todayKey={todayK}
          onGoto={goto}
          onProgress={setProgress}
        />
      ) : null}
      {tab === "library" ? <LibraryTab /> : null}
      {tab === "labs" ? <LabsTab /> : null}
      {tab === "cert-quiz" ? (
        <QuizTab progress={progress} todayKey={todayK} onProgress={setProgress} />
      ) : null}
      {tab === "methodology" ? <MethodologyTab /> : null}
      {tab === "owasp" ? <OwaspTab /> : null}
      {tab === "commands" ? <CommandsTab /> : null}
      {tab === "ports" ? <PortsTab /> : null}
      {tab === "checklist" ? <ChecklistTab /> : null}
      {tab === "sources" ? <SourcesTab /> : null}

      <footer className="mt-10 pt-4 border-t border-[var(--border)] text-[0.82rem] text-[var(--dim)] leading-relaxed">
        <p className="m-0">
          <strong className="text-[var(--text)]">Scope reminder:</strong> only
          test systems you own or have explicit written permission to test.
          Progress is stored in this browser's localStorage — it doesn't
          travel to another device, and clearing browser data starts it over.
        </p>
        <p className="m-0 mt-2">
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  "Start over? This clears every earned day and quiz attempt saved in this browser.",
                )
              ) {
                clearProgress();
                setProgress(getProgress(todayK));
              }
            }}
            className="font-bold text-[var(--dim)] underline cursor-pointer bg-transparent border-0 p-0"
          >
            Reset my progress in this browser
          </button>
        </p>
      </footer>
    </div>
  );
}
