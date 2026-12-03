import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { DailyInfoResponse, StreakInfo } from '../shared/api';
import {
  formatUtcDateString,
  getDailyChallengeNumber,
  INITIAL_STREAK_STATE,
} from '../shared/game/index';
import {
  CatBuntingImg,
  DrapedCreamBlanketImg,
  FringedKnitThrowImg,
  HeroCozyCrateImg,
  PawCoasterImg,
  PawCornerCap,
  PixelSparkle,
  SleepingGreyCatImg,
  TallPottedPlantImg,
  YarnPinkImg,
} from './components/CozyDecor.tsx';
import { InfoModal } from './components/InfoModal.tsx';

export const Splash = () => {
  const [infoModalTab, setInfoModalTab] = useState<'privacy' | 'terms' | null>(
    null
  );
  const fallbackDate = formatUtcDateString(new Date());
  const fallbackNumber = getDailyChallengeNumber(fallbackDate);

  const [dailyInfo, setDailyInfo] = useState<{
    readonly challengeNumber: number;
    readonly completedCount: number;
    readonly dateUtc: string;
    readonly streak: StreakInfo;
  }>({
    challengeNumber: fallbackNumber,
    completedCount: 0,
    dateUtc: fallbackDate,
    streak: { ...INITIAL_STREAK_STATE, available: false },
  });

  useEffect(() => {
    let cancelled = false;
    const loadDaily = async () => {
      try {
        const res = await fetch('/api/daily');
        if (!res.ok) return;
        const data: DailyInfoResponse = await res.json();
        if (!cancelled && data.type === 'daily-info') {
          setDailyInfo({
            challengeNumber: data.challengeNumber,
            completedCount: data.completedCount,
            dateUtc: data.dateUtc,
            streak: data.streak,
          });
        }
      } catch {
        // Standalone fallback keeps offline daily metadata
      }
    };
    void loadDaily();
    return () => {
      cancelled = true;
    };
  }, []);

  const hasStreak = dailyInfo.streak.available && dailyInfo.streak.current > 0;

  return (
    <div className="attic-backdrop relative min-h-dvh w-full text-[#FAF0DC] flex flex-col items-center justify-center px-4 py-6 overflow-hidden">
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute inset-0"
      >
        <PixelSparkle className="w-5 h-5 absolute top-8 left-10 opacity-90" />
        <PixelSparkle className="w-6 h-6 absolute top-14 right-12 opacity-90" />
        <YarnPinkImg className="w-10 h-9 absolute bottom-6 left-10 opacity-90" />
        <YarnPinkImg className="w-9 h-8 absolute bottom-6 right-10 opacity-90" />
      </div>

      <div className="relative w-full max-w-[356px] sm:max-w-md knit-blanket-pattern rounded-2xl border-3 border-[#1A110C] p-3.5 sm:p-4 shadow-[4px_5px_0_#1A110C]">
        {/* Cozy living-room pixel sprite props */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-4 -left-3 z-25"
        >
          <div className="relative">
            <DrapedCreamBlanketImg className="w-20 h-20" />
            <SleepingGreyCatImg className="w-14 h-8 -top-3.5 left-1 absolute" />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-16 right-12 z-20"
        >
          <CatBuntingImg className="w-full h-9" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-7 -right-2.5 z-25"
        >
          <TallPottedPlantImg className="w-11 h-12" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -right-3 -translate-y-1/2 z-25"
        >
          <PawCoasterImg className="w-6 h-6" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-4 -left-4 -rotate-[22deg] z-25"
        >
          <FringedKnitThrowImg className="w-24 h-19" />
        </div>

        <main className="wood-frame relative w-full rounded-xl p-1.5 flex flex-col">
          <PawCornerCap className="pointer-events-none absolute -top-2 -left-2 w-5 h-5 z-20" />
          <PawCornerCap className="pointer-events-none absolute -top-2 -right-2 w-5 h-5 z-20" />
          <PawCornerCap className="pointer-events-none absolute -bottom-2 -left-2 w-5 h-5 z-20" />
          <PawCornerCap className="pointer-events-none absolute -bottom-2 -right-2 w-5 h-5 z-20" />

          <div className="bg-[#382116] border-2 border-[#1A110C] rounded-lg px-5 py-4 sm:p-6 flex flex-col items-center gap-3.5 text-center">
            <p className="text-xs font-bold text-[#FAF0DC] tabular-nums">
              <span className="text-[#FFE394]">
                Daily #{dailyInfo.challengeNumber}
              </span>
              <span aria-hidden="true" className="mx-1.5 text-[#E8D7BC]/60">
                ·
              </span>
              <span>{dailyInfo.dateUtc} UTC</span>
            </p>

            <div className="flex flex-col items-center gap-2">
              <div className="relative flex items-center justify-center">
                <HeroCozyCrateImg className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-[0_3px_0_#1A110C]" />
                <PixelSparkle className="w-4 h-4 absolute -top-1 -right-1" />
              </div>
              <h1 className="tiny-tidy-wordmark text-2xl sm:text-3xl font-black leading-none text-balance">
                — Tiny Tidy —
              </h1>
            </div>

            <p className="text-sm font-medium text-[#FAF0DC] leading-snug max-w-[30ch]">
              Fit every cozy pixel cat into the wooden crate without
              overlapping.
            </p>

            <button
              type="button"
              onClick={() => window.location.assign('/game.html')}
              className="pixel-btn rounded-xl w-full min-h-[48px] py-3 px-6 bg-[#F4B856] hover:bg-[#FFCA6C] text-[#1A110C] pixel-heading text-base font-black whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF0DC] focus-visible:ring-offset-2 focus-visible:ring-offset-[#382116]"
            >
              Play
            </button>

            {(hasStreak || dailyInfo.completedCount > 0) && (
              <p className="text-xs font-semibold text-[#FAF0DC] tabular-nums">
                {hasStreak && (
                  <span className="text-[#FFE394] font-bold">
                    Streak: {dailyInfo.streak.current}d
                  </span>
                )}
                {hasStreak && dailyInfo.completedCount > 0 && (
                  <span aria-hidden="true" className="mx-1.5 text-[#E8D7BC]/60">
                    ·
                  </span>
                )}
                {dailyInfo.completedCount > 0 && (
                  <span>{dailyInfo.completedCount} solved today</span>
                )}
              </p>
            )}

            <nav
              aria-label="Legal"
              className="flex items-center justify-center gap-1 pt-0.5 text-[11px] font-medium text-[#E8D7BC]"
            >
              <button
                type="button"
                onClick={() => setInfoModalTab('privacy')}
                className="min-h-[44px] px-2 inline-flex items-center underline underline-offset-2 hover:text-[#FFE394] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4B856]"
              >
                Privacy
              </button>
              <span aria-hidden="true" className="text-[#E8D7BC]/60">
                ·
              </span>
              <button
                type="button"
                onClick={() => setInfoModalTab('terms')}
                className="min-h-[44px] px-2 inline-flex items-center underline underline-offset-2 hover:text-[#FFE394] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4B856]"
              >
                Terms
              </button>
            </nav>
          </div>
        </main>
      </div>

      {infoModalTab && (
        <InfoModal
          initialTab={infoModalTab}
          onClose={() => setInfoModalTab(null)}
        />
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
