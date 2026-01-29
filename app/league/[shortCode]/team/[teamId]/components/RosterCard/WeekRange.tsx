import React from 'react';

const WeekRange = ({
    week,
    setWeek,
    minWeek = 1,
    maxWeek = 7
}: {
    week: number;
    setWeek: (week: number) => void;
    minWeek?: number;
    maxWeek?: number;
}) => {
    const weeksToShow = (() => {
        // Prefer selected week in the middle: show [week-1, week, week+1]
        if (week > minWeek && week < maxWeek) {
            return [week - 1, week, week + 1];
        }
        // First week: show first three (or fewer if near maxWeek)
        if (week === minWeek) {
            const end = Math.min(minWeek + 2, maxWeek);
            return Array.from({ length: end - minWeek + 1 }, (_, i) => minWeek + i);
        }
        // Last week: show last three
        const start = Math.max(minWeek, maxWeek - 2);
        return Array.from({ length: maxWeek - start + 1 }, (_, i) => start + i);
    })();
    const handlePrevious = () => {
        if (week > minWeek) {
            setWeek(week - 1);
        }
    };

    const handleNext = () => {
        if (week < maxWeek) {
            setWeek(week + 1);
        }
    };

    return (
        <div className="flex items-center gap-2">
            <span className="text-base-content font-medium">Set Lineup:</span>

            <div className="join">
                {/* Left Arrow Button */}
                <button
                    className="btn btn-square join-item"
                    onClick={handlePrevious}
                    disabled={week <= minWeek}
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
                            d="M15 19l-7-7 7-7"
                        />
                    </svg>
                </button>

                {/* Week Buttons */}
                {weeksToShow.map((weekNum) => (
                    <button
                        key={weekNum}
                        className={`btn join-item ${weekNum === week
                                ? 'btn-primary'
                                : 'btn-ghost text-base-content/60'
                            }`}
                        onClick={() => setWeek(weekNum)}
                    >
                        WEEK {weekNum}
                    </button>
                ))}

                {/* Right Arrow Button */}
                <button
                    className="btn btn-square join-item"
                    onClick={handleNext}
                    disabled={week >= maxWeek}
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
                            d="M9 5l7 7-7 7"
                        />
                    </svg>
                </button>
            </div>

            {/* Vertical Separator */}
            {/* <div className="divider divider-horizontal mx-1"></div> */}

            {/* Calendar Icon Button */}
            {/* <button className="btn btn-ghost btn-square">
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
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      </button> */}
        </div>
    );
};

export default WeekRange;