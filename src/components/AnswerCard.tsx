import React, { useCallback, useEffect, useRef } from "react";
import { ANSWER_CARD_AUTO_ADVANCE_MS } from "../config";
import { getMostCommonAnswers } from "../lib/scoring";
import { PromptFile, PromptRunResult, Tier } from "../types/content";

interface AnswerCardProps {
  promptFile: PromptFile;
  result: PromptRunResult;
  isPracticeMode?: boolean;
  onNext: () => void;
  onExitPractice?: () => void;
}

const TIER_STYLES: Record<Tier, { label: string; bg: string; text: string }> = {
  common: { label: "COMMON", bg: "bg-[#8B6F4E]", text: "text-[#F4EBD9]" },
  uncommon: { label: "UNCOMMON", bg: "bg-[#D9A441]", text: "text-[#1A1612]" },
  rare: { label: "RARE", bg: "bg-[#C0392B]", text: "text-[#F4EBD9]" },
  deep: { label: "DEEP", bg: "bg-[#1A1612]", text: "text-[#E6B85C]" },
  gem: { label: "GEM", bg: "bg-[#1B4F72]", text: "text-[#F4EBD9]" },
};

export const AnswerCard: React.FC<AnswerCardProps> = ({
  promptFile,
  result,
  isPracticeMode = false,
  onNext,
  onExitPractice,
}) => {
  const advancedRef = useRef(false);
  const onNextRef = useRef(onNext);

  useEffect(() => {
    onNextRef.current = onNext;
  }, [onNext]);

  const handleAdvance = useCallback(() => {
    if (advancedRef.current) return;
    advancedRef.current = true;
    onNextRef.current();
  }, []);

  // Auto-advance after 2.5 seconds; tapping anywhere on the card moves on sooner
  useEffect(() => {
    advancedRef.current = false;
    const timer = window.setTimeout(() => {
      handleAdvance();
    }, ANSWER_CARD_AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [handleAdvance, promptFile.id, result.playerInput]);

  const totalAnswers = promptFile.answers.length;
  const matched = result.matchedAnswer;

  if (matched && result.tier !== "miss") {
    const tierStyle = TIER_STYLES[result.tier];
    const isGem = result.tier === "gem";

    return (
      <section
        aria-label="Answer card"
        data-answer-card="true"
        onClick={handleAdvance}
        className={`border-2 border-[#1A1612] ${
          isGem ? "bg-[#FBF3DC]" : "bg-[#F4EBD9]"
        } p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612] space-y-2.5 cursor-pointer select-none`}
      >
        {/* Tier badge + feet */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block border-2 border-[#1A1612] px-2.5 py-1 font-pixel text-[10px] ${tierStyle.bg} ${tierStyle.text}`}
            >
              {isGem ? "💎 GEM" : tierStyle.label}
            </span>
          </div>
          <span className="font-pixel text-sm text-[#1A1612] tabular-nums">
            +{result.feet} ft
          </span>
        </div>

        {/* Answer name + one-line description */}
        <div>
          <h2 className="text-xl font-extrabold leading-tight text-[#1A1612]">
            {matched.name}
          </h2>
          {matched.desc && (
            <p className="mt-1 text-sm text-[#3B2E22] leading-snug line-clamp-2">
              {matched.desc}
            </p>
          )}
        </div>

        {/* Hand-written Gem fact stamp */}
        {isGem && matched.fact && (
          <div
            data-gem-fact="true"
            className="border-2 border-[#1B4F72] bg-[#EAF2F8] px-3 py-2 text-xs font-semibold text-[#154360] leading-snug"
          >
            <span className="font-pixel text-[9px] uppercase tracking-wide mr-1.5">
              GEM FILE:
            </span>
            {matched.fact}
          </div>
        )}

        {/* Rank line + ONLY Source is a link */}
        <div className="flex items-center justify-between gap-2 border-t border-[#D4C5A9] pt-2 text-xs">
          <span className="font-bold text-[#5C3D24] tabular-nums">
            #{matched.rank} of {totalAnswers} in the files
          </span>
          <a
            href={matched.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="font-bold text-[#96281B] underline hover:text-[#1A1612] whitespace-nowrap py-1"
          >
            Source
          </a>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#5C3D24]">
          <span>Tap anywhere to continue</span>
          {isPracticeMode && onExitPractice && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                advancedRef.current = true;
                onExitPractice();
              }}
              className="font-bold underline hover:text-[#1A1612] cursor-pointer"
            >
              End practice
            </button>
          )}
        </div>
      </section>
    );
  }

  // Time-out or Skip card
  const commonExamples = getMostCommonAnswers(promptFile.answers, 3);

  return (
    <section
      aria-label="Answer card"
      data-answer-card="true"
      onClick={handleAdvance}
      className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612] space-y-3 cursor-pointer select-none"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-block border-2 border-[#1A1612] bg-[#D4C5A9] px-2.5 py-1 font-pixel text-[10px] text-[#5C3D24]">
          {result.skipped ? "SKIPPED" : "TIME'S UP"}
        </span>
        <span className="font-pixel text-sm text-[#5C3D24] tabular-nums">
          0 ft
        </span>
      </div>

      <p className="text-sm font-semibold text-[#1A1612] leading-relaxed">
        Time&apos;s up. People usually say:{" "}
        <span className="font-extrabold">
          {commonExamples.map((a) => a.name).join(", ")}
        </span>
      </p>

      <div className="flex items-center justify-between border-t border-[#D4C5A9] pt-2 text-[11px] text-[#5C3D24]">
        <span>Tap anywhere to continue</span>
        {isPracticeMode && onExitPractice && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              advancedRef.current = true;
              onExitPractice();
            }}
            className="font-bold underline hover:text-[#1A1612] cursor-pointer"
          >
            End practice
          </button>
        )}
      </div>
    </section>
  );
};
