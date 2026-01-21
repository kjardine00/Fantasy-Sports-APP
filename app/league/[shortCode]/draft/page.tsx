"use client";

import React, { useCallback, useState, useEffect, useRef } from "react";
import { useParams, useRouter, usePathname } from "next/navigation";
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
  const pathname = usePathname();
  const shortCode = params.shortCode as string;
  const { draft, refreshDraft } = useDraft();
  const { leagueMember } = useLeague();
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [showNavigationModal, setShowNavigationModal] = useState(false);
  const pendingNavigationRef = useRef<string | null>(null);
  const shouldBlockNavigationRef = useRef(true);

  
  const handlePickMade = useCallback(() => {
    refreshDraft();
  }, [refreshDraft]);

  const handleDraftEnd = useCallback(() => {
    shouldBlockNavigationRef.current = false;
    setShowCompletionModal(true);
  }, [])

  // const handleGoToRoster = useCallback(() => {
  //   router.push(`/league/${leagueShortCode}/rosters`);
  // }, [router, leagueShortCode])

  useDraftChannel(handlePickMade, handleDraftEnd);

  // Warn user before navigating away from draft page (browser-level navigation)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (shouldBlockNavigationRef.current) {
        e.preventDefault();
        // Modern browsers ignore custom messages and show their own
        e.returnValue = "";
        return "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  // Intercept link clicks for internal navigation
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (!shouldBlockNavigationRef.current) return;

      const target = e.target as HTMLElement;
      const link = target.closest('a[href]') as HTMLAnchorElement;
      
      if (link && link.href) {
        const url = new URL(link.href);
        const currentUrl = new URL(window.location.href);
        
        // Only intercept internal navigation (same origin)
        if (url.origin === currentUrl.origin && url.pathname !== currentUrl.pathname) {
          e.preventDefault();
          e.stopPropagation();
          pendingNavigationRef.current = url.pathname;
          setShowNavigationModal(true);
        }
      }
    };

    document.addEventListener('click', handleClick, true);

    return () => {
      document.removeEventListener('click', handleClick, true);
    };
  }, []);

  // Handle navigation confirmation
  const handleConfirmNavigation = useCallback(() => {
    shouldBlockNavigationRef.current = false;
    setShowNavigationModal(false);
    
    if (pendingNavigationRef.current) {
      router.push(pendingNavigationRef.current);
      pendingNavigationRef.current = null;
    }
  }, [router]);

  const handleCancelNavigation = useCallback(() => {
    setShowNavigationModal(false);
    pendingNavigationRef.current = null;
  }, []);

  return (
    <div>
      <div className="sticky top-20 z-40">
        <Banner />
        <DraftOrder />
      </div>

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
                  <PickHistory />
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
          shouldBlockNavigationRef.current = false;
          const teamId = leagueMember?.league_number?.toString() ?? '';
          router.push(`/league/${shortCode}/schedule/${teamId}`);
        }}
        title="Draft Complete! 🎉"
        description="All picks have been made. Your roster is ready!"
        confirmText="View Schedule"
        cancelText=""
        variant="primary"
        showIcon={true}
        isDismissible={false}
      />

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
