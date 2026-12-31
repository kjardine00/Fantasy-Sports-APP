"use client";
import React, { useEffect, useState } from "react";
import { useLeague } from "../../LeagueContext";
import {
  PageContainer,
  PageHeader,
  PageSection,
} from "@/app/components/Layout";
import CountdownTimer from "@/app/components/DraftCountdown/CountdownTimer";
import { getDraftByLeagueIDAction } from "@/lib/server_actions/draft_actions";
import { Draft } from "@/lib/types";
import { isJoinableSeedLeague } from "@/lib/local-db/joinable-drafts";
import MemberSection from "./components/MemberSection";
import StartDraftButton from "./components/StartDraftButton";
import { useWaitingRoomChannel } from "./hooks/useWaitingRoomChannel";
import { useJoinableDemoAutoStart } from "./hooks/useJoinableDemoAutoStart";

const WaitingRoomPage = () => {
  const { league, leagueMember, isCommissioner, profile } = useLeague();
  const [draft, setDraft] = useState<Draft | null>(null);
  const isJoinableDemoLeague = isJoinableSeedLeague(league);

  const channelData = useWaitingRoomChannel({
    leagueId: league.id!,
    league,
    currentUserId: leagueMember.user_id,
    managerName: profile.name || "Team Manager",
    teamName: leagueMember.team_name || "Team Name",
    leagueShortCode: league.short_code || "",
  });

  const joinableAutoStart = useJoinableDemoAutoStart({
    enabled: isJoinableDemoLeague && !channelData.isLoading,
    draftId: draft?.id ?? null,
    leagueShortCode: league.short_code || "",
  });

  // Load draft data
  useEffect(() => {
    (async () => {
      const draftResult = await getDraftByLeagueIDAction(league.id!);
      if (draftResult.data) {
        setDraft(draftResult.data);
      }
    })();
  }, [league.id]);

  if (channelData.isLoading) {
    return (
      <PageContainer>
        <PageHeader title={`${league.name}'s Draft Waiting Room`} />
        <div className="text-center py-8 mx-6">Loading members...</div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        title={`${league.name}'s Draft Waiting Room`}
        breadcrumb={{
          label: `${league.name} page`,
          href: `/league/${league.short_code || ""}`,
        }}
      />

      {/* Informational Banner */}
      <div className="mx-6 mt-6 mb-4">
        <div className="alert alert-neutral">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            className="stroke-current shrink-0 w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
          <div>
            <h3 className="font-bold">Draft Start Information</h3>
            <div className="text-xs">
              {isJoinableDemoLeague ? (
                <>
                  The draft starts automatically when this countdown ends. You
                  will enter the draft as a league member.
                </>
              ) : isCommissioner ? (
                <>
                  The draft will not start automatically. Once everyone is ready
                  and the scheduled time has arrived (or passed), click the
                  "Start Draft" button below to begin the draft.
                </>
              ) : (
                <>
                  The draft will not start automatically. The commissioner will
                  manually start the draft when everyone is ready. Please wait
                  in the waiting room.
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Countdown Timer Section */}
      <PageSection
        title={isJoinableDemoLeague ? "Draft starts in" : "Scheduled Draft Time"}
      >
        {isJoinableDemoLeague ? (
          <div className="flex flex-col items-center justify-center gap-3 px-8 py-6">
            <div className="flex flex-col p-4 bg-neutral rounded-box text-neutral-content text-center min-w-32">
              <span
                className="font-mono text-6xl font-bold"
                aria-live="polite"
                aria-label={`${joinableAutoStart.secondsRemaining} seconds`}
              >
                {String(joinableAutoStart.secondsRemaining).padStart(2, "0")}
              </span>
              <span className="text-lg font-semibold mt-1">sec</span>
            </div>
            {joinableAutoStart.isStarting && (
              <p className="text-sm text-base-content/80">Starting draft...</p>
            )}
            {joinableAutoStart.error && (
              <p className="text-sm text-error">{joinableAutoStart.error}</p>
            )}
          </div>
        ) : (
          <div className="flex flex-row items-center justify-between px-8 py-6">
            {draft?.scheduled_start && (
              <div>
                <p className="text-lg font-semibold text-base-content">
                  {new Date(draft.scheduled_start).toLocaleString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </p>
                <p className="text-lg font-semibold text-base-content">
                  {new Date(draft.scheduled_start).toLocaleString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            )}
            <div>
              <div className="scale-[1.5]">
                <CountdownTimer
                  targetDate={
                    draft?.scheduled_start
                      ? new Date(draft.scheduled_start)
                      : undefined
                  }
                />
              </div>
            </div>
          </div>
        )}
      </PageSection>

      {/* Member status sections */}
      <PageSection title="Ready">
        <MemberSection members={channelData.activeMembers} />
      </PageSection>

      <PageSection title="Not Ready" showBorderTop>
        <MemberSection members={channelData.inactiveMembers} />
      </PageSection>

      {/* Start Draft Button */}
      {isCommissioner && !isJoinableDemoLeague && (
        <StartDraftButton
          draftId={draft?.id || null}
          leagueId={league.id!}
          leagueShortCode={league.short_code || ""}
          sendBroadcast={channelData.sendBroadcast}
        />
      )}
    </PageContainer>
  );
};

export default WaitingRoomPage;
