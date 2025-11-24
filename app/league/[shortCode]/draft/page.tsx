"use client";

import React, { useCallback, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Banner from "./components/Banner";
import DraftOrder from "./components/DraftOrder/DraftOrder";
import PickQueue from "./components/Roster&Queue/PickQueue";
import Roster from "./components/Roster&Queue/Roster";
import DraftablePlayers from "./components/MainSection/DraftablePlayers";
import PickHistory from "./components/PickHistory/PickHistory";
import { useDraftChannel } from "./hooks/useDraftChannel";
import { useDraft } from "./context/DraftContext";
import ConfirmationModal from "@/app/components/ConfirmationModal/ConfirmationModal";
import { useLeague } from "../LeagueContext";

const DraftPage = () => {
  const router = useRouter();
  const params = useParams();
  const shortCode = params.shortCode as string;
  const { draft, refreshDraft } = useDraft();
  const [showCompletionModal, setShowCompletionModal] = useState(false);

  
  const handlePickMade = useCallback(() => {
    refreshDraft();
  }, [refreshDraft]);

  const handleDraftEnd = useCallback(() => {
    setShowCompletionModal(true);
  }, [])

  // const handleGoToRoster = useCallback(() => {
  //   router.push(`/league/${leagueShortCode}/rosters`);
  // }, [router, leagueShortCode])

  useDraftChannel(handlePickMade, handleDraftEnd);

  return (
    <div>
      <Banner />
      <DraftOrder />

      <div className="league-page bg-base-200">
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
                  {/* <PickHistory /> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={showCompletionModal}
        onClose={() => {}}
        onConfirm={() => {
          router.push(`/league/${shortCode}/rosters`);
        }}
        title="Draft Complete! 🎉"
        description="All picks have been made. Your roster is ready!"
        confirmText="View Roster"
        cancelText=""
        variant="primary"
        showIcon={true}
        isDismissible={false}
      />
    </div>
  );
};

export default DraftPage;
