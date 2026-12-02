import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { DailyInfoResponse } from '../shared/api';
import {
  formatUtcDateString,
  getDailyChallengeForDate,
  getDailyChallengeNumber,
} from '../shared/game/index';
import { InfoModal } from './components/InfoModal.tsx';
import { ItemSprite } from './components/ItemSprite.tsx';
import { LogoSuitcaseIcon } from './components/PixelIcons.tsx';

export const Splash = () => {
  const [infoModalTab, setInfoModalTab] = useState<'privacy' | 'terms' | null>(
    null
  );
  const fallbackDate = formatUtcDateString(new Date());
  const fallbackChallenge = getDailyChallengeForDate(fallbackDate);
  const fallbackNumber = getDailyChallengeNumber(fallbackDate);

  const [dailyInfo, setDailyInfo] = useState<{
    readonly challengeNumber: number;
    readonly levelTitle: string;
    readonly completedCount: number;
    readonly dateUtc: string;
  }>({
    challengeNumber: fallbackNumber,
    levelTitle: fallbackChallenge.level.title,
    completedCount: 0,
    dateUtc: fallbackDate,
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
            levelTitle: data.levelTitle,
            completedCount: data.completedCount,
            dateUtc: data.dateUtc,
          });
        }
      } catch {
        // Fallback to local UTC daily metadata when previewed standalone
      }
    };
    void loadDaily();
    return () => {
      cancelled = true;
    };
  }, []);

  const previewItems = fallbackChallenge.level.items.slice(0, 3);
  const username = context.username;

  return (
    <div className="min-h-screen w-full bg-[#FDF7EC] text-[#2D3548] flex flex-col items-center justify-center px-4 py-4">
      <div className="pixel-panel w-full max-w-md p-4 sm:p-5 flex flex-col items-center gap-3 text-center">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 bg-[#A9CDBE] border-2 border-[#2D3548] text-[11px] font-bold uppercase">
            Daily #{dailyInfo.challengeNumber}
          </span>
          <span className="text-[11px] font-bold text-[#52617C]">
            {dailyInfo.dateUtc} UTC
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-[#FFFDF8] border-2 border-[#2D3548] p-1.5">
            <LogoSuitcaseIcon className="w-10 h-10" />
          </div>
          <div className="text-left">
            <h1 className="pixel-heading text-lg sm:text-xl font-black text-[#2D3548] leading-none">
              Tiny Tidy
            </h1>
            <p className="text-xs sm:text-sm font-bold text-[#52617C] mt-1">
              Pack &amp; Go • {dailyInfo.levelTitle}
            </p>
          </div>
        </div>

        {/* Miniature cozy preview sprites */}
        <div className="flex items-center justify-center gap-3 bg-[#FBF0D6] border-2 border-[#2D3548] px-4 py-2 w-full">
          {previewItems.map((item) => (
            <div key={item.id} className="w-10 h-8 flex items-center justify-center">
              <ItemSprite item={item} rotation={0} />
            </div>
          ))}
        </div>

        <p className="text-xs sm:text-sm font-semibold text-[#52617C] leading-snug">
          Pack every item into the suitcase. Rotate and arrange objects to fill
          every space without overlapping.
        </p>

        <button
          type="button"
          onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
          className="pixel-btn w-full py-2.5 px-5 bg-[#E9BFCB] hover:bg-[#F5DCE3] text-[#2D3548] pixel-heading text-sm sm:text-base font-black cursor-pointer"
        >
          {username ? `Pack Bag, ${username}` : "Pack Today's Bag"}
        </button>

        {dailyInfo.completedCount > 0 && (
          <p className="text-[11px] font-bold text-[#3B465C]">
            {dailyInfo.completedCount}{' '}
            {dailyInfo.completedCount === 1 ? 'traveler' : 'travelers'} packed
            today
          </p>
        )}

        <div className="flex items-center justify-center gap-3 text-[11px] font-bold text-[#3B465C]">
          <button
            type="button"
            onClick={() => setInfoModalTab('privacy')}
            className="underline hover:text-[#2D3548] cursor-pointer"
          >
            Privacy
          </button>
          <span aria-hidden="true">•</span>
          <button
            type="button"
            onClick={() => setInfoModalTab('terms')}
            className="underline hover:text-[#2D3548] cursor-pointer"
          >
            Terms
          </button>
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
