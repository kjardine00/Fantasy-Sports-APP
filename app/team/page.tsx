import React from "react";
import TeamInfoCard from "./components/TeamInfoCard";
import RosterCard from "./components/RosterCard/RosterCard";
import GlossaryCard from "./components/GlossaryCard";
import { MembersService } from "@/lib/services/league/members_service";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { ProfileService } from "@/lib/services/profile/profile_service";
import { DraftService } from "@/lib/services/draft/draft_service";
import { TeamService } from "@/lib/services/team/team_service";

type SearchParams = {
  leagueId: string;
  teamId: string;
};

const TeamPage = async ({ searchParams }: { searchParams: SearchParams }) => {
  const params = await searchParams;
  const leagueId = params.leagueId as string;
  const teamId = params.teamId as string;

  if (!leagueId || !teamId) {
    console.error(
      "League ID: " + leagueId + " or team ID: " + teamId + " is missing"
    );
    return <div>Error loading team data</div>;
  }

  const member = await MembersService.getMemberInfobyTeamId(leagueId, teamId);

  const [league, profile, draft, week] = await Promise.all([
    LeagueService.getLeague(leagueId),
    ProfileService.getProfile(member.data?.user_id ?? ""),
    DraftService.getDraftByLeagueId(leagueId),
    TeamService.getWeek()
  ]);

  return (
    <>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-4 py-2">
          <TeamInfoCard
            teamName={member.data?.team_name ?? ""}
            teamLogo={member.data?.team_icon ?? ""}
            teamManager={profile.data?.name ?? ""}
            leagueName={league.data?.name ?? ""}
            leagueId={leagueId}
            leagueShortCode={league.data?.short_code ?? ""}
            teamId={teamId}
          />
        </div>
        <div className="flex flex-col gap-4 py-2">
          <RosterCard week={week.data?.week_number ?? 1} />
        </div>
        <div className="flex flex-col gap-4 py-2">
          <GlossaryCard />
        </div>
      </div>
    </>
  );
};

export default TeamPage;
