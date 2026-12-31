"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
import { subscribeLocalDbChange } from "@/lib/local-db/events";

const TeamPage = () => {
  const params = useParams();
  const router = useRouter();
  const shortCode = params.shortCode as string;
  const teamId = params.teamId as string;
  const [view, setView] = useState<any>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const { user } = await requireAuth();
        const leagueResult = await LeagueService.getLeagueByShortCode(shortCode);
        if (leagueResult.error || !leagueResult.data) {
          router.replace("/");
          return;
        }
        const league = leagueResult.data;
        const memberResult = await MembersService.getLeagueMemberById(teamId);
        if (memberResult.error || !memberResult.data) {
          router.replace(`/league/${shortCode}`);
          return;
        }
        const member = memberResult.data;
        if (member.league_id !== league.id) {
          router.replace(`/league/${shortCode}`);
          return;
        }
        const isOwnTeam = member.user_id === user.id;
        const [profile, draft, week, recordsResult] = await Promise.all([
          ProfileService.getProfile(member.user_id),
          DraftService.getDraftByLeagueId(league.id),
          TeamService.getWeek(),
          MatchupService.getAllTeamRecords(league.id),
        ]);
        const recordsByUserId = recordsResult.data ?? {};
        const { wins, losses, draws } = member.user_id
          ? recordsByUserId[member.user_id] ?? { wins: 0, losses: 0, draws: 0 }
          : { wins: 0, losses: 0, draws: 0 };
        const weekNumber = week.data?.week_number ?? 1;
        const rosterResult = await TeamService.getEnrichedRosterForWeek(
          league.id,
          member.user_id,
          weekNumber
        );
        if (cancelled) return;
        setView({
          league,
          member,
          isOwnTeam,
          profile,
          draft,
          weekNumber,
          rosterWithPlayers: rosterResult.data ?? [],
          wins,
          losses,
          draws,
        });
      } catch {
        router.replace("/");
      }
    };
    void load();
    return subscribeLocalDbChange(() => {
      void load();
    });
  }, [shortCode, teamId, router]);

  if (!view) return null;

  const { league, member, isOwnTeam, profile, draft, weekNumber, rosterWithPlayers, wins, losses, draws } = view;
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
              leagueId={league.id}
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
          leagueId={league.id}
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
