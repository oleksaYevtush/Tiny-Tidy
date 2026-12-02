import { useState } from 'react';

type InfoTab = 'privacy' | 'terms';

type InfoModalProps = {
  readonly initialTab: InfoTab;
  readonly onClose: () => void;
};

export const InfoModal = ({ initialTab, onClose }: InfoModalProps) => {
  const [activeTab, setActiveTab] = useState<InfoTab>(initialTab);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D3548]/65 p-4"
    >
      <div className="pixel-panel w-full max-w-md max-h-[85vh] bg-[#FDF7EC] p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="info-modal-title"
            className="pixel-heading text-sm sm:text-base font-black text-[#2D3548]"
          >
            {activeTab === 'privacy' ? 'Privacy Policy' : 'Terms of Use'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="pixel-btn px-2.5 py-1 bg-[#E9BFCB] text-[#2D3548] text-xs font-bold cursor-pointer"
          >
            Close
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            aria-pressed={activeTab === 'privacy'}
            className={`pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer ${
              activeTab === 'privacy'
                ? 'bg-[#A9CDBE] text-[#2D3548]'
                : 'bg-[#FFFDF8] text-[#3B465C]'
            }`}
          >
            Privacy
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('terms')}
            aria-pressed={activeTab === 'terms'}
            className={`pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer ${
              activeTab === 'terms'
                ? 'bg-[#A9CDBE] text-[#2D3548]'
                : 'bg-[#FFFDF8] text-[#3B465C]'
            }`}
          >
            Terms
          </button>
        </div>

        <div className="pixel-panel-sm p-3 overflow-y-auto text-xs leading-relaxed text-[#2D3548] space-y-2">
          {activeTab === 'privacy' ? (
            <>
              <p>
                <strong>Tiny Tidy: Pack &amp; Go</strong> runs inside
                Reddit&apos;s Devvit Web platform. We only use your Reddit
                username (when available) to save your best daily star rating
                and move count in Reddit&apos;s Redis storage.
              </p>
              <p>
                <strong>No Cookies or Trackers:</strong> This game sets zero
                tracking cookies, uses no third-party analytics, and loads no
                external advertising or font trackers.
              </p>
              <p>
                <strong>Aggregate Counters:</strong> We keep a non-personal
                daily completion counter so players can see how many Redditors
                packed today&apos;s suitcase.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>Free Community Puzzle:</strong> Tiny Tidy: Pack &amp; Go
                is provided free of charge for Reddit communities via Devvit Web.
              </p>
              <p>
                <strong>Fair Play:</strong> Score submissions are validated on
                the server against the active daily puzzle and valid move
                bounds.
              </p>
              <p>
                <strong>Platform Rules:</strong> Use of this interactive post is
                governed by the Reddit User Agreement and hosting subreddit
                rules.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
