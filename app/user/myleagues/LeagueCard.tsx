import { League, LeagueSettings } from '@/lib/types'
import React from 'react'

export const LeagueCard = ({ league }: { league: League }) => {
    const settings = league.settings as LeagueSettings | null;

    console.log(league);
    return (
        <div className="card bg-base-100 w-96 shadow-sm">
            <figure>
                <img
                    src="https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp"
                    alt="Shoes" />
            </figure>
            <div className="card-body">
                <h2 className="card-title">{league.name}</h2>
                <p>{settings?.numberOfTeams ?? 0} teams</p>
                {/* <p>{settings?.useChemistry ? 'Chemistry' : 'No Chemistry'}</p> */}
                <p>{league.created_at ? new Date(league.created_at).toLocaleDateString() : 'Unknown'}
                    <p>{league.draft_completed ? 'Draft Completed' : 'Draft Not Completed'}</p>

                </p>
            </div>
        </div>
    )
}
