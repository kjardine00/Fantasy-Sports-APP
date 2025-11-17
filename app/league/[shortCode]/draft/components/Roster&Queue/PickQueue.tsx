import React from "react";
import { useDraft } from "../../context/DraftContext";
import { removeFromQueueAction } from "@/lib/server_actions/draft_actions";

const PickQueue = () => {
  const { myQueue } = useDraft();

  return (
    <div>
      <div className="flex justify-between items-center text-lg font-bold mb-4">
        <div>Pick Queue</div>
        <div className="flex items-center gap-2">
          <div className="text-sm font-semibold">Autopick</div>
          <input
            type="checkbox"
            className="toggle toggle-secondary"
            // TODO: Implement AutoPick Function
            checked={false}
            onChange={() => {}}
          />
        </div>
      </div>
      <div className="divider w-full my-2 mx-0"></div>

      {!myQueue || myQueue.length === 0 ? (
        <div className="text-center text-sm text-base-content/60 py-4">
          Your queue is empty. Add players from the draftable players list.
        </div>
      ) : (
        myQueue.map((queueItem, index) => {
          const player = queueItem.player; // Already enriched!
          
          return (
            <div key={queueItem.id || index} className="m-0 p-0">
              <div className="flex flex-row items-center gap-2 my-2 mx-0">
                <div className="text-2xl font-bold">{index + 1}</div>
                <img
                  src={player.character_icon ?? ""}
                  alt={player.name}
                  className="w-10 h-10"
                />
                <div className="text-lg">{player.name}</div>
                <button
                  onClick={() => {
                    removeFromQueueAction(queueItem.draft_id, queueItem.player_id);
                  }}
                  className="btn btn-square rounded-md btn-md hover:bg-error transition-colors"
                  aria-label="Remove"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2.5}
                    stroke="currentColor"
                    className="w-5 h-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <div
                className={
                  index < myQueue.length - 1 ? `divider m-0 p-0` : ""
                }
              ></div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default PickQueue;
