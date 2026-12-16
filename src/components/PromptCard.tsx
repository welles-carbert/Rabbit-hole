import React, { useEffect, useMemo, useRef, useState } from "react";
import { PROMPT_DURATION_SECONDS, ROUND_SIZE } from "../config";
import { matchAnswer, normalizeText } from "../lib/match";
import { PromptAnswer, PromptFile } from "../types/content";

interface PromptCardProps {
  promptFile: PromptFile;
  promptIndex: number;
  isPracticeMode?: boolean;
  onResolved: (payload: {
    playerInput: string;
    matchedAnswer: PromptAnswer | null;
    timedOut: boolean;
    skipped: boolean;
  }) => void;
}

const DURATION_MS = PROMPT_DURATION_SECONDS * 1000;

export const PromptCard: React.FC<PromptCardProps> = ({
  promptFile,
  promptIndex,
  isPracticeMode = false,
  onResolved,
}) => {
  const [input, setInput] = useState("");
  const [missNotice, setMissNotice] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [remainingFraction, setRemainingFraction] = useState(1);

  // Live correction (rule book R3.8): while typing, show the answer the guess
  // will count as, so the player sees "Houdni" become "Harry Houdini" before pressing Dig.
  const liveMatch = useMemo(() => {
    const norm = normalizeText(input);
    if (norm.length < 3) return null;
    const outcome = matchAnswer(input, promptFile.answers);
    if (outcome.status === "none") return null;
    if (normalizeText(outcome.answer.name) === norm) return null; // already spelled right
    return outcome.answer;
  }, [input, promptFile.answers]);

  const inputRef = useRef<HTMLInputElement>(null);
  const latestInputRef = useRef("");
  const resolvedRef = useRef(false);
  const onResolvedRef = useRef(onResolved);

  useEffect(() => {
    onResolvedRef.current = onResolved;
  }, [onResolved]);

  // Focus input when prompt mounts
  useEffect(() => {
    inputRef.current?.focus();
  }, [promptFile.id, promptIndex]);

  // 25-second continuous countdown bar (starts immediately, keeps running while typing, no seconds number)
  useEffect(() => {
    resolvedRef.current = false;
    const startTime = Date.now();
    let rafId = 0;

    const tick = () => {
      if (resolvedRef.current) return;
      const elapsed = Date.now() - startTime;
      const frac = Math.max(0, 1 - elapsed / DURATION_MS);
      setRemainingFraction(frac);

      if (elapsed >= DURATION_MS) {
        resolvedRef.current = true;
        onResolvedRef.current({
          playerInput: latestInputRef.current.trim(),
          matchedAnswer: null,
          timedOut: true,
          skipped: false,
        });
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [promptFile.id, promptIndex]);

  const triggerShake = () => {
    setShaking(false);
    window.requestAnimationFrame(() => {
      setShaking(true);
      window.setTimeout(() => setShaking(false), 360);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (resolvedRef.current) return;
    const trimmed = input.trim();
    if (!trimmed) return;

    const outcome = matchAnswer(trimmed, promptFile.answers);

    // Accept exact AND close fuzzy matches straight away (no "Did you mean" pop-up)
    if (outcome.status === "exact" || outcome.status === "fuzzy") {
      resolvedRef.current = true;
      onResolvedRef.current({
        playerInput: trimmed,
        matchedAnswer: outcome.answer,
        timedOut: false,
        skipped: false,
      });
      return;
    }

    // Wrong guess: short shake, "Not in the files", clear input, timer keeps running
    setMissNotice(true);
    triggerShake();
    setInput("");
    latestInputRef.current = "";
    inputRef.current?.focus();
  };

  const handleSkip = () => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    onResolvedRef.current({
      playerInput: latestInputRef.current.trim(),
      matchedAnswer: null,
      timedOut: false,
      skipped: true,
    });
  };

  const barColor =
    remainingFraction <= 0.2
      ? "bg-[#C0392B]"
      : remainingFraction <= 0.45
      ? "bg-[#D9A441]"
      : "bg-[#4A5D23]";

  return (
    <section
      aria-label="Current prompt"
      className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]"
    >
      {/* Top row: prompt counter (e.g. "3/7") + topic label */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="font-pixel text-[11px] text-[#5C3D24] tracking-tight tabular-nums">
          {isPracticeMode
            ? `Practice #${promptIndex + 1}`
            : `${promptIndex + 1}/${ROUND_SIZE}`}
        </span>
        <span className="text-[11px] font-bold uppercase tracking-wide text-[#5C3D24]">
          {promptFile.topic}
        </span>
      </div>

      {/* Thin 25-second timer bar (NO seconds number) */}
      <div
        role="progressbar"
        aria-label="Time remaining"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(remainingFraction * 100)}
        data-timer-bar="true"
        className="w-full h-2 border border-[#1A1612] bg-[#D4C5A9] overflow-hidden mb-4"
      >
        <div
          data-timer-fill="true"
          className={`h-full origin-left ${barColor}`}
          style={{ width: `${(remainingFraction * 100).toFixed(2)}%` }}
        />
      </div>

      {/* Big prompt text */}
      <h2 className="text-xl sm:text-2xl font-extrabold leading-snug text-[#1A1612] mb-4">
        {promptFile.prompt}
      </h2>

      {/* Input + Dig button on the same row (Tappable #1 and #2) */}
      <form onSubmit={handleSubmit} className="flex items-stretch gap-2">
        <label htmlFor="rabbit-hole-guess" className="sr-only">
          Type your answer
        </label>
        <input
          ref={inputRef}
          id="rabbit-hole-guess"
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            latestInputRef.current = e.target.value;
            if (missNotice) setMissNotice(false);
          }}
          placeholder="Type your answer..."
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className={`flex-1 min-w-0 min-h-[46px] border-2 border-[#1A1612] bg-[#FFFDF9] px-3 py-2 text-base font-medium text-[#1A1612] placeholder-[#8B6F4E] focus:outline-none focus:ring-2 focus:ring-[#C0392B] ${
            shaking ? "animate-shake border-[#C0392B]" : ""
          }`}
        />

        <button
          type="submit"
          className="shrink-0 min-h-[46px] border-2 border-[#1A1612] bg-[#C0392B] px-4 py-2 font-pixel text-xs text-[#F4EBD9] shadow-[3px_3px_0px_#1A1612] hover:bg-[#A52F23] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
        >
          Dig
        </button>
      </form>

      {/* Live correction, or the invalid-guess notice */}
      <div className="mt-2 min-h-[18px]">
        {liveMatch && !missNotice && (
          <p aria-live="polite" className="text-xs font-bold text-[#4A5D23]">
            ↳ {liveMatch.name}
          </p>
        )}
        {missNotice && (
          <p role="status" className="text-xs font-bold text-[#96281B]">
            Not in the files
          </p>
        )}
      </div>

      {/* Small Skip text link under input (Tappable #3 — nothing else tappable) */}
      <div className="mt-1 text-center">
        <button
          type="button"
          onClick={handleSkip}
          className="py-1.5 px-2 text-xs font-semibold text-[#5C3D24] underline hover:text-[#1A1612] cursor-pointer"
        >
          Skip
        </button>
      </div>
    </section>
  );
};
