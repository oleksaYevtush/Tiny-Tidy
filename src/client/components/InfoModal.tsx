import { useEffect, useRef, useState } from 'react';

type InfoTab = 'privacy' | 'terms';

type InfoModalProps = {
  readonly initialTab: InfoTab;
  readonly onClose: () => void;
};

export const InfoModal = ({ initialTab, onClose }: InfoModalProps) => {
  const [activeTab, setActiveTab] = useState<InfoTab>(initialTab);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A110C]/80 p-3.5 sm:p-5 overflow-y-auto"
    >
      <div className="pixel-panel rounded-2xl w-full max-w-md max-h-[85vh] my-auto bg-[#36251B] p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="info-modal-title"
            className="pixel-heading text-sm sm:text-base font-black text-[#FAF0DC]"
          >
            {activeTab === 'privacy' ? 'Privacy Policy' : 'Terms of Use'}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="pixel-btn rounded-xl min-h-[44px] min-w-[44px] px-3 py-2 bg-[#E27A48] hover:bg-[#EC8858] text-[#1A110C] text-xs font-bold whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A]"
          >
            Close
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            aria-pressed={activeTab === 'privacy'}
            className={`pixel-btn rounded-xl min-h-[44px] px-3.5 py-2 text-xs font-bold whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A] ${
              activeTab === 'privacy'
                ? 'bg-[#F4B856] text-[#1A110C]'
                : 'bg-[#483224] hover:bg-[#5A3E2D] text-[#FAF0DC]'
            }`}
          >
            Privacy
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('terms')}
            aria-pressed={activeTab === 'terms'}
            className={`pixel-btn rounded-xl min-h-[44px] px-3.5 py-2 text-xs font-bold whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDC8A] ${
              activeTab === 'terms'
                ? 'bg-[#F4B856] text-[#1A110C]'
                : 'bg-[#483224] hover:bg-[#5A3E2D] text-[#FAF0DC]'
            }`}
          >
            Terms
          </button>
        </div>

        <div className="pixel-panel-sm rounded-xl p-3 overflow-y-auto text-xs leading-relaxed text-[#FAF0DC] space-y-2">
          {activeTab === 'privacy' ? (
            <>
              <p>
                <strong>Tiny Tidy: Cozy Cats</strong> stores only anonymous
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
                <strong>Free Cozy Puzzle:</strong> Tiny Tidy: Cozy Cats is a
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
