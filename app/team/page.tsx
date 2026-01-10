import React from "react";
import TeamInfoCard from "./components/TeamInfoCard";
import RosterCard from "./components/RosterCard/RosterCard";
import GlossaryCard from "./components/GlossaryCard";
import DraftCard from "@/app/components/DraftCountdown/DraftCard";
import { MembersService } from "@/lib/services/league/members_service";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { ProfileService } from "@/lib/services/profile/profile_service";
import { DraftService } from "@/lib/services/draft/draft_service";
import { TeamService } from "@/lib/services/team/team_service";
import { PlayerService } from "@/lib/services/player/player_service";
import { Roster } from "@/lib/types";

const TeamPage = async ({ 
  searchParams 
}: { 
  searchParams: Promise<{ [key: string]: string | string[] | undefined }> 
}) => {
  const params = await searchParams;
  const leagueId = typeof params.leagueId === 'string' ? params.leagueId : undefined;
  const leagueNumber = typeof params.teamId === 'string' ? params.teamId : undefined;

  if (!leagueId || !leagueNumber) {
    console.error(
      "League ID: " + leagueId + " or league number: " + leagueNumber + " is missing"
    );
    return <div>Error loading team data</div>;
  }

  const member = await MembersService.getMemberInfobyTeamId(leagueId, leagueNumber);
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
  
  const rosterWithPlayers = await PlayerService.enrichRosterData(rosterResult.data ?? [])
  const isDraftCompleted = draft.data?.is_completed ?? false;

  return (
    <div className="min-h-screen bg-linear-to-br from-base-200 to-base-300">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-4">
          <TeamInfoCard
            teamName={member.data?.team_name ?? ""}
            teamLogo={member.data?.team_icon ?? ""}
            teamManager={profile.data?.name ?? ""}
            leagueName={league.data?.name ?? ""}
            leagueId={leagueId}
            leagueShortCode={league.data?.short_code ?? ""}
            teamId={leagueNumber}
          />
          {!isDraftCompleted ? (
            <div className="card bg-base-200 card-xl shadow-sm">
              <div className="card-body">
                <DraftCard
                  draftType={draft.data?.draft_order_type === "snake" ? "Snake" : "Auction"}
                  draftDate={draft.data?.scheduled_start ? new Date(draft.data.scheduled_start) : undefined}
                />
              </div>
            </div>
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
      </div>
    </div>
  );
};

export default TeamPage;

