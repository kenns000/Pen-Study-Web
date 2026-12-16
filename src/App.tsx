import { useEffect, useMemo, useRef, useState } from "react";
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
import { dailyRoundFor } from "./daily-bank";
import {
AI_LABS,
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
import {
  answerEarnCheck,
  clearInProgress,
  clearProgress,
  completeQuizRound,
  getProgress,
  loadInProgress,
  saveInProgress,
  type InProgressRound,
  type Progress,
} from "./store";
import {
  GLOSSARY,
  PLAIN_COMMANDS,
  PLAIN_LIBRARY,
  PLAIN_METHOD_STEPS,
  PLAIN_OWASP,
  PLAIN_PORTS,
  START_PATH,
} from "./beginner";
import {
  LINUX_CATEGORIES,
  LINUX_CATEGORY_INTROS,
  LINUX_TOOLS,
} from "./linux-tools";

type TabId =
  | "today"
  | "library"
  | "labs"
  | "cert-quiz"
  | "methodology"
  | "owasp"
  | "commands"
  | "linux-tools"
  | "ports"
  | "checklist"
  | "sources";

const TABS: { id: TabId; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "library", label: "Library" },
  { id: "labs", label: "Labs" },
  { id: "cert-quiz", label: "Certificate Quiz" },
  { id: "methodology", label: "Methodology" },
  { id: "owasp", label: "OWASP Top 10" },
  { id: "commands", label: "Command Shelf" },
  { id: "linux-tools", label: "Linux Tools" },
  { id: "ports", label: "Ports" },
  { id: "checklist", label: "Pre-flight Checklist" },
  { id: "sources", label: "Sources" },
];

/* ---------- shared bits ---------- */

/** Renders **bold** spans in a plain-text segment. */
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

/** Renders `code` spans marked with backticks (and **bold**) in text. */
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
          {name}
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

function SectionHead({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mt-7 mb-1.5">
      <h2 className="text-[1.6rem] font-extrabold leading-tight tracking-tight m-0">
        {title}
      </h2>
      {intro ? (
        <p className="text-[var(--dim)] text-[0.95rem] leading-relaxed mt-1.5 mb-0 max-w-[42rem]">
          {intro}
        </p>
      ) : null}
    </div>
  );
}

/** One plain-English line before the reference detail. */
function Plain({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p className="text-[0.93rem] leading-relaxed m-0 mb-1.5">
      <strong className="text-[var(--accent)]">In plain words:</strong> {text}
    </p>
  );
}

function GlossaryFold() {
  return (
    <details className={foldCls}>
      <summary className={foldSummaryCls}>Words explained — glossary</summary>
      <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5 mt-3 mb-1">
        {GLOSSARY.map(([term, def]) => (
          <div key={term} className="text-[0.92rem] leading-relaxed">
            <dt className="font-bold inline">{term} — </dt>
            <dd className="inline text-[var(--dim)] m-0">{def}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

const cardCls =
  "bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-[18px] shadow-[0_0_0_1px_rgba(45,255,196,0.04),0_10px_30px_rgba(0,0,0,0.35)]";
const tagCls =
  "font-mono text-[0.7rem] font-semibold tracking-wider uppercase text-[var(--accent)] bg-[var(--chip)] inline-block px-2.5 py-1 rounded-md mb-2";
const foldCls =
  "bg-[var(--surface)] border border-[var(--border)] rounded-xl px-[18px] pb-4 mt-4";
const foldSummaryCls =
  "cursor-pointer font-extrabold text-[1.02rem] pt-3 pb-1";

/* ---------- Start here (beginners) ---------- */

function StartHere({ onGoto }: { onGoto: (tab: TabId) => void }) {
  return (
    <section aria-label="Start here — beginner path" className="mt-5">
      <div className="rounded-2xl bg-[#02040a] border border-[#2dffc4]/40 shadow-[0_0_32px_rgba(45,255,196,0.15)] text-white p-5 sm:p-7">
        <p className="font-mono text-[0.72rem] font-semibold tracking-widest uppercase text-[#2dffc4] m-0">
          &gt;_ new to security? start here
        </p>
        <h2 className="text-[1.5rem] sm:text-[1.8rem] font-extrabold leading-tight tracking-tight mt-2 mb-2">
          Learn penetration testing, step by step
        </h2>
        <p className="text-[#9db0d0] text-[0.95rem] leading-relaxed m-0 max-w-[44rem]">
          <strong className="text-white">Cybersecurity</strong> is protecting
          computers, accounts and data.{" "}
          <strong className="text-white">Penetration testing</strong> is
          breaking in on purpose — with written permission — to find the holes
          first. Follow the 7 steps below in order. Each step says what to
          learn, where it lives here, and a safe lab to try.
        </p>
        <p className="text-[#9db0d0] text-[0.9rem] leading-relaxed mt-3 mb-0">
          <strong className="text-white">One rule:</strong> only test systems
          you own or have written permission to test. Labs are built for this.
        </p>
      </div>
      <ol className="list-none m-0 p-0 grid gap-3 mt-3 sm:grid-cols-2">
        {START_PATH.map((step) => (
          <li key={step.n} className={cardCls}>
            <div className="flex gap-3 items-start">
              <span
                aria-hidden="true"
                className="shrink-0 w-8 h-8 rounded-full bg-[var(--accent)] text-[var(--on-accent)] font-extrabold flex items-center justify-center"
              >
                {step.n}
              </span>
              <div className="min-w-0">
                <h3 className="font-bold leading-snug m-0">{step.title}</h3>
                <p className="text-[var(--dim)] text-[0.92rem] leading-relaxed mt-1 mb-0">
                  {step.learn}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  <button
                    type="button"
                    onClick={() => onGoto(step.tab as TabId)}
                    className="text-[0.82rem] font-bold text-[var(--on-accent)] bg-[var(--accent)] rounded-full px-3 py-1.5 inline-flex items-center min-h-9 border border-[var(--accent)] cursor-pointer"
                  >
                    {step.tabLabel} →
                  </button>
                </div>
                <LabLinks links={step.links} />
              </div>
            </div>
          </li>
        ))}
      </ol>
      <GlossaryFold />
    </section>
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
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 pt-2.5">
        <h1 className="text-[1.35rem] font-extrabold leading-tight m-0">
          {today.toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </h1>
        <div className="flex flex-wrap gap-2 items-center">
          <span
            className={`font-mono text-[0.72rem] font-semibold tracking-wider uppercase px-2.5 py-1.5 rounded-full whitespace-nowrap ${
              shift === "OFF"
                ? "bg-[var(--chip)] text-[var(--text)]"
                : "bg-[var(--accent)] text-[var(--accent-ink)]"
            }`}
          >
            {shift === "D"
              ? "Day shift · 06:00–18:00"
              : shift === "N"
                ? "Night shift · 18:00–06:00"
                : "Off day"}
          </span>
        </div>
      </div>

      <div
        className="flex flex-wrap items-center gap-x-[18px] gap-y-1.5 bg-[var(--surface)] border border-[var(--border)] rounded-xl px-3.5 py-2.5 mt-3.5 mb-3 text-[0.9rem]"
        aria-label="Streak summary"
      >
        <span>
          <b className="text-[1.15rem] leading-none">{streak.streak}</b>{" "}
          <span className="text-[var(--dim)] text-[0.82rem]">day streak</span>
        </span>
        <span>
          <b className="text-[1.15rem] leading-none">{streak.best}</b>{" "}
          <span className="text-[var(--dim)] text-[0.82rem]">best</span>
        </span>
        <span>
          <b className="text-[1.15rem] leading-none">{streak.total14}</b>{" "}
          <span className="text-[var(--dim)] text-[0.82rem]">/ 14 days done</span>
        </span>
        <span className="sm:ml-auto font-bold">
          {earnedToday ? (
            <span className="text-[var(--accent)]">Earned ✓</span>
          ) : (
            <>
              Not earned yet{" "}
              {shift === "N" ? (
                <span className="text-[var(--dim)] text-[0.82rem] font-semibold">
                  · by 18:00
                </span>
              ) : null}
            </>
          )}
        </span>
      </div>

      <div className={`${cardCls} ${earnedToday ? "border-[var(--accent)]" : ""}`}>
        <span className={tagCls}>Today's task · {info.kind}</span>
        <h3 className="text-[1.1rem] font-bold leading-snug mt-1.5 mb-1">
          {info.task.t}
        </h3>
        <p className="text-[var(--dim)] text-[0.92rem] leading-relaxed m-0 mb-1.5">
          {info.task.b}
        </p>
        <div className="flex flex-wrap gap-2 mt-3">
          <button
            type="button"
            onClick={() => onGoto(info.task.tab as TabId)}
            className="font-bold text-[0.85rem] px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface2)] text-[var(--text)] cursor-pointer min-h-[42px]"
          >
            {info.task.label} →
          </button>
        </div>

        <div className="mt-3.5 pt-3 border-t border-dashed border-[var(--border)]">
          <span className="font-mono text-[0.7rem] font-semibold tracking-wider uppercase text-[var(--accent)] block mb-1.5">
            {earnedToday
              ? "Today earned ✓"
              : check
                ? "To earn today — pass this check"
                : "To earn today — finish a quiz round"}
          </span>
          {earnedToday ? (
            <div className="bg-[var(--surface2)] border border-[var(--accent)] rounded-[10px] px-3.5 py-2.5 text-[0.92rem]">
              <strong className="text-[var(--accent)]">Earned:</strong>{" "}
              {todaySource ?? "Done"}.
            </div>
          ) : !check ? (
            <p className="text-[0.9rem] m-0">Finish any round — Daily, v23 or Practice 24–27 (5 questions).</p>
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
                    : `Not quite. ${check.explain} Locked — finish a quiz round to earn today.`}
                </p>
              ) : (
                <p className="text-[0.85rem] text-[var(--dim)] mt-2 mb-0">One attempt.</p>
              )}
            </>
          )}
        </div>
      </div>

      <StartHere onGoto={onGoto} />

      <details className={foldCls}>
        <summary className={foldSummaryCls}>Last 14 days &amp; next up</summary>
        <h3 className="text-[0.95rem] font-bold mt-2 mb-0.5">Last 14 days</h3>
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
  /* In-progress saving (localStorage, this browser only): an unfinished
     round is saved as you go and picked up on reopen — the static
     equivalent of the live platform's server-side save. Yesterday's
     saved state is dropped, never resumed. */
  const [saved] = useState<InProgressRound | null>(() =>
    loadInProgress(todayKey),
  );
  const [roundId, setRoundId] = useState<string>(() =>
    saved
      ? saved.round_id.startsWith("daily-")
        ? "daily"
        : saved.round_id
      : "daily",
  );
  const [answers, setAnswers] = useState<Record<number, AnswerState>>(
    () => saved?.answers ?? {},
  );
  const [chosen, setChosen] = useState<Record<number, number>>(
    () => saved?.chosen ?? {},
  );
  const [currentQ, setCurrentQ] = useState(() => saved?.current_q ?? 0);
  const [hintShown, setHintShown] = useState(
    () => saved?.hint_shown ?? false,
  );
  const [doneMsg, setDoneMsg] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [resumed, setResumed] = useState(() => saved !== null);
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

  /* Save the unfinished round as you go; finishing clears the saved
     state (and reset, below, clears it on restart / round switch). */
  useEffect(() => {
    if (finished) {
      clearInProgress();
      return;
    }
    if (answeredCount === 0) return;
    saveInProgress({
      round_id: submitRoundId,
      date: todayKey,
      answers,
      chosen,
      current_q: currentQ,
      hint_shown: hintShown,
    });
  }, [
    answers,
    chosen,
    currentQ,
    hintShown,
    finished,
    submitRoundId,
    todayKey,
  ]);

  const reset = (nextRound?: string) => {
    // Restarting or switching rounds drops the saved in-progress state.
    clearInProgress();
    if (nextRound) setRoundId(nextRound);
    setAnswers({});
    setChosen({});
    setCurrentQ(0);
    setHintShown(false);
    setDoneMsg("");
    setSubmitError("");
    setResumed(false);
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
              ? "Today earned ✓."
              : "Today already earned ✓.",
          );
        } catch (e) {
          submittedSig.current = "";
          setSubmitError(
            e instanceof Error
              ? e.message
              : "Couldn't save — restart the round.",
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
      <SectionHead title="Certificate Quiz" intro="Five questions a day, one per course (Courses 1–5 of the Google Cybersecurity Certificate). Finishing a round earns today. Wrong answers are explained — that is how you learn." />
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(20,40,25,0.08),0_8px_24px_rgba(20,40,25,0.06)] mt-3">
        <div className="flex flex-wrap gap-2.5 items-center justify-between mb-1.5">
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Choose quiz round"
          >
            {(
              [
                ["daily", "Daily round"],
                ["v23", "Quiz v23"],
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
                    ? "bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent)]"
                    : "bg-[var(--surface)] text-[var(--text)] border-[var(--border)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span
            className="font-mono text-[0.85rem] bg-[var(--chip)] px-3 py-1.5 rounded-full font-semibold"
            aria-live="polite"
          >
            Score: {score} / {total}
            {answeredCount ? ` · ${answeredCount} answered` : ""}
          </span>
        </div>
        {resumed && !finished ? (
          <p className="text-[0.9rem] mt-2.5 mb-0 bg-[var(--surface2)] border border-[var(--accent)] rounded-[10px] px-3.5 py-2.5">
            Picked up where you left off.
          </p>
        ) : null}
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
              {learned ? ` · ${learned} learned.` : "."}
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
                      {st !== true ? (
                        <span className="block text-[var(--dim)] mt-0.5">
                          {q.explain}
                        </span>
                      ) : null}
                    </span>
                  </div>
                );
              })}
            </div>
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
                    ? `The answer is “${item.options[item.correct] ?? ""}”. `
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
                  className="px-[18px] py-2.5 min-h-11 rounded-full border border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)] font-extrabold text-[0.92rem] cursor-pointer"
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
                ? score === total
                  ? `Perfect score.${doneMsg ? ` ${doneMsg}` : ""}`
                  : `${score} of ${total}.${doneMsg ? ` ${doneMsg}` : ""}`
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
          Courses 1–5 &amp; lab drills
        </summary>
        <h3 className="font-bold mt-4 mb-1.5">Courses 1–5</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-3.5">
          {COURSE_CARDS.map((c) => (
            <div key={c.cnum} className={cardCls}>
              <span className={tagCls}>{c.cnum}</span>
              <h3 className="font-bold mt-0 mb-1.5">{c.title}</h3>
              <p className="text-[var(--dim)] text-[0.92rem] m-0 leading-relaxed">
                <Rich text={c.body} />
              </p>
            </div>
          ))}
        </div>
        <h3 className="font-bold mt-6 mb-1.5">Drill each course in a lab</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-3.5">
          {COURSE_LAB_CARDS.map((c) => (
            <div key={c.cnum} className={cardCls}>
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
      <summary className={foldSummaryCls}>
        Topics covered
      </summary>
      <h3 className="font-bold mt-4 mb-1.5">Topics covered</h3>
      <div className="flex gap-2.5 flex-wrap my-3.5 items-center">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search topics"
          aria-label="Search covered quiz topics"
          className="flex-1 min-w-60 px-3.5 py-2.5 border border-[var(--border)] rounded-[10px] bg-[var(--surface)] text-[var(--text)] text-[0.95rem] font-sans"
        />
        <span
          className="font-mono text-[0.82rem] text-[var(--dim)]"
          aria-live="polite"
        >
          {shown} / {allTotal}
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
          No matches.
        </div>
      ) : null}
    </details>
  );
}

/* ---------- Library ---------- */

function LibraryTab() {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const shown = ENTRIES.filter((e) => {
    if (!query) return true;
    const labs = labsFor(e)
      .map((l) => l[0])
      .join(" ");
    const sourceLinks = (e.links ?? []).map((l) => l[0]).join(" ");
    const text =
      `${e.tag} ${e.title} ${PLAIN_LIBRARY[e.title] ?? ""} ${e.body} ${e.cmd ?? ""} ${e.meta ?? ""} lab practise practice ${labs} ${sourceLinks}`.toLowerCase();
    return text.includes(query);
  });

  return (
    <section aria-label="Library">
      <SectionHead
        title="Library"
        intro="Short reference cards. Each starts in plain words, then gives the detail and a lab to practise in. Search any word — try “Nmap”, “XSS” or “LLM”."
      />
      <div className="bg-[var(--amber-bg)] border border-[var(--border)] rounded-xl px-[18px] py-3.5 mt-5 text-[0.94rem] leading-relaxed">
        <strong>Scope:</strong> only test systems you own or have written permission to test.
      </div>
      <div className="flex gap-2.5 flex-wrap items-center mt-5">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search library"
          aria-label="Search library"
          className="flex-1 min-w-60 px-3.5 py-2.5 border border-[var(--border)] rounded-[10px] bg-[var(--surface)] text-[var(--text)] text-[0.95rem] font-sans"
        />
        <span
          className="font-mono text-[0.82rem] text-[var(--dim)]"
          aria-live="polite"
        >
          {shown.length} of {ENTRIES.length} entries
        </span>
      </div>
      <div className="grid gap-3.5 mt-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((e) => (
          <article key={e.title} className={cardCls}>
            <span className={tagCls}>{e.tag}</span>
            <h3 className="font-bold mt-0 mb-1.5 leading-snug">{e.title}</h3>
            <Plain text={PLAIN_LIBRARY[e.title]} />
            <p className="text-[var(--dim)] text-[0.93rem] leading-relaxed m-0">
              {e.body}
            </p>
            {e.cmd ? <CmdBlock cmd={e.cmd} /> : null}
            {e.meta ? (
              <div className="font-mono text-[0.78rem] text-[var(--dim)] mt-1.5">
                {e.meta}
              </div>
            ) : null}
            {e.links ? (
              <div className="mt-3 pt-3 border-t border-dashed border-[var(--border)]">
                <span className="font-mono text-[0.68rem] font-semibold tracking-wider uppercase text-[var(--dim)]">
                  Read the original
                </span>
                <LabLinks links={e.links} />
              </div>
            ) : (
              <Practise links={labsFor(e)} />
            )}
          </article>
        ))}
      </div>
      {shown.length === 0 ? (
        <div className="text-center text-[var(--dim)] py-6 border border-dashed border-[var(--border)] rounded-xl mt-4">
          No matches.
        </div>
      ) : null}
      <GlossaryFold />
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
        <div key={s.n} className={cardCls}>
          <span className={tagCls}>{s.n}</span>
          <h3 className="font-bold mt-0 mb-1.5 leading-snug">{s.title}</h3>
          <Plain text={PLAIN_METHOD_STEPS[s.title]} />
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
  links,
}: {
  title: string;
  links: LabLink[];
}) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl px-[18px] py-4 mt-[18px]">
      <h3 className="font-bold mt-0 mb-1.5">{title}</h3>
      <LabLinks links={links} />
    </div>
  );
}

function PlatformGrid({ items }: { items: typeof LAB_PLATFORMS }) {
  return (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p) => (
        <article key={p.title} className={cardCls}>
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
  );
}

function LabsTab() {
  return (
    <section aria-label="Labs">
      <SectionHead title="Labs" intro="Safe, legal practice targets built to be attacked. Start at step 01 and work down the route." />
      <h3 className="font-bold mt-4 mb-1.5">
        Route
      </h3>
      <StepsGrid steps={LAB_ROUTE} />
      <h3 className="font-bold mt-6 mb-1.5">Platforms</h3>
      <PlatformGrid items={LAB_PLATFORMS} />
      <h3 className="font-bold mt-6 mb-1.5">AI &amp; LLM labs</h3>
      <PlatformGrid items={AI_LABS} />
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
      <SectionHead title="Methodology" intro="The agreed order of a pentest: permission first, report last. Frameworks below are the published rulebooks testers follow." />
      <div className="mt-4">
        <StepsGrid steps={METHODOLOGY_STEPS} />
      </div>

      <SectionHead title="Frameworks" />
      <div className="grid gap-3.5 mt-4">
        {METHODOLOGY_FRAMEWORKS.map((f) => (
          <article key={f.name} className={cardCls}>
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
        title="Practise"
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
      <SectionHead title="OWASP Top 10 — 2021" intro="The ten most common website flaws, ranked by OWASP. Learn these and you understand most web attacks." />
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
                <Plain text={PLAIN_OWASP[id]} />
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
      <SectionHead title="Command Shelf" intro="Commands you type in a Linux terminal. Copy one, replace TARGET with your lab target, and run it only where you have permission." />
      <div className="grid gap-3.5 mt-4 sm:grid-cols-2 lg:grid-cols-3">
        {COMMANDS.map((x) => (
          <article key={x.t} className={cardCls}>
            <h3 className="font-bold mt-0 mb-1.5 leading-snug">{x.t}</h3>
            <Plain text={PLAIN_COMMANDS[x.t]} />
            <CmdBlock cmd={x.c} />
            <p className="text-[var(--dim)] text-[0.93rem] leading-relaxed m-0">
              {x.n}
            </p>
            <Practise links={cmdLabs(x.t)} />
          </article>
        ))}
      </div>
      <LabBox
        title="Practise"
        links={[
          ["OverTheWire — Bandit", "https://overthewire.org/wargames/bandit/"],
          ["TryHackMe — free rooms", "https://tryhackme.com/free-rooms"],
          ["HTB Academy", "https://academy.hackthebox.com"],
        ]}
      />
    </section>
  );
}

/* ---------- Linux Tools ---------- */

function LinuxToolsTab() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const query = q.trim().toLowerCase();
  // Search by description, not just name: every typed word must appear
  // somewhere in the tool's name, category, "In plain words" line or
  // commands, in any order — so "port scan" finds nmap ("Scan a
  // target: which ports are open…") even though the exact phrase
  // never appears. A trailing "s" is forgiven ("passwords" finds
  // "password hashes").
  const words = query.split(/\s+/).filter(Boolean);
  const shown = LINUX_TOOLS.filter((tool) => {
    if (cat !== "All" && tool.cat !== cat) return false;
    if (!words.length) return true;
    const text = [
      tool.name,
      tool.cat,
      tool.plain,
      tool.example ?? "",
      ...tool.basics,
    ]
      .join(" ")
      .toLowerCase();
    return words.every(
      (w) =>
        text.includes(w) ||
        (w.length > 3 && w.endsWith("s") && text.includes(w.slice(0, -1))),
    );
  });

  return (
    <section aria-label="Linux Tools">
      <SectionHead
        title="Linux Tools"
        intro="The well-known Linux tools, grouped by job. Search a tool or a task — try “grep”, “permissions” or “port scan”. Each card: plain words and basic commands."
      />
      <div className="bg-[var(--amber-bg)] border border-[var(--border)] rounded-xl px-[18px] py-3.5 mt-5 text-[0.94rem] leading-relaxed">
        <strong>Scope:</strong> only test systems you own or have written
        permission to test.
      </div>
      <div className="flex gap-2.5 flex-wrap items-center mt-5">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search Linux tools"
          aria-label="Search Linux tools"
          className="flex-1 min-w-60 px-3.5 py-2.5 border border-[var(--border)] rounded-[10px] bg-[var(--surface)] text-[var(--text)] text-[0.95rem] font-sans"
        />
        <span
          className="font-mono text-[0.82rem] text-[var(--dim)]"
          aria-live="polite"
        >
          {shown.length} of {LINUX_TOOLS.length} tools
        </span>
      </div>
      <div
        className="flex flex-wrap gap-1.5 mt-3"
        role="group"
        aria-label="Filter Linux tools by category"
      >
        {["All", ...LINUX_CATEGORIES].map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={cat === c}
            onClick={() => setCat(c)}
            className={`px-3 py-1.5 rounded-full border font-bold text-[0.85rem] cursor-pointer min-h-9 ${
              cat === c
                ? "bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent)]"
                : "bg-[var(--surface)] text-[var(--text)] border-[var(--border)]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      {LINUX_CATEGORIES.map((category) => {
        const tools = shown.filter((tool) => tool.cat === category);
        if (!tools.length) return null;
        return (
          <div key={category} className="mt-8">
            <h3 className="text-[1.25rem] font-extrabold leading-tight tracking-tight m-0">
              {category}{" "}
              <span className="font-mono text-[0.82rem] font-semibold text-[var(--dim)]">
                {tools.length} tools
              </span>
            </h3>
            <p className="text-[var(--dim)] text-[0.95rem] leading-relaxed mt-1.5 mb-0 max-w-[42rem]">
              {LINUX_CATEGORY_INTROS[category]}
            </p>
            <div className="grid gap-3.5 mt-4 lg:grid-cols-2">
              {tools.map((tool) => (
                <article key={tool.name} className={cardCls}>
                  <h4 className="font-mono font-bold mt-0 mb-1.5 leading-snug">
                    {tool.name}
                  </h4>
                  <Plain text={tool.plain} />
                  <ul className="list-none m-0 mt-2.5 p-0 grid gap-1.5">
                    {tool.basics.map((cmd) => (
                      <li key={cmd}>
                        <code className="font-mono text-[0.85rem] leading-relaxed text-[var(--code-text)] bg-[var(--code-bg)] rounded-md px-2.5 py-1.5 block [overflow-wrap:anywhere]">
                          {cmd}
                        </code>
                      </li>
                    ))}
                  </ul>
                  {tool.example ? (
                    <>
                      <h5 className="font-mono text-[0.68rem] font-semibold tracking-wider uppercase text-[var(--dim)] mt-3.5 mb-0">
                        Example
                      </h5>
                      <CmdBlock cmd={tool.example} />
                    </>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        );
      })}
      {shown.length === 0 ? (
        <div className="text-center text-[var(--dim)] py-6 border border-dashed border-[var(--border)] rounded-xl mt-4">
          No matches.
        </div>
      ) : null}
      <LabBox
        title="Practise"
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
      <SectionHead title="Ports" intro="A port is a numbered door on a computer; each service uses its own. An open port tells you what to test next." />
      <div className="grid gap-2 mt-4 sm:grid-cols-2 lg:grid-cols-3">
        {PORTS.map(([port, note]) => (
          <div
            key={port}
            className="flex gap-3 items-baseline bg-[var(--surface)] border border-[var(--border)] rounded-[10px] px-3.5 py-3"
          >
            <b className="font-mono text-[var(--accent)] text-[1.05rem] whitespace-nowrap">
              {port}
            </b>
            <span className="text-[0.92rem] leading-snug">
              <span className="block">{PLAIN_PORTS[port] ?? note}</span>
              <span className="block text-[var(--dim)] mt-0.5">{note}</span>
            </span>
          </div>
        ))}
      </div>
      <LabBox
        title="Practise — HTB Starting Point"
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
      <SectionHead title="Pre-flight Checklist" intro="Check these before any test. Permission and scope come first — no scope, no test." />
      <ul className="list-none m-0 mt-4 p-0 grid gap-2">
        {CHECKLIST.map((item) => (
          <li
            key={item}
            className="flex gap-3 items-start bg-[var(--surface)] border border-[var(--border)] rounded-[10px] px-4 py-3 text-[0.95rem] leading-relaxed"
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
        title="Local lab"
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
      <SectionHead title="Sources" intro="Where this material comes from, and where to read the originals." />
      <div className="grid gap-3.5 mt-4 sm:grid-cols-2 lg:grid-cols-3">
        {SOURCES.map((s) => (
          <div key={s.title} className={cardCls}>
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

  const goto = (next: TabId) => {
    setTab(next);
    window.scrollTo(0, 0);
  };

  const groups: { label: string; ids: TabId[] }[] = [
    { label: "Learn", ids: ["today", "library", "cert-quiz"] },
    { label: "Practise", ids: ["labs", "methodology", "owasp"] },
    { label: "Reference", ids: ["commands", "linux-tools", "ports", "checklist", "sources"] },
  ];

  return (
    <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start max-w-[1280px] mx-auto">
      <nav
        aria-label="Sections"
        className="lg:sticky lg:top-0 lg:h-screen bg-[var(--nav-bg)] text-white px-3.5 sm:px-5 lg:px-4 py-3 lg:py-6"
      >
        <p className="font-extrabold leading-tight m-0 text-[1.02rem]">
          Penetration Testing
          <span className="block text-[#2dffc4] text-[0.82rem] font-bold">
            Study Platform
          </span>
        </p>
        <div
          className="flex lg:flex-col gap-1.5 mt-3 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0 [-webkit-overflow-scrolling:touch]"
          role="tablist"
          aria-label="Choose a section"
        >
          {groups.map((g) => (
            <div key={g.label} className="contents lg:block lg:mb-4">
              <p className="hidden lg:block font-mono text-[0.68rem] font-semibold tracking-widest uppercase text-[#8b91ad] m-0 mb-1.5 px-3">
                {g.label}
              </p>
              <div className="contents lg:flex lg:flex-col lg:gap-1">
                {g.ids.map((id) => {
                  const t = TABS.find((x) => x.id === id);
                  if (!t) return null;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={tab === t.id}
                      onClick={() => goto(t.id)}
                      className={`whitespace-nowrap text-left px-3.5 py-2 rounded-full lg:rounded-xl font-bold text-[0.88rem] cursor-pointer min-h-10 shrink-0 border ${
                        tab === t.id
                          ? "bg-[var(--nav-active)] text-[#2dffc4] border-[#2dffc4] shadow-[0_0_14px_rgba(45,255,196,0.35)]"
                          : "bg-transparent text-[var(--nav-text)] border-white/15 lg:border-transparent"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>
      <main className="min-w-0 px-3.5 sm:px-6 pb-16 pt-2 lg:pt-4">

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
      {tab === "linux-tools" ? <LinuxToolsTab /> : null}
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
      </main>
    </div>
  );
}
