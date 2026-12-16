import React, { useState } from "react";
import { MAX_DAILY_FEET } from "../lib/scoring";
import { buildShareText, copyTextToClipboard } from "../lib/share";
import { getAverageFeet, getLast7DaysChart } from "../lib/storage";
import {
  DigRunResult,
  PlayerStats,
  PromptFile,
  Tier,
} from "../types/content";
import { AdSlot } from "./AdSlot";
import { Tunnel } from "./Tunnel";

interface EndScreenProps {
  result: DigRunResult;
  promptFiles: PromptFile[];
  stats: PlayerStats;
  todayDateKey: string;
  onStartPractice: () => void;
}

const TIER_ORDER: { tier: Tier; label: string }[] = [
  { tier: "gem", label: "Gem" },
  { tier: "common", label: "Common" },
  { tier: "uncommon", label: "Uncommon" },
  { tier: "rare", label: "Rare" },
  { tier: "deep", label: "Deep" },
];

const TIER_PILL: Record<Tier | "miss", string> = {
  common: "bg-[#8B6F4E] text-[#F4EBD9]",
  uncommon: "bg-[#D9A441] text-[#1A1612]",
  rare: "bg-[#C0392B] text-[#F4EBD9]",
  deep: "bg-[#1A1612] text-[#E6B85C]",
  gem: "bg-[#1B4F72] text-[#F4EBD9]",
  miss: "bg-[#D4C5A9] text-[#5C3D24]",
};

export const EndScreen: React.FC<EndScreenProps> = ({
  result,
  promptFiles,
  stats,
  todayDateKey,
  onStartPractice,
}) => {
  const [copied, setCopied] = useState(false);
  const [openRows, setOpenRows] = useState<Record<number, boolean>>({});

  const shareText = buildShareText(result);
  const averageFeet = getAverageFeet(stats);
  const chartDays = getLast7DaysChart(stats, todayDateKey);
  const chartCeiling = Math.max(
    300,
    MAX_DAILY_FEET,
    ...chartDays.map((d) => d.totalFeet)
  );

  const promptById = new Map(promptFiles.map((p) => [p.id, p]));

  const handleShare = async () => {
    const ok = await copyTextToClipboard(shareText);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const toggleAllAnswers = (idx: number) => {
    setOpenRows((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="w-full space-y-5">
      {/* Main summary card */}
      <section className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 sm:p-5 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]">
        <h1 className="text-center font-pixel text-xs sm:text-sm leading-relaxed text-[#1A1612] mb-3 tabular-nums">
          Dig #{result.digNumber} · {result.totalFeet} ft · {result.finalLayer}
        </h1>

        {/* Rabbit in its final layer */}
        <div className="mb-4">
          <Tunnel totalFeet={result.totalFeet} pose="idle" compact />
        </div>

        {/* Share (main button) + Practice (small text link) */}
        <button
          type="button"
          onClick={handleShare}
          className="w-full min-h-[48px] border-2 border-[#1A1612] bg-[#C0392B] px-5 py-3 font-pixel text-xs text-[#F4EBD9] shadow-[3px_3px_0px_#1A1612] hover:bg-[#A52F23] active:translate-y-0.5 cursor-pointer"
        >
          {copied ? "Copied to clipboard!" : "Share"}
        </button>

        <div className="mt-2.5 text-center">
          <button
            type="button"
            onClick={onStartPractice}
            className="py-1.5 px-2 text-xs font-semibold text-[#5C3D24] underline hover:text-[#1A1612] cursor-pointer"
          >
            Practice
          </button>
        </div>
      </section>

      {/* 7-Row Dig Log with deepest possible answer + collapsed All Answers */}
      <section className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612]">
        <h2 className="font-pixel text-[11px] text-[#5C3D24] uppercase mb-3">
          Dig Log
        </h2>

        <div className="divide-y divide-[#D4C5A9]">
          {result.results.map((entry, idx) => {
            const promptDef = promptById.get(entry.promptId);
            const isOpen = Boolean(openRows[idx]);

            return (
              <div
                key={`${entry.promptId}-${idx}`}
                className="py-3 first:pt-0 last:pb-0"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#5C3D24]">
                      {idx + 1}. {entry.topic}
                    </div>
                    <div className="text-xs text-[#3B2E22] leading-snug">
                      {entry.prompt}
                    </div>
                    <div className="mt-1 text-sm font-extrabold text-[#1A1612]">
                      {entry.matchedAnswer
                        ? entry.matchedAnswer.name
                        : entry.skipped
                        ? "Skipped"
                        : "Time's up"}
                    </div>
                    {entry.deepestAnswer && (
                      <div className="mt-0.5 text-xs text-[#5C3D24]">
                        <span className="font-bold">Deepest possible:</span>{" "}
                        {entry.deepestAnswer.name}
                        {entry.deepestAnswer.tier === "gem"
                          ? " (Gem · +100 ft)"
                          : ` (#${entry.deepestAnswer.rank} of ${entry.totalAnswers})`}
                      </div>
                    )}
                  </div>

                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <span
                      className={`border border-[#1A1612] px-1.5 py-0.5 font-pixel text-[9px] uppercase ${TIER_PILL[entry.tier]}`}
                    >
                      {entry.tier === "gem" ? "💎 GEM" : entry.tier}
                    </span>
                    <span className="font-pixel text-[10px] text-[#1A1612] tabular-nums">
                      {entry.feet > 0 ? `+${entry.feet} ft` : "0 ft"}
                    </span>
                  </div>
                </div>

                {promptDef && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => toggleAllAnswers(idx)}
                      aria-expanded={isOpen}
                      className="text-xs font-bold text-[#96281B] underline hover:text-[#1A1612] cursor-pointer"
                    >
                      {isOpen
                        ? "Hide all answers"
                        : `All answers (${promptDef.answers.length})`}
                    </button>

                    {isOpen && (
                      <div className="mt-2 border border-[#D4C5A9] bg-[#FFFDF9] p-2.5 space-y-2 text-xs leading-relaxed text-[#1A1612]">
                        {TIER_ORDER.map(({ tier, label }) => {
                          const list = promptDef.answers.filter(
                            (a) => a.tier === tier
                          );
                          if (list.length === 0) return null;
                          return (
                            <p key={tier}>
                              <span className="font-bold">{label}:</span>{" "}
                              {list.map((a) => a.name).join(", ")}
                            </p>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Stats + Last 7 Days Bar Chart */}
      <section className="border-2 border-[#1A1612] bg-[#F4EBD9] p-4 text-[#1A1612] shadow-[4px_4px_0px_#1A1612] space-y-4">
        <div>
          <h2 className="font-pixel text-[11px] text-[#5C3D24] uppercase mb-3">
            Your Stats
          </h2>
          <div className="grid grid-cols-5 gap-1.5 text-center tabular-nums">
            <div className="border border-[#1A1612] bg-[#E8DCC4] p-2">
              <div className="font-pixel text-xs text-[#1A1612]">
                {stats.currentStreak}
              </div>
              <div className="text-[10px] font-bold text-[#5C3D24] mt-1">
                Streak
              </div>
            </div>
            <div className="border border-[#1A1612] bg-[#E8DCC4] p-2">
              <div className="font-pixel text-xs text-[#1A1612]">
                {stats.bestStreak}
              </div>
              <div className="text-[10px] font-bold text-[#5C3D24] mt-1">
                Best
              </div>
            </div>
            <div className="border border-[#1A1612] bg-[#E8DCC4] p-2">
              <div className="font-pixel text-xs text-[#1A1612]">
                {stats.digsPlayed}
              </div>
              <div className="text-[10px] font-bold text-[#5C3D24] mt-1">
                Digs
              </div>
            </div>
            <div className="border border-[#1A1612] bg-[#E8DCC4] p-2">
              <div className="font-pixel text-xs text-[#1A1612]">
                {stats.deepestDigEver}
              </div>
              <div className="text-[10px] font-bold text-[#5C3D24] mt-1">
                Deepest
              </div>
            </div>
            <div className="border border-[#1A1612] bg-[#E8DCC4] p-2">
              <div className="font-pixel text-xs text-[#1A1612]">
                {averageFeet}
              </div>
              <div className="text-[10px] font-bold text-[#5C3D24] mt-1">
                Avg ft
              </div>
            </div>
          </div>
        </div>

        {/* Last 7 days bar chart */}
        <div
          data-seven-day-chart="true"
          className="border-t border-[#D4C5A9] pt-3"
        >
          <div className="font-pixel text-[10px] text-[#5C3D24] uppercase mb-2.5">
            Last 7 Days (ft)
          </div>
          <div className="grid grid-cols-7 gap-1.5 items-end h-24 pt-4">
            {chartDays.map((day) => {
              const pct = day.played
                ? Math.max(8, Math.round((day.totalFeet / chartCeiling) * 100))
                : 0;
              return (
                <div
                  key={day.dateKey}
                  className="flex flex-col items-center justify-end h-full gap-1"
                >
                  <div className="text-[9px] font-bold text-[#5C3D24] tabular-nums h-3">
                    {day.played ? day.totalFeet : ""}
                  </div>
                  <div className="w-full flex-1 bg-[#E8DCC4] border border-[#1A1612] flex items-end overflow-hidden">
                    {day.played && (
                      <div
                        className={`w-full ${
                          day.label === "Today"
                            ? "bg-[#C0392B]"
                            : "bg-[#8B6F4E]"
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    )}
                  </div>
                  <div className="text-[9px] font-bold text-[#1A1612]">
                    {day.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* AdSlot below stats with >= 150px separation from any button */}
      <AdSlot id="end-screen-below-stats" />
    </div>
  );
};
