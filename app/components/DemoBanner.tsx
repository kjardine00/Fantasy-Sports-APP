"use client";

import { resetDemo } from "@/lib/local-db/reset";

const DemoBanner = () => {
  const handleReset = () => {
    resetDemo();
    window.location.assign("/");
  };

  return (
    <div
      role="status"
      className="fixed top-0 left-0 z-[60] flex h-11 w-screen max-w-[100vw] items-center justify-center gap-3 border-b border-warning/40 bg-warning px-3 text-sm font-medium text-warning-content"
    >
      <span>This site is a demo.</span>
      <button
        type="button"
        className="btn btn-xs btn-outline border-warning-content/50 text-warning-content hover:bg-warning-content hover:text-warning"
        onClick={handleReset}
      >
        Reset demo
      </button>
    </div>
  );
};

export default DemoBanner;
