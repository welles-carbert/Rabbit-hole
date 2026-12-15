import React, { useEffect, useRef, useState } from "react";
import { MAX_GUESSES_PER_PROMPT, ROUND_SIZE } from "../config";
import { matchAnswer } from "../lib/match";
import { maskMostCommonClue } from "../lib/scoring";
import { HoleAnswer, HoleLevel } from "../types/content";

interface PromptCardProps {
  level: HoleLevel;
  levelIndex: number;
  onResolved: (payload: {
    playerInput: string;
    matchedAnswer: HoleAnswer | null;
    outOfGuesses: boolean;
  }) => void;
}

export const PromptCard: React.FC<PromptCardProps> = ({
  level,
  levelIndex,
  onResolved,
}) => {
  const [input, setInput] = useState("");
  const [triesLeft, setTriesLeft] = useState(MAX_GUESSES_PER_PROMPT);
  const [missNotice, setMissNotice] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [fuzzyCandidate, setFuzzyCandidate] = useState<HoleAnswer | null>(null);
  const [fuzzyInputSnapshot, setFuzzyInputSnapshot] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [levelIndex]);

  const triggerShake = () => {
    setShaking(false);
    window.requestAnimationFrame(() => {
      setShaking(true);
      window.setTimeout(() => setShaking(false), 380);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const result = matchAnswer(trimmed, level.answers);

    if (result.status === "exact") {
      onResolved({
        playerInput: trimmed,
        matchedAnswer: result.answer,
        outOfGuesses: false,
      });
      return;
    }

    if (result.status === "fuzzy") {
      setFuzzyCandidate(result.answer);
      setFuzzyInputSnapshot(trimmed);
      setMissNotice(false);
      return;
    }

    // Guess not on the list -> consumes 1 try
    const nextTries = triesLeft - 1;
    setTriesLeft(nextTries);
    setMissNotice(true);
    triggerShake();

    if (nextTries <= 0) {
      onResolved({
        playerInput: trimmed,
        matchedAnswer: null,
        outOfGuesses: true,
      });
      return;
    }

    setInput("");
    inputRef.current?.focus();
  };

  const handleConfirmFuzzy = () => {
    if (!fuzzyCandidate) return;
    onResolved({
      playerInput: fuzzyInputSnapshot,
      matchedAnswer: fuzzyCandidate,
      outOfGuesses: false,
    });
  };

  const handleRejectFuzzy = () => {
    // Yes/No do NOT use a try
    setFuzzyCandidate(null);
    setFuzzyInputSnapshot("");
    inputRef.current?.focus();
  };

  const handleGiveUp = () => {
    onResolved({
      playerInput: input.trim(),
      matchedAnswer: null,
      outOfGuesses: false,
    });
  };

  const missesUsed = MAX_GUESSES_PER_PROMPT - triesLeft;
  const mostCommon = level.answers[0];
  const showClueLine = missesUsed >= 2 && Boolean(mostCommon);

  return (
    <section
      aria-label="Current prompt"
      className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]"
    >
      {/* Top row: Level name · X/5 + 3 small pips for tries left */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="font-pixel text-[11px] text-[#5C3D24] tracking-tight tabular-nums">
          {level.level} · {levelIndex + 1}/{ROUND_SIZE}
        </span>

        <div
          className="flex items-center gap-1.5"
          aria-label={`${triesLeft} of ${MAX_GUESSES_PER_PROMPT} tries left`}
        >
          {Array.from({ length: MAX_GUESSES_PER_PROMPT }).map((_, idx) => {
            const filled = idx < triesLeft;
            return (
              <span
                key={idx}
                className={`inline-block w-2.5 h-2.5 border border-[#1A1612] ${
                  filled ? "bg-[#C0392B]" : "bg-[#D4C5A9]"
                }`}
                aria-hidden="true"
              />
            );
          })}
        </div>
      </div>

      {/* Big prompt text */}
      <h2 className="text-xl sm:text-2xl font-extrabold leading-snug text-[#1A1612] mb-4">
        {level.prompt}
      </h2>

      {/* Fuzzy confirmation (swaps input row so prompt stays uncluttered; neither Yes/No uses a try) */}
      {fuzzyCandidate ? (
        <div
          role="alert"
          className="border-2 border-[#1A1612] bg-[#E8DCC4] p-3.5 text-sm"
        >
          <p className="font-bold mb-3">
            Did you mean{" "}
            <span className="underline decoration-[#C0392B] decoration-2">
              {fuzzyCandidate.name}
            </span>
            ?
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleConfirmFuzzy}
              className="flex-1 min-h-[44px] border-2 border-[#1A1612] bg-[#C0392B] px-4 py-2 font-pixel text-xs text-[#F4EBD9] shadow-[2px_2px_0px_#1A1612] hover:bg-[#A52F23] cursor-pointer whitespace-nowrap"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={handleRejectFuzzy}
              className="flex-1 min-h-[44px] border-2 border-[#1A1612] bg-[#F4EBD9] px-4 py-2 font-pixel text-xs text-[#1A1612] shadow-[2px_2px_0px_#1A1612] hover:bg-[#E8DCC4] cursor-pointer whitespace-nowrap"
            >
              No
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Input + Dig button on the same row */}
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

          {/* Miss feedback & after-2nd-miss clue line */}
          <div className="mt-2.5 min-h-[20px] space-y-1">
            {missNotice && (
              <p
                role="status"
                className="text-xs font-bold text-[#96281B]"
              >
                Not in the files
              </p>
            )}
            {showClueLine && mostCommon && (
              <p
                data-clue="true"
                className="text-xs font-mono font-bold text-[#5C3D24] tracking-wide"
              >
                {maskMostCommonClue(mostCommon.name)} (common)
              </p>
            )}
          </div>

          {/* Small Give up text link under the input */}
          <div className="mt-2 text-center">
            <button
              type="button"
              onClick={handleGiveUp}
              className="py-1.5 px-2 text-xs font-semibold text-[#5C3D24] underline hover:text-[#1A1612] cursor-pointer"
            >
              Give up
            </button>
          </div>
        </>
      )}
    </section>
  );
};
