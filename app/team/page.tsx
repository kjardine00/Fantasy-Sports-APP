import React from "react";
import TeamInfoCard from "./components/TeamInfoCard";
import RosterCard from "./components/RosterCard/RosterCard";
import GlossaryCard from "./components/GlossaryCard";
import { MembersService } from "@/lib/services/league/members_service";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { ProfileService } from "@/lib/services/profile/profile_service";
import { DraftService } from "@/lib/services/draft/draft_service";
import { TeamService } from "@/lib/services/team/team_service";
import { PlayerService } from "@/lib/services/player_service";
import { Roster } from "@/lib/types/database_types";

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
  const [league, profile, draft, week, roster] = await Promise.all([
    LeagueService.getLeague(leagueId),
    ProfileService.getProfile(member.data?.user_id ?? ""),
    DraftService.getDraftByLeagueId(leagueId),
    TeamService.getWeek(),
    TeamService.getRoster(leagueId, member.data?.user_id ?? "")
  ]);
  
  const rosterWithPlayers = await PlayerService.enrichRosterData(roster.data ?? [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200 to-base-300">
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
          <RosterCard week={week.data?.week_number ?? 1} roster={rosterWithPlayers.data ?? []} />
          <GlossaryCard />
        </div>
      </div>
    </div>
  );
};

export default TeamPage;

