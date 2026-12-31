"use client";

import { PageContainer, PageHeader } from '@/app/components/Layout'
import React, { useEffect, useState } from 'react'
import ScheduleWeek from './ScheduleWeek'
import { LeagueService } from '@/lib/services/league/leagues_service'
import { MatchupService } from '@/lib/services/matchup/matchups_service'
import { useParams, useRouter } from 'next/navigation'
import { subscribeLocalDbChange } from '@/lib/local-db/events'
import type { League } from '@/lib/types'

const SchedulePage = () => {
  const params = useParams();
  const router = useRouter();
  const shortCode = params.shortCode as string;
  const [league, setLeague] = useState<League | null>(null);
  const [scheduleWeeks, setScheduleWeeks] = useState<any[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const leagueResult = await LeagueService.getLeagueByShortCode(shortCode);
      if (leagueResult.error || !leagueResult.data) {
        router.replace("/");
        return;
      }
      const scheduleResult = await MatchupService.getScheduleData(leagueResult.data.id);
      if (cancelled) return;
      setLeague(leagueResult.data);
      setScheduleWeeks(scheduleResult.data || []);
    };
    void load();
    return subscribeLocalDbChange(() => {
      void load();
    });
  }, [shortCode, router]);

  if (!league) return null;

  return (
    <PageContainer>
      <PageHeader
        title={`${league.name || "League"}'s Schedule`}
        breadcrumb={{
          label: `${league.name || "League"} page`,
          href: `/league/${shortCode}`,
        }}
      />

      {scheduleWeeks.length === 0 ? (
        <div className="mt-6 mx-4">
          <div className="card bg-base-100 shadow-lg border border-base-300">
            <div className="card-body">
              <p className="text-center text-base-content/70">No schedule data available yet.</p>
            </div>
          </div>
        </div>
      ) : (
        scheduleWeeks.map((week) => (
          <div key={week.week_num} className="mt-6 mx-4">
            <ScheduleWeek
              week_num={week.week_num}
              matchups={week.matchups}
              shortCode={shortCode}
            />
          </div>
        ))
      )}
    </PageContainer>
  )
}

export default SchedulePage
