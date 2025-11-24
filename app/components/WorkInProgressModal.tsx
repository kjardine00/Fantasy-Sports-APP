"use client";

import { useEffect } from "react";
import ButtonDefault from "./Default/ButtonDefault";

interface WorkInProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WorkInProgressModal = ({ isOpen, onClose }: WorkInProgressModalProps) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      return () => document.removeEventListener("keydown", handleEsc);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        onClick={onClose}
      />
      <div className="relative z-10">
        <div className="card w-96 bg-base-100 shadow-xl">
          <div className="card-body text-center">
            {/* Warning Icon */}
            <div className="flex justify-center mb-4">
              <svg
                className="w-12 h-12 text-warning"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>

            {/* Title */}
            <h2 className="card-title text-2xl mb-2 justify-center">
              Work in Progress
            </h2>

            {/* Description */}
            <p className="text-sm opacity-70 mb-4">
              This is a work in progress. If you enter any data, it will be
              deleted as development continues.
            </p>

            {/* Action Button */}
            <div className="flex justify-center">
              <ButtonDefault
                variant="primary"
                shape="rounded-full"
                onClick={onClose}
              >
                I Understand
              </ButtonDefault>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkInProgressModal;

