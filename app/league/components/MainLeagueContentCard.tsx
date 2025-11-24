"use client";

import { useLeague } from "../[shortCode]/LeagueContext";
import DraftInfoCard from "./DraftInfoCard";
import ButtonDefault from "@/app/components/Default/ButtonDefault";

const MainLeagueContentCard = () => {
  const { league, isCommissioner } = useLeague();

  return (
    <div className="flex flex-col gap-4">
      <div className="main-container card w-full lg:w-200 bg-base-100 shadow-2xl border border-base-300">
        <div className="card-body">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-1 h-8 bg-linear-to-b from-primary to-secondary rounded-full"></div>
            <h2 className="text-2xl font-semibold text-base-content">
              {league.name || "League Name"}
            </h2>
          </div>

          <div className="flex gap-4">
            <ButtonDefault
              href={`/league/${league.short_code}/settings`}
              variant="accent"
              size="md"
              shape="rounded-full"
              disabled={!isCommissioner}
              className={`${isCommissioner ? '' : ' hidden'}  flex-1 min-w-16 max-w-24`}
            >
              Settings
            </ButtonDefault>
            <ButtonDefault
              href={`/league/${league.short_code}/members`}
              variant="primary"
              size="md"
              shape="rounded-full"
              className="flex-1 min-w-16 max-w-24"
            >
              Members
            </ButtonDefault>
            <ButtonDefault
              href={`/league/${league.short_code}/rosters`}
              variant="secondary"
              size="md"
              shape="rounded-full"
              className="flex-1 min-w-16 max-w-24"
            >
              Rosters 
            </ButtonDefault>
          </div>

          <div className="mt-4">
            {/* Temporarily always render for testing */}
            <DraftInfoCard />
            {/* Original: {!league.draft_completed && <DraftInfoCard />} */}
          </div>
        </div>
      </div>  
    </div>
  );
};

export default MainLeagueContentCard;
