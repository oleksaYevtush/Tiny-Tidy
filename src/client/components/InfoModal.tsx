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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A110C]/75 p-4"
    >
      <div className="pixel-panel w-full max-w-md max-h-[85vh] bg-[#36251B] p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="info-modal-title"
            className="pixel-heading text-sm sm:text-base font-black text-[#FAF0DC]"
          >
            {activeTab === 'privacy' ? 'Privacy Policy' : 'Terms of Use'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="pixel-btn min-h-[44px] min-w-[44px] px-3 py-2 bg-[#E27A48] hover:bg-[#EC8858] text-[#1A110C] text-xs font-bold whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A]"
          >
            Close
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            aria-pressed={activeTab === 'privacy'}
            className={`pixel-btn min-h-[44px] px-3.5 py-2 text-xs font-bold whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A] ${
              activeTab === 'privacy'
                ? 'bg-[#F4B856] text-[#1A110C]'
                : 'bg-[#483224] text-[#FAF0DC]'
            }`}
          >
            Privacy
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('terms')}
            aria-pressed={activeTab === 'terms'}
            className={`pixel-btn min-h-[44px] px-3.5 py-2 text-xs font-bold whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A] ${
              activeTab === 'terms'
                ? 'bg-[#F4B856] text-[#1A110C]'
                : 'bg-[#483224] text-[#FAF0DC]'
            }`}
          >
            Terms
          </button>
        </div>

        <div className="pixel-panel-sm p-3 overflow-y-auto text-xs leading-relaxed text-[#FAF0DC] space-y-2">
          {activeTab === 'privacy' ? (
            <>
              <p>
                <strong>Tiny Tidy: Cozy Attic</strong> stores only anonymous
                daily puzzle completion counts and session best scores.
              </p>
              <p>
                <strong>No Cookies or Trackers:</strong> This game sets zero
                tracking cookies, uses no third-party analytics, and loads no
                external advertising or font trackers.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>Free Cozy Puzzle:</strong> Tiny Tidy: Cozy Attic is a
                free daily spatial packing puzzle.
              </p>
              <p>
                <strong>Fair Play:</strong> Score submissions are validated on
                the server against the active daily puzzle and valid move
                bounds.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
