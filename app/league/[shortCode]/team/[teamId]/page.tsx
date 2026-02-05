import { redirect } from "next/navigation";
import TeamPageContent from "./components/TeamPageContent";
import GlossaryCard from "./components/GlossaryCard";
import DraftCard from "@/app/components/DraftCountdown/DraftCard";
import EditTeamHeaderButton from "./components/EditTeamHeaderButton";
import WinsLossesDraws from "@/app/league/components/WinsLossesDraws";
import { MembersService } from "@/lib/services/league/members_service";
import { MatchupService } from "@/lib/services/matchup/matchups_service";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { ProfileService } from "@/lib/services/profile/profile_service";
import { DraftService } from "@/lib/services/draft/draft_service";
import { TeamService } from "@/lib/services/team/team_service";
import { PageContainer, PageHeader } from "@/app/components/Layout";
import { requireAuth } from "@/lib/contexts/UserContext";

interface TeamPageProps {
  params: Promise<{
    shortCode: string;
    teamId: string;
  }>;
}

const TeamPage = async ({ params }: TeamPageProps) => {
  const { shortCode, teamId } = await params;
  const { user } = await requireAuth();

  // Get league by shortCode first
  const leagueResult = await LeagueService.getLeagueByShortCode(shortCode);
  if (leagueResult.error || !leagueResult.data) {
    console.error("League not found:", leagueResult.error);
    redirect("/");
  }
  const league = leagueResult.data;
  const leagueId = league.id;

  // Get member by id (teamId is the member id)
  const memberResult = await MembersService.getLeagueMemberById(teamId);
  if (memberResult.error || !memberResult.data) {
    console.error("Team not found:", memberResult.error);
    redirect(`/league/${shortCode}`);
  }
  const member = memberResult.data;

  // Verify the member belongs to this league
  if (member.league_id !== leagueId) {
    console.error("Member does not belong to this league");
    redirect(`/league/${shortCode}`);
  }

  // Check if this is the current user's team
  const isOwnTeam = member.user_id === user.id;
  const [profile, draft, week, recordsResult] = await Promise.all([
    ProfileService.getProfile(member.user_id),
    DraftService.getDraftByLeagueId(leagueId),
    TeamService.getWeek(),
    MatchupService.getAllTeamRecords(leagueId),
  ]);
  const recordsByUserId = recordsResult.data ?? {};
  const { wins, losses, draws } = member.user_id
    ? recordsByUserId[member.user_id] ?? { wins: 0, losses: 0, draws: 0 }
    : { wins: 0, losses: 0, draws: 0 };

  // Get enriched roster for the current week (OPTIMIZED: single query with joins)
  // Falls back to base roster if no snapshot exists
  const weekNumber = week.data?.week_number ?? 1;
  const rosterResult = await TeamService.getEnrichedRosterForWeek(
    leagueId,
    member.user_id,
    weekNumber
  );

  const rosterWithPlayers = rosterResult.data ?? [];
  const isDraftCompleted = draft.data?.status === "completed";

  return (
    <PageContainer>
      <PageHeader
        title={isOwnTeam ? "Your Team" : `${member.team_name ?? "Team"}`}
        breadcrumb={{
          label: `${league.name ?? "League"} page`,
          href: `/league/${league.short_code ?? ""}`,
        }}
        actions={
          isOwnTeam ? (
            <EditTeamHeaderButton
              teamName={member.team_name ?? ""}
              teamLogo={member.team_icon ?? ""}
              leagueId={leagueId}
              teamId={teamId}
            />
          ) : null
        }
      />
      {!isDraftCompleted ? (
        <>
          <div className="flex flex-row items-start justify-between gap-2 px-6 py-6 mx-8">
            <div className="flex flex-row items-start gap-2">
              <img
                src={
                  member.team_icon
                    ? member.team_icon
                    : "/icons/baseball-bat.svg"
                }
                alt="team-logo"
                className="size-32"
              />
              <div className="team-info p-4">
                <h1 className="text-2xl font-bold py-1">
                  {member.team_name
                    ? member.team_name
                    : "Loading Team Name..."}
                </h1>
                <h4 className="text-sm font-semibold">
                  {profile.data?.name
                    ? profile.data.name
                    : "Loading Team Manager..."}
                </h4>
              </div>
            </div>
            <WinsLossesDraws wins={wins} losses={losses} draws={draws} />
          </div>
          <div className="flex flex-col gap-4 px-6 pb-6">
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
            <GlossaryCard />
          </div>
        </>
      ) : (
        <TeamPageContent
          leagueId={leagueId}
          shortCode={league.short_code ?? ""}
          leagueName={league.name ?? ""}
          weekNumber={weekNumber}
          roster={rosterWithPlayers}
          userId={member.user_id}
          isOwnTeam={isOwnTeam}
          teamName={member.team_name ?? "Team"}
          teamLogo={member.team_icon ?? ""}
          teamManager={profile.data?.name ?? ""}
          otherTeamName={!isOwnTeam ? (member.team_name ?? undefined) : undefined}
          otherTeamId={!isOwnTeam ? member.id : undefined}
          wins={wins}
          losses={losses}
          draws={draws}
        >
          <GlossaryCard />
        </TeamPageContent>
      )}
    </PageContainer>
  );
};

export default TeamPage;
