import React, { useEffect, useMemo, useRef, useState } from "react";
import { PROMPT_TIMER_SECONDS, ROUND_SIZE } from "../config";
import { matchAnswer } from "../lib/match";
import { getPromptClues, getTierCounts } from "../lib/scoring";
import { savePendingSuggestion } from "../lib/storage";
import { Answer, Prompt } from "../types/content";

interface PromptCardProps {
  prompt: Prompt;
  promptIndex: number;
  todayDateKey: string;
  onResolved: (result: {
    playerInput: string;
    matchedAnswer: Answer | null;
    timedOut: boolean;
  }) => void;
}

export const PromptCard: React.FC<PromptCardProps> = ({
  prompt,
  promptIndex,
  todayDateKey,
  onResolved,
}) => {
  const [inputVal, setInputVal] = useState("");
  const [fuzzyCandidate, setFuzzyCandidate] = useState<Answer | null>(null);
  const [remainingMs, setRemainingMs] = useState(PROMPT_TIMER_SECONDS * 1000);
  const [triedGuesses, setTriedGuesses] = useState<string[]>([]);
  const [shakeTrigger, setShakeTrigger] = useState(false);
  const [clueLevel, setClueLevel] = useState<0 | 1 | 2>(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const resolvedRef = useRef(false);
  const latestInputRef = useRef("");
  const lastSubmittedGuessRef = useRef("");
  const pausedForFuzzyRef = useRef(false);

  const tierCounts = useMemo(
    () => getTierCounts(prompt.answers),
    [prompt.answers]
  );
  const clues = useMemo(() => getPromptClues(prompt.answers), [prompt.answers]);

  useEffect(() => {
    latestInputRef.current = inputVal;
  }, [inputVal]);

  useEffect(() => {
    pausedForFuzzyRef.current = Boolean(fuzzyCandidate);
  }, [fuzzyCandidate]);

  // Autofocus on mount and when returning from fuzzy "No" or missed guess
  useEffect(() => {
    if (!fuzzyCandidate) {
      inputRef.current?.focus();
    }
  }, [prompt.id, fuzzyCandidate, triedGuesses.length]);

  // Countdown timer that pauses while fuzzy confirmation is open
  useEffect(() => {
    resolvedRef.current = false;
    setRemainingMs(PROMPT_TIMER_SECONDS * 1000);
    setTriedGuesses([]);
    setClueLevel(0);
    lastSubmittedGuessRef.current = "";

    let lastTick = Date.now();
    const interval = window.setInterval(() => {
      const now = Date.now();
      const dt = now - lastTick;
      lastTick = now;

      // Pause clock while player is reading "Did you mean ...?"
      if (pausedForFuzzyRef.current) {
        return;
      }

      setRemainingMs((prev) => {
        const next = Math.max(0, prev - dt);
        if (next <= 0 && !resolvedRef.current) {
          resolvedRef.current = true;
          window.clearInterval(interval);
          const fallbackInput =
            latestInputRef.current.trim() || lastSubmittedGuessRef.current;
          window.setTimeout(() => {
            onResolved({
              playerInput: fallbackInput,
              matchedAnswer: null,
              timedOut: true,
            });
          }, 0);
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [prompt.id, onResolved]);

  const triggerRejectionFeedback = (guess: string) => {
    lastSubmittedGuessRef.current = guess;
    savePendingSuggestion(prompt.id, guess, todayDateKey);
    setTriedGuesses((prev) =>
      prev.includes(guess) ? prev : [...prev, guess]
    );
    setInputVal("");
    setShakeTrigger(false);
    window.requestAnimationFrame(() => {
      setShakeTrigger(true);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (resolvedRef.current) return;
    const trimmed = inputVal.trim();
    if (!trimmed) return;

    const outcome = matchAnswer(trimmed, prompt.answers);
    if (outcome.status === "exact" || outcome.status === "keywords") {
      resolvedRef.current = true;
      onResolved({
        playerInput: trimmed,
        matchedAnswer: outcome.answer,
        timedOut: false,
      });
    } else if (outcome.status === "fuzzy") {
      setFuzzyCandidate(outcome.answer);
    } else {
      // Let the player keep guessing until the timer runs out
      triggerRejectionFeedback(trimmed);
    }
  };

  const handleFuzzyYes = () => {
    if (resolvedRef.current || !fuzzyCandidate) return;
    resolvedRef.current = true;
    onResolved({
      playerInput: inputVal.trim(),
      matchedAnswer: fuzzyCandidate,
      timedOut: false,
    });
  };

  const handleFuzzyNo = () => {
    setFuzzyCandidate(null);
  };

  const handleSkip = () => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    const fallbackInput =
      inputVal.trim() || lastSubmittedGuessRef.current || "";
    onResolved({
      playerInput: fallbackInput,
      matchedAnswer: null,
      timedOut: false,
    });
  };

  const handleRevealClue = () => {
    setClueLevel((prev) => (prev < 2 ? ((prev + 1) as 1 | 2) : 2));
    inputRef.current?.focus();
  };

  const progressPct = Math.max(
    0,
    Math.min(100, (remainingMs / (PROMPT_TIMER_SECONDS * 1000)) * 100)
  );
  const secondsLeft = Math.ceil(remainingMs / 1000);

  return (
    <div className="w-full border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]">
      {/* Prompt index & category header + seconds */}
      <div className="flex items-center justify-between text-xs text-[#5C3D24] mb-2">
        <div>
          <span className="font-pixel text-[10px] text-[#1A1612]">
            PROMPT {promptIndex + 1}/{ROUND_SIZE}
          </span>
          <span className="mx-1.5" aria-hidden="true">
            ·
          </span>
          <span className="font-semibold">{prompt.category}</span>
        </div>
        <span className="font-pixel text-[10px] tabular-nums text-[#96281B]">
          {fuzzyCandidate ? `${secondsLeft}s (PAUSED)` : `${secondsLeft}s`}
        </span>
      </div>

      {/* 30-second timer bar */}
      <div
        className="w-full h-2.5 bg-[#D4C5A9] border border-[#1A1612] mb-3 overflow-hidden"
        role="progressbar"
        aria-label="Time remaining"
        aria-valuenow={secondsLeft}
        aria-valuemin={0}
        aria-valuemax={PROMPT_TIMER_SECONDS}
      >
        <div
          className="h-full bg-[#C0392B] transition-transform duration-100 origin-left"
          style={{ transform: `scaleX(${progressPct / 100})` }}
        />
      </div>

      {/* Large prompt text */}
      <h2 className="text-xl font-bold leading-snug text-[#1A1612] mb-2">
        {prompt.prompt}
      </h2>

      {/* Dossier Answer Distribution Line */}
      <div className="text-xs text-[#5C3D24] mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="font-semibold text-[#1A1612]">In this file:</span>
        <span>{tierCounts.common} Common (+10)</span>
        <span aria-hidden="true">·</span>
        <span>{tierCounts.uncommon} Uncommon (+25)</span>
        <span aria-hidden="true">·</span>
        <span>{tierCounts.rare} Rare (+50)</span>
        {tierCounts.deep > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#96281B]">
              {tierCounts.deep} Deep (+100)
            </span>
          </>
        )}
      </div>

      {/* Progressive Dossier Clues (when requested) */}
      {clueLevel > 0 && clues.length > 0 && (
        <div
          className="mb-3 border-2 border-[#1A1612] bg-[#E8DCC4] p-2.5 text-xs space-y-2"
          role="region"
          aria-label="Declassified Clues"
        >
          {clues.slice(0, clueLevel).map((clue, idx) => (
            <div
              key={idx}
              className={
                idx > 0 ? "border-t border-[#D4C5A9] pt-2" : undefined
              }
            >
              <div className="flex items-center justify-between font-bold text-[#5C3D24] mb-0.5">
                <span>
                  Lead #{idx + 1} ({clue.tierLabel} · +{clue.feet} ft)
                </span>
                <span className="font-mono tracking-wider text-[#1A1612]">
                  {clue.maskedName}
                </span>
              </div>
              <p className="text-[#1A1612] leading-snug">{clue.factHint}</p>
            </div>
          ))}
        </div>
      )}

      {/* Fuzzy confirmation prompt OR Input form */}
      {fuzzyCandidate ? (
        <div
          className="border-2 border-[#1A1612] bg-[#E8DCC4] p-3 mb-2"
          role="region"
          aria-label="Fuzzy match confirmation"
        >
          <p className="text-sm font-medium text-[#1A1612] mb-3">
            Did you mean <em className="font-bold">{fuzzyCandidate.text}</em>?
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleFuzzyYes}
              className="min-h-[44px] flex-1 border-2 border-[#1A1612] bg-[#3B5E2B] px-4 py-2 font-pixel text-xs text-[#F4EBD9] shadow-[2px_2px_0px_#1A1612] hover:bg-[#2F4B22] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={handleFuzzyNo}
              className="min-h-[44px] flex-1 border-2 border-[#1A1612] bg-[#D4C5A9] px-4 py-2 font-pixel text-xs text-[#1A1612] shadow-[2px_2px_0px_#1A1612] hover:bg-[#C5B393] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              No
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className={shakeTrigger ? "animate-input-shake" : ""}>
            <label htmlFor="dig-answer-input" className="sr-only">
              Your answer
            </label>
            <input
              id="dig-answer-input"
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Type an answer..."
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="w-full min-h-[48px] border-2 border-[#1A1612] bg-[#FFFDF9] px-3 py-2.5 text-base text-[#1A1612] placeholder-[#7A6B58] focus:outline-none focus:ring-2 focus:ring-[#C0392B]"
            />
          </div>

          {/* Non-punishing feedback when a guess wasn't in the files */}
          {triedGuesses.length > 0 && (
            <div
              role="status"
              aria-live="polite"
              className="border border-[#C0392B] bg-[#F9E4E1] px-2.5 py-1.5 text-xs text-[#96281B]"
            >
              <span className="font-bold">
                &ldquo;{triedGuesses[triedGuesses.length - 1]}&rdquo; isn&apos;t
                in this file—keep digging while time remains!
              </span>
              {triedGuesses.length > 1 && (
                <div className="text-[11px] text-[#5C3D24] mt-0.5">
                  Tried: {triedGuesses.join(", ")}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSkip}
                className="min-h-[44px] px-2 text-xs font-semibold text-[#5C3D24] underline hover:text-[#1A1612] cursor-pointer whitespace-nowrap"
              >
                Skip
              </button>

              {clueLevel < clues.length && (
                <button
                  type="button"
                  onClick={handleRevealClue}
                  className="min-h-[44px] border-2 border-[#1A1612] bg-[#E8DCC4] px-3 py-1.5 text-xs font-bold text-[#1A1612] shadow-[2px_2px_0px_#1A1612] hover:bg-[#D4C5A9] cursor-pointer whitespace-nowrap"
                >
                  {clueLevel === 0 ? "Clue" : "Deep Clue"}
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={inputVal.trim().length === 0}
              className="min-h-[48px] border-2 border-[#1A1612] bg-[#C0392B] px-6 py-2.5 font-pixel text-xs text-[#F4EBD9] shadow-[3px_3px_0px_#1A1612] hover:bg-[#A52F23] disabled:opacity-50 disabled:cursor-not-allowed active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              Dig
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
