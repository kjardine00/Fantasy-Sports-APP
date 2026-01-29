"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Realistic from "react-canvas-confetti/dist/presets/realistic";
import Banner from "./components/Banner";
import DraftOrder from "./components/DraftOrder/DraftOrder";
import PickQueue from "./components/Roster&Queue/PickQueue";
import Roster from "./components/Roster&Queue/Roster";
import DraftablePlayers from "./components/MainSection/DraftablePlayers";
import PickHistory from "./components/PickHistory/PickHistory";
import DraftSoundNotification from "@/app/league/[shortCode]/draft/components/DraftSoundNotification";
import { useDraftChannel } from "./hooks/useDraftChannel";
import { useDraftNavigation } from "./hooks/useDraftNavigation";
import { useDraftModals } from "./hooks/useDraftModals";
import { useDraft } from "./context/DraftContext";
import ConfirmationModal from "@/app/components/ConfirmationModal/ConfirmationModal";
import { useLeague } from "../LeagueContext";

const DraftPage = () => {

  const debugTimerOff: boolean = false;

  const params = useParams();
  const shortCode = params.shortCode as string;
  const { draft, refreshDraft, isDraftEnded } = useDraft();
  const { leagueMember } = useLeague();
  
  // Sound notification state
  const [soundOn, setSoundOn] = useState(true);
  
  const {
    showNavigationModal,
    handleConfirmNavigation,
    handleCancelNavigation,
    disableBlocking,
  } = useDraftNavigation();

  const {
    showCompletionModal,
    showCompletionModalHandler,
    handleCompletionConfirm,
  } = useDraftModals({
    shortCode,
    teamId: leagueMember?.id ?? undefined,
    disableBlocking,
  });

  const handlePickMade = useCallback(() => {
    refreshDraft();
  }, [refreshDraft]);

  useDraftChannel(handlePickMade);

  // React to draft end detection from DraftProvider
  // Temporarily disabled for debug — re-enable to show draft complete modal
  // useEffect(() => {
  //   if (isDraftEnded) {
  //     showCompletionModalHandler();
  //   }
  // }, [isDraftEnded, showCompletionModalHandler]);

  return (
    <div className="league-page min-h-screen bg-base-200">
      <DraftSoundNotification soundOn={soundOn} />
      <div className="sticky top-20 z-40">
        <Banner 
          soundOn={soundOn}
          onSoundToggle={() => setSoundOn(!soundOn)}
        />
        <DraftOrder debugTimerOff={debugTimerOff} />
      </div>

      <div>
        <div className="w-full max-w-[1800px] mx-auto px-4 py-8 h-[calc(100vh-250px)]">
          <div className="flex flex-col lg:flex-row gap-6 items-start h-full">
            {/* Left Sidebar Column */}
            <div className="flex flex-col gap-4 w-full lg:w-80 xl:w-96 shrink-0">
              <div className="card bg-base-100 shadow-lg">
                <div className="card-body">
                  <PickQueue />
                  <div className="divider w-full my-2 mx-0"></div>
                  <Roster />
                </div>
              </div>
            </div>

            {/* Main Content Column */}
            <div className="flex flex-col gap-4 w-full lg:flex-1">
              <div className="card bg-base-100 shadow-lg">
                <div className="card-body">
                  {/* <OnTheClock /> */}
                  <DraftablePlayers />
                  {/* //TODO: Add League Settings View if the player is the commisioner */}
                  {/* <div className="">League Settings</div> */}
                </div>
              </div>
            </div>

            {/* Right Sidebar Column */}
            <div className="flex flex-col gap-4 w-full lg:w-80 xl:w-96 shrink-0 h-full">
              <div className="sidebar-container card bg-base-100 shadow-lg flex flex-col h-full">
                <div className="card-body flex-1 overflow-hidden">
                  <PickHistory />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Temporarily disabled for debug — re-enable for draft complete modal + confetti */}
      {/* {showCompletionModal && (
        <Realistic 
          autorun={{ speed: 0.3 }}
          decorateOptions={(options) => ({
            ...options,
            origin: { y: 0.5 }
          })}
        />
      )}

      <ConfirmationModal
        isOpen={showCompletionModal}
        onClose={() => { }}
        onConfirm={handleCompletionConfirm}
        title="Draft Complete! 🎉"
        description="All picks have been made. Set your first week's lineup now!"
        confirmText="View Your Team"
        cancelText=""
        variant="primary"
        showIcon={true}
        isDismissible={false}
      /> */}

      <ConfirmationModal
        isOpen={showNavigationModal}
        onClose={handleCancelNavigation}
        onConfirm={handleConfirmNavigation}
        title="Leave Draft Page?"
        description="Are you sure you want to navigate away from the draft? You may lose your place in the draft."
        confirmText="Leave"
        cancelText="Stay"
        variant="warning"
        isDismissible={true}
      />
    </div>
  );
};

export default DraftPage;
