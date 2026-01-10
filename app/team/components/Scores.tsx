import React from "react";

interface ScoresProps {
  wins?: number;
  losses?: number;
  draws?: number;
}

const Scores = ({ wins = 0, losses = 0, draws = 0 }: ScoresProps) => {
  const formatNumber = (num: number) => {
    return num.toString().padStart(2, "0");
  };

  return (
    <div className="score-component flex flex-row gap-2">
      <div className="card bg-base-200 shadow-sm h-32 w-24 flex flex-col items-center justify-center">
        <div className="text-2xl font-bold text-center">
          {formatNumber(wins)}
        </div>
        <div className="text-xs font-semibold text-center mt-1">
          Wins
        </div>
      </div>
      <div className="card bg-base-200 shadow-sm h-32 w-24 flex flex-col items-center justify-center">
        <div className="text-2xl font-bold text-center">
          {formatNumber(losses)}
        </div>
        <div className="text-xs font-semibold text-center mt-1">
          Losses
        </div>
      </div>
      <div className="card bg-base-200 shadow-sm h-32 w-24 flex flex-col items-center justify-center">
        <div className="text-2xl font-bold text-center">
          {formatNumber(draws)}
        </div>
        <div className="text-xs font-semibold text-center mt-1">
          Draws
        </div>
      </div>
    </div>
  );
};

export default Scores;
