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
      className="fixed top-0 left-0 z-[60] flex h-11 w-screen max-w-[100vw] items-center justify-center gap-3 border-b border-info/40 bg-info px-3 text-sm font-medium text-info-content"
    >
      <span>This site is a demo.</span>
      <button
        type="button"
        className="btn btn-xs btn-outline border-info-content/50 text-info-content hover:bg-info-content hover:text-info"
        onClick={handleReset}
      >
        Reset demo
      </button>
    </div>
  );
};

export default DemoBanner;
