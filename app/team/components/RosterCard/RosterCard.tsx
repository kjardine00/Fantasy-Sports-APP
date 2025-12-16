"use client"

import React, { useState, useEffect } from 'react'
import { EnrichedPlayer, EnrichedRosterPlayer } from '@/lib/types/player_types'
import { Roster } from '@/lib/types/database_types'
import WeekRange from './WeekRange'
import SetLineUp from './SetLineUp'
import { getPlayerIcon } from '@/lib/assets'

interface RosterCardProps {
  week: number;
  roster: EnrichedRosterPlayer[];
}

const RosterCard = ({ week, roster }: RosterCardProps) => {
  const [weekNumber, setWeekNumber] = useState(week)
  const [pitcher, setPitcher] = useState<EnrichedRosterPlayer[]>([])
  const [activePlayers, setActivePlayers] = useState<EnrichedRosterPlayer[]>([])
  const [benchPlayers, setBenchPlayers] = useState<EnrichedRosterPlayer[]>([])

  useEffect(() => {
    const pitcher = roster
      .filter(r => r.slot_role === 'Pitcher' && r.player !== null)
      .sort((a, b) => a.slot_number - b.slot_number);
    
    const activePlayers = roster
      .filter(r => r.slot_role === 'Active' && r.player !== null)
      .sort((a, b) => a.slot_number - b.slot_number);
    
    const benchPlayers = roster
      .filter(r => r.slot_role === 'Bench' && r.player !== null)
      .sort((a, b) => a.slot_number - b.slot_number);

    setPitcher(pitcher);
    setActivePlayers(activePlayers);
    setBenchPlayers(benchPlayers);
  }, [roster])


  console.log(pitcher, activePlayers, benchPlayers);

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