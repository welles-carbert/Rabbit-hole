import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AdSlot } from "./components/AdSlot";
import { EndScreen } from "./components/EndScreen";
import { HowToPlayModal } from "./components/HowToPlayModal";
import { PromptCard } from "./components/PromptCard";
import { Rabbit, RabbitPose } from "./components/Rabbit";
import { Reveal } from "./components/Reveal";
import { Tunnel } from "./components/Tunnel";
import { ROUND_SIZE } from "./config";
import { getApprovedContent } from "./lib/content";
import { getDepthLayer, getFeetForTier } from "./lib/scoring";
import { getDailyPrompts, getFileNumber, getLocalDateKey } from "./lib/seed";
import {
  loadDailyResult,
  loadMutedPreference,
  loadPlayerStats,
  recordAnswerTelemetry,
  recordCompletedRound,
  saveMutedPreference,
  savePendingSuggestion,
} from "./lib/storage";
import { Answer, DailyResult, PromptResult } from "./types/content";

type PlayStage = "home" | "prompt" | "reveal" | "end";

export default function App() {
  const todayDateKey = useMemo(() => getLocalDateKey(new Date()), []);
  const fileNumber = useMemo(() => getFileNumber(new Date()), []);

  const content = useMemo(() => getApprovedContent(), []);
  const dailyPrompts = useMemo(
    () => getDailyPrompts(content.prompts, fileNumber, ROUND_SIZE),
    [content.prompts, fileNumber]
  );

  const [stats, setStats] = useState(() => loadPlayerStats());
  const [completedToday, setCompletedToday] = useState<DailyResult | null>(() =>
    loadDailyResult(todayDateKey)
  );
  const [practiceResult, setPracticeResult] = useState<DailyResult | null>(
    null
  );
  const [isPracticeMode, setIsPracticeMode] = useState(false);
  const [muted, setMuted] = useState(() => loadMutedPreference());

  const [howToPlayOpen, setHowToPlayOpen] = useState(false);

  const [stage, setStage] = useState<PlayStage>(() => {
    const existing = loadDailyResult(todayDateKey);
    if (existing) return "end";
    if (
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("autostart") === "1"
    ) {
      return "prompt";
    }
    return "home";
  });

  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [roundResults, setRoundResults] = useState<PromptResult[]>([]);
  const [totalFeet, setTotalFeet] = useState(0);
  const [rabbitPose, setRabbitPose] = useState<RabbitPose>("idle");
  const [showDirtBurst, setShowDirtBurst] = useState(false);

  useEffect(() => {
    if (stage === "home") {
      document.body.dataset.state = "title";
    } else if (stage === "prompt" || stage === "reveal") {
      document.body.dataset.state = "playing";
    } else {
      document.body.dataset.state = "gameover";
    }
  }, [stage]);

  const triggerSoundHook = useCallback(
    (_event: "dig" | "land" | "stamp" | "miss") => {
      if (muted) return;
      // Intentionally left empty for v1
    },
    [muted]
  );

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    saveMutedPreference(next);
  };

  const handleStartDigging = useCallback(() => {
    if (completedToday) {
      setStage("end");
      return;
    }
    setIsPracticeMode(false);
    setPracticeResult(null);
    setCurrentPromptIndex(0);
    setRoundResults([]);
    setTotalFeet(0);
    setRabbitPose("idle");
    setShowDirtBurst(false);
    setStage("prompt");
    triggerSoundHook("dig");
  }, [completedToday, triggerSoundHook]);

  const handleReplayPractice = useCallback(() => {
    setIsPracticeMode(true);
    setPracticeResult(null);
    setCurrentPromptIndex(0);
    setRoundResults([]);
    setTotalFeet(0);
    setRabbitPose("idle");
    setShowDirtBurst(false);
    setStage("prompt");
    triggerSoundHook("dig");
  }, [triggerSoundHook]);

  const handlePromptResolved = useCallback(
    ({
      playerInput,
      matchedAnswer,
      timedOut,
    }: {
      playerInput: string;
      matchedAnswer: Answer | null;
      timedOut: boolean;
    }) => {
      const currentPrompt = dailyPrompts[currentPromptIndex];
      if (!currentPrompt) return;

      const tier = matchedAnswer ? matchedAnswer.tier : "miss";
      const feet = getFeetForTier(tier);

      if (!matchedAnswer && playerInput.trim().length > 0) {
        savePendingSuggestion(currentPrompt.id, playerInput, todayDateKey);
      }

      recordAnswerTelemetry({
        promptId: currentPrompt.id,
        promptText: currentPrompt.prompt,
        category: currentPrompt.category,
        inputText: playerInput,
        matchedAnswerText: matchedAnswer ? matchedAnswer.text : null,
        tier,
        feet,
      });

      const newResult: PromptResult = {
        promptId: currentPrompt.id,
        promptText: currentPrompt.prompt,
        playerInput,
        matchedAnswer,
        tier,
        feet,
        timedOut,
      };

      const nextTotalFeet = totalFeet + feet;
      setRoundResults((prev) => [...prev, newResult]);
      setTotalFeet(nextTotalFeet);
      setStage("reveal");

      if (feet > 0) {
        setRabbitPose("falling");
        setShowDirtBurst(false);
        triggerSoundHook("land");
        window.setTimeout(() => {
          setRabbitPose("landed");
          if (tier === "deep") {
            setShowDirtBurst(true);
          }
        }, 320);
      } else {
        setRabbitPose("idle");
        setShowDirtBurst(false);
        triggerSoundHook("miss");
      }
    },
    [currentPromptIndex, dailyPrompts, todayDateKey, totalFeet, triggerSoundHook]
  );

  const handleNextAfterReveal = () => {
    const nextIdx = currentPromptIndex + 1;
    if (nextIdx >= dailyPrompts.length) {
      const finalLayer = getDepthLayer(totalFeet);
      const dailyRes: DailyResult = {
        fileNumber,
        dateKey: todayDateKey,
        results: roundResults,
        totalFeet,
        layer: finalLayer,
      };

      if (isPracticeMode && completedToday) {
        setPracticeResult(dailyRes);
      } else {
        const updatedStats = recordCompletedRound(dailyRes);
        setStats(updatedStats);
        setCompletedToday(dailyRes);
      }

      setRabbitPose("idle");
      setShowDirtBurst(false);
      setStage("end");
    } else {
      setCurrentPromptIndex(nextIdx);
      setRabbitPose("idle");
      setShowDirtBurst(false);
      setStage("prompt");
    }
  };

  const currentPrompt = dailyPrompts[currentPromptIndex];
  const latestPromptResult = roundResults[roundResults.length - 1];
  const displayedEndResult = practiceResult ?? completedToday;

  return (
    <div className="min-h-screen bg-[#21150D] text-[#F4EBD9] flex flex-col items-center px-4 py-5">
      {/* Centered mobile-first column of max 480px */}
      <div className="w-full max-w-[480px] flex-1 flex flex-col justify-between">
        {/* Top Header Bar: Brand wordmark + File # + Mute/Unmute toggle */}
        <header className="flex items-center justify-between gap-2 border-b-2 border-[#5C3D24] pb-3 mb-5">
          <a
            href="./"
            className="text-left font-pixel text-xs sm:text-base tracking-tight text-[#F4EBD9] hover:text-[#E6B85C] whitespace-nowrap shrink-0"
          >
            RABBIT HOLE
          </a>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="font-pixel text-[10px] sm:text-[11px] text-[#E6B85C] tabular-nums whitespace-nowrap">
              File #{fileNumber}
            </span>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? "Unmute sound" : "Mute sound"}
              aria-pressed={!muted}
              className="min-h-[40px] border-2 border-[#1A1612] bg-[#362213] px-2.5 py-1 font-pixel text-[9px] text-[#F4EBD9] hover:bg-[#442C1A] cursor-pointer whitespace-nowrap"
            >
              {muted ? "SOUND: OFF" : "SOUND: ON"}
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col">
          {/* HOME SCREEN */}
          {stage === "home" && !completedToday && (
            <div className="space-y-5 my-auto">
              <div className="border-2 border-[#1A1612] bg-[#F4EBD9] p-5 text-[#1A1612] shadow-[4px_4px_0px_#1A1612] text-center">
                <div className="inline-block border-2 border-[#1A1612] bg-[#362213] px-3 py-1 font-pixel text-[11px] text-[#E6B85C] mb-4 tabular-nums">
                  File #{fileNumber}
                </div>

                <div className="flex justify-center mb-3">
                  <div className="border-2 border-[#1A1612] bg-[#362213] p-3">
                    <Rabbit pose="idle" size={64} />
                  </div>
                </div>

                <h1 className="font-pixel text-xl sm:text-2xl text-[#1A1612] tracking-tight mb-2">
                  RABBIT HOLE
                </h1>

                <p className="text-base font-bold text-[#5C3D24] mb-5">
                  How deep does your knowledge go?
                </p>

                <p className="text-sm text-[#1A1612] leading-relaxed mb-5">
                  8 declassified prompts. Any right answer counts—but rarer
                  answers drop your rabbit deeper down the shaft. Every answer
                  comes with a verified receipt.
                </p>

                <button
                  type="button"
                  data-start="true"
                  onClick={handleStartDigging}
                  className="w-full min-h-[52px] border-2 border-[#1A1612] bg-[#C0392B] px-6 py-3.5 font-pixel text-sm text-[#F4EBD9] shadow-[4px_4px_0px_#1A1612] hover:bg-[#A52F23] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  Start digging
                </button>

                <div className="mt-4 flex items-center justify-between border-t border-[#D4C5A9] pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setHowToPlayOpen(true)}
                    className="min-h-[44px] px-2 font-bold text-[#96281B] underline hover:text-[#1A1612] cursor-pointer whitespace-nowrap"
                  >
                    How to play
                  </button>

                  <div className="font-pixel text-[10px] text-[#1A1612] tabular-nums">
                    Streak: {stats.currentStreak}
                  </div>
                </div>
              </div>

              {/* AdSlot on home screen below the button */}
              <AdSlot id="home-below-button" />
            </div>
          )}

          {/* ROUND SCREEN: Prompt or Reveal */}
          {(stage === "prompt" || stage === "reveal") && currentPrompt && (
            <div className="space-y-4">
              {/* Rabbit and tunnel visible above the input */}
              <Tunnel
                totalFeet={totalFeet}
                pose={rabbitPose}
                showDirtBurst={showDirtBurst}
              />

              {stage === "prompt" ? (
                <PromptCard
                  key={currentPrompt.id}
                  prompt={currentPrompt}
                  promptIndex={currentPromptIndex}
                  todayDateKey={todayDateKey}
                  onResolved={handlePromptResolved}
                />
              ) : (
                latestPromptResult && (
                  <Reveal
                    prompt={currentPrompt}
                    promptIndex={currentPromptIndex}
                    result={latestPromptResult}
                    onNext={handleNextAfterReveal}
                  />
                )
              )}
            </div>
          )}

          {/* END SCREEN */}
          {stage === "end" && displayedEndResult && (
            <EndScreen
              result={displayedEndResult}
              stats={stats}
              onReplayPractice={handleReplayPractice}
              isPracticeRun={Boolean(practiceResult)}
            />
          )}
        </main>

        {/* Footer: About · Privacy · Contact · How to play */}
        <footer className="mt-8 border-t-2 border-[#5C3D24] pt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-[#D4C5A9]">
          <a
            href="./about.html"
            className="min-h-[44px] inline-flex items-center px-1.5 hover:text-[#F4EBD9] hover:underline whitespace-nowrap"
          >
            About
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="./privacy.html"
            className="min-h-[44px] inline-flex items-center px-1.5 hover:text-[#F4EBD9] hover:underline whitespace-nowrap"
          >
            Privacy
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="./contact.html"
            className="min-h-[44px] inline-flex items-center px-1.5 hover:text-[#F4EBD9] hover:underline whitespace-nowrap"
          >
            Contact
          </a>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setHowToPlayOpen(true)}
            className="min-h-[44px] inline-flex items-center px-1.5 hover:text-[#F4EBD9] hover:underline cursor-pointer whitespace-nowrap"
          >
            How to play
          </button>
        </footer>
      </div>

      {/* How to play modal */}
      <HowToPlayModal
        isOpen={howToPlayOpen}
        onClose={() => setHowToPlayOpen(false)}
      />
    </div>
  );
}
