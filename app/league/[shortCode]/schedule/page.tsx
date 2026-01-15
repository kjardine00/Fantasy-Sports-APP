import { PageContainer, PageHeader } from '@/app/components/Layout'
import React from 'react'
import ScheduleWeek from './ScheduleWeek'

interface SchedulePageProps {
  params: Promise<{
    shortCode: string;
  }>;
}

interface Matchup {
  away_team: string;
  away_record: string;
  away_manager: string;
  away_score: number;
  home_team: string;
  home_record: string;
  home_manager: string;
  home_score: number;
  winner: string | null;
}

interface ScheduleWeek {
  week_num: number;
  matchups: Matchup[];
}

const placeholderScheduleWeek: ScheduleWeek = {
  week_num: 1,
  matchups: [
    {
      away_team: "Team 1",
      away_record: "1-1-1",
      away_manager: "Manager 1",
      away_score: 10,
      home_team: "Team 2",
      home_record: "1-1-1",
      home_manager: "Manager 2",
      home_score: 12,
      winner: null,
    }, 
    {
      away_team: "Team 3",
      away_record: "1-1-1",
      away_manager: "Manager 3",
      away_score: 14,
      home_team: "Team 4",
      home_record: "1-1-1",
      home_manager: "Manager 4",
      home_score: 16,
      winner: null,
    }
  ]
}

const SchedulePage = async ({ params }: SchedulePageProps) => {
  const { shortCode } = await params;

  return (
    <PageContainer>
      <PageHeader
        title="Schedule"
        breadcrumb={{
          label: `${"league name goes here"} page`, // TODO: Add league name
          href: `/league/${shortCode}`,
        }}
      />

      <div className="mt-6 mx-4">
        <ScheduleWeek
          week_num={placeholderScheduleWeek.week_num}
          matchups={placeholderScheduleWeek.matchups}
          shortCode={shortCode}
        />
      </div>

      <div className="mt-6 mx-4">
        <ScheduleWeek
          week_num={placeholderScheduleWeek.week_num}
          matchups={placeholderScheduleWeek.matchups}
          shortCode={shortCode}
        />
      </div>

      <div className="mt-6 mx-4">
        <ScheduleWeek
          week_num={placeholderScheduleWeek.week_num}
          matchups={placeholderScheduleWeek.matchups}
          shortCode={shortCode}
        />
      </div>


    </PageContainer>
  )
}

export default SchedulePage