"use client"

import React, { useState, useEffect } from 'react'
import PlayerRow from '../../players/components/PlayerRow'
import { findByTeam } from '@/lib/database/queries/roster_queries'
import { Player, Roster } from '@/lib/types/database_types'
import { EnrichedPlayer } from '@/lib/types/player_types'
import WeekRange from './WeekRange'
import { SetLineUp } from './SetLineUp'
import { getPlayerIcon } from '@/lib/assets'

const RosterCard = ({ week }: { week: number }) => {
  const [weekNumber, setWeekNumber] = useState(week)
  const [pitcher, setPitcher] = useState<EnrichedPlayer | null>(null)
  const [activePlayers, setActivePlayers] = useState<EnrichedPlayer[]>([])
  const [benchPlayers, setBenchPlayers] = useState<EnrichedPlayer[]>([])

  // Test data for all zones
  useEffect(() => {
    // Test pitcher
    const testPitcher: EnrichedPlayer = {
      id: 'test-pitcher-1',
      name: 'Daisy',
      team_id: 'test-team-1',
      character_icon: getPlayerIcon('Daisy') || '',
      batting_stat_bar: 4,
      fielding_stat_bar: 7,
      pitching_stat_bar: 8,
      running_stat_bar: 5,
      character_class: 3,
      chemistry_table_id: 5,
    }
    setPitcher(testPitcher)

    // Test active players
    const testActivePlayers: EnrichedPlayer[] = [
      {
        id: 'test-active-1',
        name: 'DK',
        team_id: 'test-team-1',
        character_icon: getPlayerIcon('DK') || '',
        batting_stat_bar: 8,
        fielding_stat_bar: 4,
        pitching_stat_bar: 7,
        running_stat_bar: 4,
        character_class: 1,
        chemistry_table_id: 3,
      },
      {
        id: 'test-active-2',
        name: 'Wario',
        team_id: 'test-team-1',
        character_icon: getPlayerIcon('Wario') || '',
        batting_stat_bar: 6,
        fielding_stat_bar: 5,
        pitching_stat_bar: 6,
        running_stat_bar: 4,
        character_class: 1,
        chemistry_table_id: 8,
      },
    ]
    setActivePlayers(testActivePlayers)

    // Test bench players
    const testBenchPlayers: EnrichedPlayer[] = [
      {
        id: 'test-player-1',
        name: 'Mario',
        team_id: 'test-team-1',
        character_icon: getPlayerIcon('Mario') || '',
        batting_stat_bar: 6,
        fielding_stat_bar: 6,
        pitching_stat_bar: 6,
        running_stat_bar: 5,
        character_class: 0,
        chemistry_table_id: 1,
      },
      {
        id: 'test-player-2',
        name: 'Luigi',
        team_id: 'test-team-1',
        character_icon: getPlayerIcon('Luigi') || '',
        batting_stat_bar: 5,
        fielding_stat_bar: 6,
        pitching_stat_bar: 6,
        running_stat_bar: 6,
        character_class: 0,
        chemistry_table_id: 2,
      },
      {
        id: 'test-player-3',
        name: 'Peach',
        team_id: 'test-team-1',
        character_icon: getPlayerIcon('Peach') || '',
        batting_stat_bar: 4,
        fielding_stat_bar: 7,
        pitching_stat_bar: 8,
        running_stat_bar: 5,
        character_class: 3,
        chemistry_table_id: 5,
      },
      {
        id: 'test-player-4',
        name: 'Yoshi',
        team_id: 'test-team-1',
        character_icon: getPlayerIcon('Yoshi') || '',
        batting_stat_bar: 5,
        fielding_stat_bar: 5,
        pitching_stat_bar: 5,
        running_stat_bar: 7,
        character_class: 0,
        chemistry_table_id: 6,
      },
      {
        id: 'test-player-5',
        name: 'Bowser',
        team_id: 'test-team-1',
        character_icon: getPlayerIcon('Bowser') || '',
        batting_stat_bar: 7,
        fielding_stat_bar: 4,
        pitching_stat_bar: 7,
        running_stat_bar: 3,
        character_class: 1,
        chemistry_table_id: 7,
      },
    ]
    setBenchPlayers(testBenchPlayers)
  }, [])

  return (
    <div className="card bg-base-200 card-xl shadow-sm">
      <div className="card-body">
        <div className="date-range">
          <WeekRange week={weekNumber} setWeek={setWeekNumber} />
        </div>

        <div className="divider w-full my-2 mx-0"></div>

        <div className="roster-players">
          <SetLineUp pitcher={pitcher} activePlayers={activePlayers} benchPlayers={benchPlayers} />
        </div>

      </div>
    </div>
  )
}

export default RosterCard