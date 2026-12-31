"use client";

import { PageContainer, PageHeader } from "@/app/components/Layout";
import React, { useEffect, useState } from "react";
import HeadToHead from "./HeadToHead";
import RosterCard from "@/app/league/components/RosterCard";
import { requireAuth } from "@/lib/contexts/UserContext";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { useParams, useRouter } from "next/navigation";
import { TeamService } from "@/lib/services/team/team_service";
import { MatchupService } from "@/lib/services/matchup/matchups_service";
import { subscribeLocalDbChange } from "@/lib/local-db/events";

export const MatchPage = () => {
  const params = useParams();
  const router = useRouter();
  const shortCode = params.shortCode as string;
  const matchId = params.matchId as string;
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<any>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const user = await requireAuth();
        const currentUserId = user.user.id;
        const league = await LeagueService.getLeagueByShortCode(shortCode);
        if (league.error || !league.data) {
          router.replace(`/league/${shortCode}`);
          return;
        }
        const matchupDetails = await MatchupService.getMatchupDetails(matchId);
        if (matchupDetails.error || !matchupDetails.data) {
          router.replace(`/league/${shortCode}`);
          return;
        }
        const { matchup, user1Member, user1Profile, user1Record, user2Member, user2Profile, user2Record } = matchupDetails.data;
        if (!user1Member || !user2Member || !matchup.user2_id) {
          router.replace(`/league/${shortCode}`);
          return;
        }
        const [user1RosterResult, user2RosterResult] = await Promise.all([
          TeamService.getRosterDisplayForWeek(league.data.id, matchup.user1_id, matchup.week_number),
          TeamService.getRosterDisplayForWeek(league.data.id, matchup.user2_id, matchup.week_number),
        ]);
        if (cancelled) return;
        setView({
          league: league.data,
          matchup,
          user1Member,
          user1Profile,
          user1Record,
          user2Member,
          user2Profile,
          user2Record,
          user1Roster: user1RosterResult.data || [],
          user2Roster: user2RosterResult.data || [],
          currentUserId,
        });
        setReady(true);
      } catch {
        router.replace("/");
      }
    };
    void load();
    return subscribeLocalDbChange(() => {
      void load();
    });
  }, [shortCode, matchId, router]);

  if (!ready || !view) return null;

  const formatRecord = (record: { wins: number; losses: number; draws: number }) => {
    return `${record.wins}-${record.losses}${record.draws > 0 ? `-${record.draws}` : ''}`;
  };

  return (
    <PageContainer>
      <div className="flex flex-col h-full min-h-[calc(100vh-8rem)]">
        <PageHeader
          title={`Week ${view.matchup.week_number} Scores`}
          breadcrumb={{
            label: `${view.league?.name || "League"}'s page`,
            href: `/league/${shortCode}`,
          }}
        />

        <HeadToHead
          user1Team={view.user1Member.team_name || `Team ${view.user1Member.league_number || ''}`}
          user1Record={formatRecord(view.user1Record)}
          user1Manager={view.user1Profile?.name || "Unknown"}
          user1Icon={view.user1Member.team_icon}
          user1LeagueNumber={view.user1Member.league_number || undefined}
          user1Score={view.matchup.user1_score ?? 0}
          user2Team={view.user2Member.team_name || `Team ${view.user2Member.league_number || ''}`}
          user2Record={formatRecord(view.user2Record)}
          user2Manager={view.user2Profile?.name || "Unknown"}
          user2Icon={view.user2Member.team_icon}
          user2LeagueNumber={view.user2Member.league_number || undefined}
          user2Score={view.matchup.user2_score ?? 0}
        />

        <div className="flex flex-row justify-center gap-4 flex-1 m-4">
          <RosterCard
            member={view.user1Member}
            roster={view.user1Roster}
            currentUserId={view.currentUserId}
            leagueShortCode={shortCode}
            record={formatRecord(view.user1Record)}
          />
          <RosterCard
            member={view.user2Member}
            roster={view.user2Roster}
            currentUserId={view.currentUserId}
            leagueShortCode={shortCode}
            record={formatRecord(view.user2Record)}
          />
        </div>
      </div>
    </PageContainer>
  );
};

export default MatchPage;
