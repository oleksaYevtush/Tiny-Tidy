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
  BooksMouseImg,
  HeroCozyCrateImg,
  LampGarlandImg,
  PawCornerCap,
  PixelSparkle,
  PlantPotOneImg,
  PlantPotThreeImg,
  PlantPotTwoImg,
  SleepingOrangeCatImg,
  TallPottedPlantImg,
  WalnutPawPrint,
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
    <div className="attic-backdrop relative min-h-dvh w-full overflow-x-clip text-[#FAF0DC] flex flex-col items-center justify-center px-3.5 sm:px-6 py-4 sm:py-6">
      <div
        aria-hidden="true"
        className="hidden 2xl:block pointer-events-none absolute inset-0"
      >
        <PixelSparkle className="w-5 h-5 absolute top-8 left-10 opacity-90" />
        <PixelSparkle className="w-6 h-6 absolute top-14 right-12 opacity-90" />
        <YarnPinkImg className="w-10 h-9 absolute bottom-6 left-10 opacity-90" />
        <YarnPinkImg className="w-9 h-8 absolute bottom-6 right-10 opacity-90" />
      </div>

      <div className="pt-10 sm:pt-12 px-2.5 sm:px-3.5 w-full flex justify-center">
        <div className="relative w-full max-w-[348px] sm:max-w-md craft-wall-mat rounded-b-xl rounded-t-[2px] px-4 pt-6 pb-6 sm:px-6 sm:pt-8 sm:pb-7">
          {/* Top wooden shelf with user PNG props */}
          <div
            aria-hidden="true"
            className="wood-shelf pointer-events-none absolute -top-2 -left-2 -right-2 h-2.5 sm:-top-2.5 sm:-left-3 sm:-right-3 sm:h-3 rounded-[3px] z-25"
          >
            <div className="absolute bottom-full left-1.5 right-1.5 sm:left-2.5 sm:right-2.5 flex items-end justify-between gap-0.5 -mb-[2px]">
              <SleepingOrangeCatImg className="w-12 h-7 sm:w-[74px] sm:h-[42px] shrink-0" />
              <YarnPinkImg className="w-5 h-5 sm:w-8 sm:h-7 shrink-0" />
              <PlantPotOneImg className="w-5 h-6 sm:w-8 sm:h-9 shrink-0" />
              <PlantPotTwoImg className="w-5 h-6 sm:w-7 sm:h-8 shrink-0" />
              <BooksMouseImg className="w-6 h-7 sm:w-8 sm:h-9 shrink-0" />
              <PlantPotThreeImg className="w-4 h-5 sm:w-6 sm:h-7 shrink-0" />
              <TallPottedPlantImg className="w-8 h-8 sm:w-11 sm:h-11 shrink-0" />
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0.5 left-0.5 right-0.5 flex items-start justify-between z-20 overflow-hidden"
          >
            <LampGarlandImg className="w-22 h-7 sm:w-28 sm:h-9 -rotate-[12deg] origin-top-right" />
            <LampGarlandImg className="w-22 h-7 sm:w-28 sm:h-9 -scale-x-100 rotate-[12deg] origin-top-left" />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 left-6 right-6 flex items-center justify-between z-10"
          >
            <WalnutPawPrint className="w-3.5 h-3.5" />
            <WalnutPawPrint className="w-3.5 h-3.5" />
            <WalnutPawPrint className="w-3.5 h-3.5" />
            <WalnutPawPrint className="w-3.5 h-3.5" />
            <WalnutPawPrint className="w-3.5 h-3.5" />
          </div>

          <main className="wood-frame relative w-full rounded-[4px] p-2 flex flex-col z-15">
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
