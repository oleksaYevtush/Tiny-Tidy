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
  PeekingCalicoCatImg,
  PixelSparkle,
  PlantPotOneImg,
  PlantPotThreeImg,
  PlantPotTwoImg,
  RetroMonitorImg,
  SleepingGreyCatImg,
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
    <div className="attic-backdrop relative min-h-dvh w-full overflow-x-clip text-[#FAF0DC] flex flex-col items-center justify-center px-3 sm:px-6 py-2 sm:py-4">
      <div className="w-full max-w-[min(27rem,max(18rem,calc((100dvh-3rem)*0.66)))] my-auto pl-[7.5%] pr-[3%] pt-[14%] pb-1">
        <div className="relative w-full craft-wall-mat rounded-b-xl rounded-t-[2px] pl-[6.8%] pr-[9.2%] pt-[9.5%] pb-[8.0%]">
          {/* Top overhanging wooden shelf + 7 props & anchored sparkle */}
          <div
            aria-hidden="true"
            className="wood-shelf pointer-events-none absolute -top-[2.2%] -left-[1.6%] -right-[1.6%] h-[3.8%] min-h-[8px] rounded-[2px] z-25"
          >
            <PixelSparkle className="absolute bottom-full mb-[12.5%] left-[21.5%] w-[3.2%] aspect-square opacity-90" />
            <SleepingOrangeCatImg className="absolute bottom-full translate-y-[4%] left-[4.2%] w-[22.4%]" />
            <YarnPinkImg className="absolute bottom-full translate-y-[7%] left-[27.4%] w-[11.8%]" />
            <PlantPotOneImg className="absolute bottom-full translate-y-[4%] left-[39.8%] w-[11.2%]" />
            <PlantPotTwoImg className="absolute bottom-full translate-y-[4%] left-[52.0%] w-[9.6%]" />
            <BooksMouseImg className="absolute bottom-full translate-y-[4%] left-[62.6%] w-[9.8%]" />
            <PlantPotThreeImg className="absolute bottom-full translate-y-[4%] left-[73.6%] w-[7.9%]" />
            <TallPottedPlantImg className="absolute bottom-full translate-y-[4%] left-[82.4%] w-[16.6%]" />
          </div>

          <div aria-hidden="true" className="pointer-events-none">
            <div className="absolute top-[1%] -left-[2.2%] w-[27%] -rotate-[10deg] origin-top-right z-20">
              <LampGarlandImg className="w-full" />
            </div>
            <div className="absolute top-[1%] -right-[2.2%] w-[27%] rotate-[10deg] origin-top-left z-20">
              <div className="-scale-x-100">
                <LampGarlandImg className="w-full" />
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[41%] -left-[5.5%] w-[10.8%] z-25 flex flex-col items-center"
          >
            <RetroMonitorImg className="w-[92%] translate-y-[5%]" />
            <div className="wood-shelf w-full aspect-[6/1] min-h-[6px] rounded-[2px]" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[66%] -left-[5.5%] w-[10.8%] z-25 flex flex-col items-center"
          >
            <BooksMouseImg className="w-[90%] translate-y-[5%]" />
            <div className="wood-shelf w-full aspect-[6/1] min-h-[6px] rounded-[2px]" />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[75%] bottom-[11%] left-[1.6%] w-[3.6%] flex flex-col justify-between z-10"
          >
            <WalnutPawPrint className="w-full h-auto" />
            <WalnutPawPrint className="w-full h-auto" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[25%] bottom-[11%] right-[2.2%] w-[3.6%] flex flex-col justify-between z-10"
          >
            <WalnutPawPrint className="w-full h-auto" />
            <WalnutPawPrint className="w-full h-auto" />
            <WalnutPawPrint className="w-full h-auto" />
            <WalnutPawPrint className="w-full h-auto" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[1.6%] left-[1.6%] right-[2.2%] flex items-center justify-between z-10"
          >
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
            <WalnutPawPrint className="w-[3.8%] h-auto" />
          </div>

          <main className="wood-frame relative w-full rounded-[3px] p-[5.5%] flex flex-col z-15">
            <div aria-hidden="true" className="pointer-events-none">
              <SleepingGreyCatImg className="absolute bottom-full translate-y-[6%] left-[19%] w-[19.8%] z-25" />
              <PeekingCalicoCatImg className="absolute bottom-full translate-y-[14%] left-[55.5%] w-[13.2%] z-25" />
            </div>

            <PawCornerCap className="pointer-events-none absolute -top-[1.5%] -left-[1.5%] w-[8.5%] aspect-square z-25" />
            <PawCornerCap className="pointer-events-none absolute -top-[1.5%] -right-[1.5%] w-[8.5%] aspect-square z-25" />
            <PawCornerCap className="pointer-events-none absolute -bottom-[1.5%] -left-[1.5%] w-[8.5%] aspect-square z-25" />
            <PawCornerCap className="pointer-events-none absolute -bottom-[1.5%] -right-[1.5%] w-[8.5%] aspect-square z-25" />

          <div className="bg-[#382116] border-2 border-[#1A110C] rounded-lg px-4 py-3 sm:p-5 flex flex-col items-center gap-2.5 sm:gap-3 text-center">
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
                <HeroCozyCrateImg className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-[0_3px_0_#1A110C]" />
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
