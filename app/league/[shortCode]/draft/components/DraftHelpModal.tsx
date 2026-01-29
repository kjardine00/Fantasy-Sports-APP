"use client";

import React, { useEffect } from "react";

interface DraftHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}

const DraftHelpModal = ({ isOpen, onClose, children }: DraftHelpModalProps) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      return () => document.removeEventListener("keydown", handleEsc);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop: click outside to close */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden
      />
      <div
        className="relative z-10 w-full max-w-2xl max-h-[85vh] overflow-auto rounded-lg bg-base-100 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between bg-base-100 px-4 py-2 border-b border-base-300 rounded-t-lg z-10">
          <h2 className="text-lg font-bold">Draft Help</h2>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm btn-square"
            aria-label="Close"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <div className="p-4 pb-6">
          {children ?? (
            <div className="prose prose-sm max-w-none">
              <h3 className="text-base font-semibold mt-2 mb-2">How the Draft Works</h3>
              <p className="text-base-content/90 mb-2">
                The draft uses a snake format:
              </p>
              <ul className="list-disc pl-5 text-base-content/90 space-y-1 mb-2">
                <li><strong>Round 1:</strong> Pick in order (1st, 2nd, 3rd, etc.)</li>
                <li><strong>Round 2:</strong> Reverse order (last, second-to-last, etc.)</li>
                <li>This pattern continues each round</li>
              </ul>
              <p className="text-base-content/90 text-sm italic">
                Example: If you pick 1st in Round 1, you&apos;ll pick last in Round 2, then first again in Round 3.
              </p>

              <h3 className="text-base font-semibold mt-5 mb-2">What You Need to Know</h3>
              <ul className="list-disc pl-5 text-base-content/90 space-y-2">
                <li><strong>Roster Composition:</strong> Each week you&apos;ll set 1 pitcher and 6 hitters from your drafted players.</li>
                <li><strong>Your Turn:</strong> When it&apos;s your turn, select an available player before the timer runs out.</li>
                <li><strong>Auto-Pick:</strong> If time expires, the draft will automatically select from your queue first. If your queue is empty, a player will be chosen randomly.</li>
                <li><strong>Use Your Queue:</strong> Add players to your queue so you don&apos;t miss out on the ones you want if the timer runs out.</li>
                <li><strong>Each Player Drafts Once:</strong> Once a player is picked, they&apos;re off the board for the rest of the draft.</li>
              </ul>

              <p className="text-base-content/90 font-medium mt-5">Good luck!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DraftHelpModal;
