import React from "react";

export interface WinsLossesDrawsProps {
  wins?: number;
  losses?: number;
  draws?: number;
  /** When true, use a more compact layout (e.g. for banners). Default false. */
  compact?: boolean;
}

const WinsLossesDraws = ({
  wins = 0,
  losses = 0,
  draws = 0,
  compact = false,
}: WinsLossesDrawsProps) => {
  const formatNumber = (num: number) => num.toString();

  const cardClass = compact
    ? "card bg-base-200 shadow-sm h-20 w-16 flex flex-col items-center justify-center"
    : "card bg-base-200 shadow-sm h-32 w-24 flex flex-col items-center justify-center";
  const valueClass = compact ? "text-lg font-bold text-center" : "text-2xl font-bold text-center";
  const labelClass = compact
    ? "text-[10px] font-semibold text-center mt-0.5"
    : "text-xs font-semibold text-center mt-1";

  return (
    <div className="score-component flex flex-row gap-2">
      <div className={cardClass}>
        <div className={valueClass}>{formatNumber(wins)}</div>
        <div className={labelClass}>Wins</div>
      </div>
      <div className={cardClass}>
        <div className={valueClass}>{formatNumber(losses)}</div>
        <div className={labelClass}>Losses</div>
      </div>
      <div className={cardClass}>
        <div className={valueClass}>{formatNumber(draws)}</div>
        <div className={labelClass}>Draws</div>
      </div>
    </div>
  );
};

export default WinsLossesDraws;
