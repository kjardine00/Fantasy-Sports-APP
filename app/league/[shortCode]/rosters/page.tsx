"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { MembersService } from "@/lib/services/league/members_service";
import { MatchupService } from "@/lib/services/matchup/matchups_service";
import { PageContainer, PageHeader } from "@/app/components/Layout";
import { TeamService } from "@/lib/services/team/team_service";
import { RosterDisplayPlayer } from "@/lib/types/roster_display_types";
import { requireAuth } from "@/lib/contexts/UserContext";
import { enrichedRosterToTradeRows } from "@/app/components/ProposeTradeModal/mockTradePlayers";
import RostersPageContent from "./RostersPageContent";
import { subscribeLocalDbChange } from "@/lib/local-db/events";
import type { League, LeagueMember } from "@/lib/types";

const RostersPage = () => {
  const params = useParams();
  const router = useRouter();
  const shortCode = params.shortCode as string;
  const [view, setView] = useState<any>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const { user } = await requireAuth();
        const currentUserId = user.id;
        const leagueResult = await LeagueService.getLeagueByShortCode(shortCode);
        if (leagueResult.error || !leagueResult.data) {
          router.replace("/");
          return;
        }
        const league = leagueResult.data as League;
        const [membersResult, weekResult, recordsResult] = await Promise.all([
          MembersService.getAllLeagueMembers(league.id!),
          TeamService.getWeek(),
          MatchupService.getAllTeamRecords(league.id!),
        ]);
        const members = membersResult.data || [];
        const globalWeek = weekResult.data?.week_number ?? 1;
        const startWeek = league.start_week ?? 1;
        const weekNumber = Math.max(globalWeek, startWeek);
        const sortedMembers = [...members].sort((a, b) => {
          const aIsCurrentUser = a.user_id === currentUserId;
          const bIsCurrentUser = b.user_id === currentUserId;
          if (aIsCurrentUser && !bIsCurrentUser) return -1;
          if (!aIsCurrentUser && bIsCurrentUser) return 1;
          return 0;
        });
        const rosterResults = await Promise.all(
          sortedMembers.map((member) =>
            TeamService.getRosterDisplayForWeek(league.id!, member.user_id!, weekNumber)
          )
        );
        const rostersByUserId: Record<string, RosterDisplayPlayer[]> = {};
        rosterResults.forEach((rosterResult, index) => {
          if (rosterResult.data) {
            const userId = sortedMembers[index].user_id!;
            rostersByUserId[userId] = rosterResult.data;
          }
        });
        const yourEnrichedRosterResult = await TeamService.getEnrichedRosterForWeek(
          league.id!,
          currentUserId,
          weekNumber
        );
        const yourRosterForTrade = yourEnrichedRosterResult.data
          ? enrichedRosterToTradeRows(yourEnrichedRosterResult.data)
          : [];
        const otherTeams = members
          .filter((m) => m.user_id !== currentUserId && m.status !== "Deleted")
          .map((m) => ({
            id: m.id,
            teamName: m.team_name ?? "Team",
            userId: m.user_id,
            teamIcon: m.team_icon ?? null,
          }));
        const currentUserMember = members.find((m: LeagueMember) => m.user_id === currentUserId);
        if (cancelled) return;
        setView({
          league,
          weekNumber,
          currentUserId,
          yourRosterForTrade,
          otherTeams,
          yourTeamIcon: currentUserMember?.team_icon ?? null,
          sortedMembers,
          rostersByUserId,
          recordsByUserId: recordsResult.data ?? {},
        });
      } catch {
        router.replace("/");
      }
    };
    void load();
    return subscribeLocalDbChange(() => {
      void load();
    });
  }, [shortCode, router]);

  if (!view) return null;

  return (
    <PageContainer>
      <PageHeader
        title="Rosters"
        breadcrumb={{
          label: `${view.league.name} page`,
          href: `/league/${view.league.short_code || ""}`,
        }}
        actions={null}
      />

      <RostersPageContent
        leagueId={view.league.id!}
        weekNumber={view.weekNumber}
        currentUserId={view.currentUserId}
        leagueShortCode={shortCode}
        yourRosterForTrade={view.yourRosterForTrade}
        otherTeams={view.otherTeams}
        yourTeamIcon={view.yourTeamIcon}
        sortedMembers={view.sortedMembers}
        rostersByUserId={view.rostersByUserId}
        recordsByUserId={view.recordsByUserId}
      />
    </PageContainer>
  );
};

export default RostersPage;
