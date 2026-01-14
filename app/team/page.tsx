import React from "react";
import RosterCard from "./components/RosterCard/RosterCard";
import GlossaryCard from "./components/GlossaryCard";
import DraftCard from "@/app/components/DraftCountdown/DraftCard";
import EditTeamHeaderButton from "./components/EditTeamHeaderButton";
import Scores from "./components/Scores";
import { MembersService } from "@/lib/services/league/members_service";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { ProfileService } from "@/lib/services/profile/profile_service";
import { DraftService } from "@/lib/services/draft/draft_service";
import { TeamService } from "@/lib/services/team/team_service";
import { PlayerService } from "@/lib/services/player/player_service";
import { Roster } from "@/lib/types";
import { PageContainer, PageHeader } from "@/app/components/Layout";

const TeamPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const params = await searchParams;
  const leagueId =
    typeof params.leagueId === "string" ? params.leagueId : undefined;
  const userId = typeof params.userId === "string" ? params.userId : undefined;

  if (!leagueId || !userId) {
    console.error(
      "League ID: " + leagueId + " or user ID: " + userId + " is missing"
    );
    return <div>Error loading team data</div>;
  }

  const member = await MembersService.getLeagueMember(leagueId, userId);
  const [league, profile, draft, week] = await Promise.all([
    LeagueService.getLeague(leagueId),
    ProfileService.getProfile(member.data?.user_id ?? ""),
    DraftService.getDraftByLeagueId(leagueId),
    TeamService.getWeek(),
  ]);

  // Get roster for the current week (falls back to base roster if no snapshot exists)
  const rosterResult = await TeamService.getRosterForWeek(
    leagueId,
    member.data?.user_id ?? "",
    week.data?.week_number ?? 1
  );

  const rosterWithPlayers = await PlayerService.enrichRosterData(
    rosterResult.data ?? []
  );
  const isDraftCompleted = draft.data?.is_completed ?? false;

  return (
    <PageContainer>
      <PageHeader
        title="Your Team"
        breadcrumb={{
          label: `${league.data?.name ?? "League"} page`,
          href: `/league/${league.data?.short_code ?? ""}`,
        }}
        actions={
          <EditTeamHeaderButton
            teamName={member.data?.team_name ?? ""}
            teamLogo={member.data?.team_icon ?? ""}
            leagueId={leagueId}
            teamId={""}
          />
        }
      />
      <div className="flex flex-row items-start justify-between gap-2 px-6 py-6 mx-8">
        <div className="flex flex-row items-start gap-2">
          <img
            src={
              member.data?.team_icon
                ? member.data.team_icon
                : "/icons/baseball-bat.svg"
            }
            alt="team-logo"
            className="size-32"
          />
          <div className="team-info p-4">
            <h1 className="text-2xl font-bold py-1">
              {member.data?.team_name
                ? member.data.team_name
                : "Loading Team Name..."}
            </h1>
            <h4 className="text-sm font-semibold">
              {profile.data?.name
                ? profile.data.name
                : "Loading Team Manager..."}
            </h4>
          </div>
        </div>
        <Scores wins={1} losses={2} draws={3} />
      </div>
      <div className="flex flex-col gap-4 px-6 pb-6">
        {!isDraftCompleted ? (
          <DraftCard
            draftType={
              draft.data?.draft_order_type === "snake" ? "Snake" : "Auction"
            }
            draftDate={
              draft.data?.scheduled_start
                ? new Date(draft.data.scheduled_start)
                : undefined
            }
          />
        ) : (
          <RosterCard
            week={week.data?.week_number ?? 1}
            roster={rosterWithPlayers.data ?? []}
            leagueId={leagueId}
            userId={member.data?.user_id ?? ""}
          />
        )}
        <GlossaryCard />
      </div>
    </PageContainer>
  );
};

export default TeamPage;
