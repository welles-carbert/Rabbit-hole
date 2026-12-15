import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AdSlot } from "./components/AdSlot";
import { AnswerCard } from "./components/AnswerCard";
import { EndScreen } from "./components/EndScreen";
import { HowToPlayModal } from "./components/HowToPlayModal";
import { PromptCard } from "./components/PromptCard";
import { Rabbit, RabbitPose } from "./components/Rabbit";
import { Tunnel } from "./components/Tunnel";
import { ROUND_SIZE } from "./config";
import { loadHoleData, loadHoleIndex } from "./lib/holes";
import { getDepthLayer, getFeetForTier } from "./lib/scoring";
import {
  getHoleForNumber,
  getHoleNumber,
  getLocalDateKey,
  getPastHoles,
} from "./lib/seed";
import {
  loadDailyResult,
  loadMutedPreference,
  loadPlayerStats,
  recordCompletedDailyHole,
  saveMutedPreference,
  savePendingSuggestion,
} from "./lib/storage";
import {
  HoleAnswer,
  HoleData,
  HoleIndexEntry,
  HoleRunResult,
  LevelResult,
} from "./types/content";

type PlayStage = "loading" | "error" | "home" | "prompt" | "answer" | "end";

export default function App() {
  const todayDateKey = useMemo(() => getLocalDateKey(new Date()), []);
  const todayHoleNumber = useMemo(() => getHoleNumber(new Date()), []);

  const [holeIndex, setHoleIndex] = useState<HoleIndexEntry[]>([]);
  const [todayHoleEntry, setTodayHoleEntry] = useState<HoleIndexEntry | null>(
    null
  );
  const [todayHoleData, setTodayHoleData] = useState<HoleData | null>(null);

  const [activeHoleNumber, setActiveHoleNumber] = useState(todayHoleNumber);
  const [activeHoleData, setActiveHoleData] = useState<HoleData | null>(null);

  const [stats, setStats] = useState(() => loadPlayerStats());
  const [completedToday, setCompletedToday] = useState<HoleRunResult | null>(
    () => loadDailyResult(todayDateKey)
  );
  const [practiceResult, setPracticeResult] = useState<HoleRunResult | null>(
    null
  );
  const [isPracticeMode, setIsPracticeMode] = useState(false);

  const [muted, setMuted] = useState(() => loadMutedPreference());
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);
  const [stage, setStage] = useState<PlayStage>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);

  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [roundResults, setRoundResults] = useState<LevelResult[]>([]);
  const [totalFeet, setTotalFeet] = useState(0);
  const [rabbitPose, setRabbitPose] = useState<RabbitPose>("idle");
  const [showDirtBurst, setShowDirtBurst] = useState(false);

  // Load static hole index and today's hole JSON on mount
  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const index = await loadHoleIndex();
        const entry = getHoleForNumber(index, todayHoleNumber);
        if (!entry) {
          throw new Error("No holes found in data/holes/index.json");
        }
        const data = await loadHoleData(entry.id);
        if (cancelled) return;

        setHoleIndex(index);
        setTodayHoleEntry(entry);
        setTodayHoleData(data);
        setActiveHoleNumber(todayHoleNumber);
        setActiveHoleData(data);

        const existing = loadDailyResult(todayDateKey);
        if (existing) {
          setCompletedToday(existing);
          setStage("end");
        } else if (
          typeof window !== "undefined" &&
          new URLSearchParams(window.location.search).get("autostart") === "1"
        ) {
          setStage("prompt");
        } else {
          setStage("home");
        }
      } catch (err) {
        if (cancelled) return;
        setLoadError(
          err instanceof Error ? err.message : "Could not load today's hole."
        );
        setStage("error");
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [todayDateKey, todayHoleNumber]);

  useEffect(() => {
    if (stage === "home") {
      document.body.dataset.state = "title";
    } else if (stage === "prompt" || stage === "answer") {
      document.body.dataset.state = "playing";
    } else if (stage === "end") {
      document.body.dataset.state = "gameover";
    } else {
      document.body.dataset.state = stage;
    }
  }, [stage]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    saveMutedPreference(next);
  };

  const startRun = useCallback(
    (holeNum: number, holeData: HoleData, practice: boolean) => {
      setActiveHoleNumber(holeNum);
      setActiveHoleData(holeData);
      setIsPracticeMode(practice);
      setPracticeResult(null);
      setCurrentLevelIndex(0);
      setRoundResults([]);
      setTotalFeet(0);
      setRabbitPose("idle");
      setShowDirtBurst(false);
      setStage("prompt");
    },
    []
  );

  const handleStartDigging = useCallback(() => {
    if (!todayHoleData) return;
    if (completedToday) {
      setActiveHoleNumber(todayHoleNumber);
      setActiveHoleData(todayHoleData);
      setPracticeResult(null);
      setIsPracticeMode(false);
      setStage("end");
      return;
    }
    startRun(todayHoleNumber, todayHoleData, false);
  }, [completedToday, startRun, todayHoleData, todayHoleNumber]);

  const handleReplayActiveHole = useCallback(() => {
    if (!activeHoleData) return;
    startRun(activeHoleNumber, activeHoleData, true);
  }, [activeHoleData, activeHoleNumber, startRun]);

  const handlePlayPastHole = useCallback(
    async (holeNum: number, entry: HoleIndexEntry) => {
      try {
        setStage("loading");
        const data = await loadHoleData(entry.id);
        startRun(holeNum, data, true);
      } catch (err) {
        setLoadError(
          err instanceof Error ? err.message : "Could not load past hole."
        );
        setStage("error");
      }
    },
    [startRun]
  );

  const handleBackToDaily = useCallback(() => {
    if (!todayHoleData || !completedToday) return;
    setActiveHoleNumber(todayHoleNumber);
    setActiveHoleData(todayHoleData);
    setPracticeResult(null);
    setIsPracticeMode(false);
    setStage("end");
  }, [completedToday, todayHoleData, todayHoleNumber]);

  const handleLevelResolved = useCallback(
    ({
      playerInput,
      matchedAnswer,
      outOfGuesses,
    }: {
      playerInput: string;
      matchedAnswer: HoleAnswer | null;
      outOfGuesses: boolean;
    }) => {
      if (!activeHoleData) return;
      const currentLevel = activeHoleData.levels[currentLevelIndex];
      if (!currentLevel) return;

      const tier = matchedAnswer ? matchedAnswer.tier : "miss";
      const feet = getFeetForTier(tier);

      if (!matchedAnswer && playerInput.trim().length > 0) {
        savePendingSuggestion(
          activeHoleData.id,
          currentLevel.level,
          playerInput,
          todayDateKey
        );
      }

      const newResult: LevelResult = {
        level: currentLevel.level,
        prompt: currentLevel.prompt,
        playerInput,
        matchedAnswer,
        tier,
        feet,
        totalAnswers: currentLevel.answers.length,
        outOfTries: outOfGuesses,
        gaveUp: !matchedAnswer && !outOfGuesses,
      };

      const nextTotalFeet = totalFeet + feet;
      setRoundResults((prev) => [...prev, newResult]);
      setTotalFeet(nextTotalFeet);
      setStage("answer");

      if (feet > 0) {
        setRabbitPose("falling");
        setShowDirtBurst(false);
        window.setTimeout(() => {
          setRabbitPose("landed");
          if (tier === "deep") {
            setShowDirtBurst(true);
          }
        }, 300);
      } else {
        setRabbitPose("idle");
        setShowDirtBurst(false);
      }
    },
    [activeHoleData, currentLevelIndex, todayDateKey, totalFeet]
  );

  const handleNextAfterAnswer = () => {
    if (!activeHoleData) return;
    const nextIdx = currentLevelIndex + 1;
    if (nextIdx >= activeHoleData.levels.length) {
      const finalLayer = getDepthLayer(totalFeet);
      const runResult: HoleRunResult = {
        holeNumber: activeHoleNumber,
        holeId: activeHoleData.id,
        theme: activeHoleData.theme,
        dateKey: todayDateKey,
        results: roundResults,
        totalFeet,
        finalLevel: finalLayer,
      };

      if (isPracticeMode) {
        setPracticeResult(runResult);
      } else {
        const updatedStats = recordCompletedDailyHole(runResult);
        setStats(updatedStats);
        setCompletedToday(runResult);
        setPracticeResult(null);
      }

      setRabbitPose("idle");
      setShowDirtBurst(false);
      setStage("end");
    } else {
      setCurrentLevelIndex(nextIdx);
      setRabbitPose("idle");
      setShowDirtBurst(false);
      setStage("prompt");
    }
  };

  const isInRound = stage === "prompt" || stage === "answer";
  const currentLevel = activeHoleData?.levels[currentLevelIndex] ?? null;
  const latestLevelResult = roundResults[roundResults.length - 1] ?? null;
  const displayedEndResult = practiceResult ?? completedToday;
  const pastHoles = useMemo(
    () => getPastHoles(holeIndex, todayHoleNumber),
    [holeIndex, todayHoleNumber]
  );

  const headerTheme =
    activeHoleData?.theme ?? todayHoleEntry?.theme ?? "";

  return (
    <div
      className={`min-h-screen bg-[#21150D] text-[#F4EBD9] flex flex-col items-center px-4 ${
        isInRound ? "py-3" : "py-5"
      }`}
    >
      <div className="w-full max-w-[480px] flex-1 flex flex-col justify-between">
        {/* Header: RABBIT HOLE · Hole #N · Theme (non-interactive during a round) */}
        <header
          className={`flex items-center justify-between gap-2 border-b-2 border-[#5C3D24] ${
            isInRound ? "pb-2 mb-3" : "pb-3 mb-5"
          }`}
        >
          {isInRound ? (
            <span className="font-pixel text-xs sm:text-sm tracking-tight text-[#F4EBD9] whitespace-nowrap shrink-0">
              RABBIT HOLE
            </span>
          ) : (
            <a
              href="./"
              className="font-pixel text-xs sm:text-base tracking-tight text-[#F4EBD9] hover:text-[#E6B85C] whitespace-nowrap shrink-0"
            >
              RABBIT HOLE
            </a>
          )}

          <div className="flex items-center gap-1.5 min-w-0 text-right">
            <span className="font-pixel text-[9px] sm:text-[10px] text-[#E6B85C] tabular-nums whitespace-nowrap shrink-0">
              Hole #{activeHoleNumber}
            </span>
            {headerTheme && (
              <>
                <span aria-hidden="true" className="text-[#8B6F4E] text-xs">
                  ·
                </span>
                <span className="text-xs font-bold text-[#F4EBD9] truncate">
                  {headerTheme}
                </span>
              </>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col">
          {stage === "loading" && (
            <div className="my-auto border-2 border-[#1A1612] bg-[#F4EBD9] p-6 text-center text-[#1A1612] shadow-[4px_4px_0px_#1A1612]">
              <p className="font-pixel text-xs">Loading Hole #{activeHoleNumber}...</p>
            </div>
          )}

          {stage === "error" && (
            <div className="my-auto border-2 border-[#1A1612] bg-[#F4EBD9] p-6 text-center text-[#1A1612] shadow-[4px_4px_0px_#1A1612] space-y-3">
              <p className="font-pixel text-xs text-[#C0392B]">
                Could not open the files
              </p>
              <p className="text-sm">{loadError}</p>
            </div>
          )}

          {/* HOME SCREEN */}
          {stage === "home" && !completedToday && todayHoleData && (
            <div className="my-auto">
              <div className="border-2 border-[#1A1612] bg-[#F4EBD9] p-5 text-[#1A1612] shadow-[4px_4px_0px_#1A1612] text-center">
                <div className="inline-block border-2 border-[#1A1612] bg-[#362213] px-3 py-1 font-pixel text-[10px] text-[#E6B85C] mb-3 tabular-nums">
                  Hole #{todayHoleNumber} · {todayHoleData.theme}
                </div>

                <div className="flex justify-center mb-3">
                  <div className="border-2 border-[#1A1612] bg-[#362213] p-3">
                    <Rabbit pose="idle" size={60} />
                  </div>
                </div>

                <h1 className="font-pixel text-xl sm:text-2xl text-[#1A1612] tracking-tight mb-2">
                  RABBIT HOLE
                </h1>

                <p className="text-base font-bold text-[#5C3D24] mb-3">
                  One hole a day. Dig down {ROUND_SIZE} levels.
                </p>

                <p className="text-sm text-[#1A1612] leading-relaxed mb-5">
                  3 tries per prompt, no timer. Every real answer counts — rarer
                  answers drop your rabbit deeper into the vault.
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

              {/* AdSlot under Start button, >= 150px away from any button */}
              <AdSlot id="home-below-button" />
            </div>
          )}

          {/* ROUND SCREEN: Prompt or Answer Card (no scrolling at 390x844) */}
          {isInRound && currentLevel && (
            <div className="space-y-3">
              <Tunnel
                totalFeet={totalFeet}
                pose={rabbitPose}
                showDirtBurst={showDirtBurst}
                compact
              />

              {stage === "prompt" ? (
                <PromptCard
                  key={`${activeHoleData?.id}-${currentLevelIndex}`}
                  level={currentLevel}
                  levelIndex={currentLevelIndex}
                  onResolved={handleLevelResolved}
                />
              ) : (
                latestLevelResult && (
                  <AnswerCard
                    level={currentLevel}
                    result={latestLevelResult}
                    onNext={handleNextAfterAnswer}
                  />
                )
              )}
            </div>
          )}

          {/* END SCREEN */}
          {stage === "end" && displayedEndResult && activeHoleData && (
            <EndScreen
              result={displayedEndResult}
              holeData={activeHoleData}
              stats={stats}
              pastHoles={pastHoles}
              isPracticeRun={Boolean(practiceResult)}
              onReplayHole={handleReplayActiveHole}
              onPlayPastHole={handlePlayPastHole}
              onBackToDaily={
                practiceResult && completedToday ? handleBackToDaily : undefined
              }
            />
          )}
        </main>

        {/* Footer: hidden during a round */}
        {!isInRound && (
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
        )}
      </div>

      {/* How to play modal (includes sound toggle) */}
      <HowToPlayModal
        isOpen={howToPlayOpen}
        muted={muted}
        onToggleMute={handleToggleMute}
        onClose={() => setHowToPlayOpen(false)}
      />
    </div>
  );
}
