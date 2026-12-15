import React from "react";
import { getDeepestAnswer, getMostCommonAnswers } from "../lib/scoring";
import { HoleLevel, LevelResult, Tier } from "../types/content";

interface AnswerCardProps {
  level: HoleLevel;
  result: LevelResult;
  onNext: () => void;
}

const TIER_STYLES: Record<Tier, { label: string; bg: string; text: string }> = {
  common: { label: "COMMON", bg: "bg-[#8B6F4E]", text: "text-[#F4EBD9]" },
  uncommon: { label: "UNCOMMON", bg: "bg-[#D9A441]", text: "text-[#1A1612]" },
  rare: { label: "RARE", bg: "bg-[#C0392B]", text: "text-[#F4EBD9]" },
  deep: { label: "DEEP", bg: "bg-[#1A1612]", text: "text-[#E6B85C]" },
};

export const AnswerCard: React.FC<AnswerCardProps> = ({
  level,
  result,
  onNext,
}) => {
  const totalAnswers = level.answers.length;
  const matched = result.matchedAnswer;

  if (matched && result.tier !== "miss") {
    const tierStyle = TIER_STYLES[result.tier];
    const deepest = getDeepestAnswer(level.answers);

    return (
      <section
        aria-label="Answer card"
        className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612] space-y-3"
      >
        {/* Tier badge + feet */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-block border-2 border-[#1A1612] px-2.5 py-1 font-pixel text-[10px] ${tierStyle.bg} ${tierStyle.text}`}
          >
            {tierStyle.label}
          </span>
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

        {/* Rank line + Source link */}
        <div className="flex items-center justify-between gap-2 border-y border-[#D4C5A9] py-2 text-xs">
          <span className="font-bold text-[#5C3D24] tabular-nums">
            #{matched.rank} of {totalAnswers} in the files
          </span>
          <a
            href={matched.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#96281B] underline hover:text-[#1A1612] whitespace-nowrap"
          >
            Source
          </a>
        </div>

        {/* Deepest answer plain-text line */}
        {deepest && (
          <p className="text-xs text-[#5C3D24] leading-snug">
            <span className="font-bold">Deepest answer:</span> {deepest.name} (#
            {deepest.rank} of {totalAnswers})
          </p>
        )}

        {/* Next button */}
        <button
          type="button"
          onClick={onNext}
          className="w-full min-h-[46px] border-2 border-[#1A1612] bg-[#C0392B] px-5 py-2.5 font-pixel text-xs text-[#F4EBD9] shadow-[3px_3px_0px_#1A1612] hover:bg-[#A52F23] active:translate-y-0.5 cursor-pointer"
        >
          Next
        </button>
      </section>
    );
  }

  // Miss / Give up card
  const commonExamples = getMostCommonAnswers(level.answers, 3);

  return (
    <section
      aria-label="Answer card"
      className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612] space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-block border-2 border-[#1A1612] bg-[#D4C5A9] px-2.5 py-1 font-pixel text-[10px] text-[#5C3D24]">
          MISS
        </span>
        <span className="font-pixel text-sm text-[#5C3D24] tabular-nums">
          0 ft
        </span>
      </div>

      <p className="text-sm font-semibold text-[#1A1612] leading-relaxed">
        The files had {totalAnswers} answers. People usually say:{" "}
        <span className="font-extrabold">
          {commonExamples.map((a) => a.name).join(", ")}
        </span>
        .
      </p>

      <button
        type="button"
        onClick={onNext}
        className="w-full min-h-[46px] border-2 border-[#1A1612] bg-[#C0392B] px-5 py-2.5 font-pixel text-xs text-[#F4EBD9] shadow-[3px_3px_0px_#1A1612] hover:bg-[#A52F23] active:translate-y-0.5 cursor-pointer"
      >
        Next
      </button>
    </section>
  );
};
