"use client";

import React from "react";
import roster from "../../../../public/data/roster.json";
import RosterCard from "../../components/RosterCard";
import { useLeague } from "../LeagueContext";
import {
  PageContainer,
  PageHeader,
} from "@/app/components/Layout";

const RostersPage = () => {
  const { league } = useLeague();
  const rosterData = roster.Rosters;

  return (
    <PageContainer>
      <PageHeader
        title="Rosters"
        breadcrumb={{
          label: `${league.name} page`,
          href: `/league/${league.short_code || ""}`,
        }}
        actions={null}
      />

      {/* Responsive flexbox grid: 1 column on mobile, 2 on tablet, 3 on desktop */}
      <div className="flex flex-wrap gap-4 px-6 pb-6 mt-4">
        {rosterData.map((roster, index) => (
          <div
            key={index}
            className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]"
          >
            <RosterCard roster={roster} />
          </div>
        ))}
      </div>
    </PageContainer>
  );
};

export default RostersPage;
