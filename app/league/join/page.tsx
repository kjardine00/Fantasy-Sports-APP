import React from "react";
import { PageContainer, PageHeader } from "@/app/components/Layout";
import { findPublicLeagues } from "@/lib/database/queries/league_queries";
import { League, LeagueSettings } from "@/lib/types";
import JoinLeagueClient from "./components/JoinLeagueClient";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import IconDefault from "@/app/components/Default/IconDefault";

const JoinLeaguePage = async () => {
  // Fetch leagues on the server with member_count
  const result = await findPublicLeagues();
  
  if (result.error) {
    console.error("Error fetching public leagues:", result.error);
  }

  // Filter out full leagues and map member_count to currentMembers for the component
  const leaguesWithMembers = (result.data ?? [])
    .filter((league) => {
      const settings = league.settings as LeagueSettings | null;
      const maxTeams = settings?.numberOfTeams ?? 0;
      return maxTeams > league.member_count;
    })
    .map(({ member_count, invite_token, ...league }) => ({
      ...league,
      currentMembers: member_count,
      inviteToken: invite_token,
    })) as (League & { currentMembers: number; inviteToken?: string })[];

  return (
    <PageContainer>
      <PageHeader
        title="Join a League"
        breadcrumb={{
          label: "Home",
          href: "/",
        }}
        actions={
          <ButtonDefault
            variant="primary"
            className="min-w-16 max-w-64"
            href="/league/create"
          >
            <IconDefault name="plus" />
            Create A League
          </ButtonDefault>
        }
      />
      <div className="p-6">
        <JoinLeagueClient initialLeagues={leaguesWithMembers} />
      </div>
    </PageContainer>
  );
};

export default JoinLeaguePage;
