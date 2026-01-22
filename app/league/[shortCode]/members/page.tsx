"use client";

import Link from "next/link";
import MembersTable from "./MembersTable";
import InviteLinkCard from "../../components/invite/InviteLinkCard";
import { useLeague } from "../LeagueContext";
import {
  PageContainer,
  PageHeader,
  PageSection,
} from "@/app/components/Layout";
import { Settings } from "lucide-react";

const MembersPage = () => {
  const { league, isCommissioner, allMembers } = useLeague();
  const numberOfTeams = league.number_of_teams || 0;
  const isLeagueFull = league.is_full || false;

  return (
    <PageContainer>
      <PageHeader
        title="League Members"
        breadcrumb={{
          label: `${league.name} page`,
          href: `/league/${league.short_code || ""}`,
        }}
        actions={
          isCommissioner ? (
            <Link
              href={`/league/${league.short_code || ""}/settings`}
              className="btn btn-primary rounded-full shadow-lg hover:shadow-xl transition-all duration-200 gap-2"
            >
              <Settings className="h-5 w-5" />
              League Settings
            </Link>
          ) : null
        }
      />

      {!isLeagueFull && (
        <div className="mx-6 px-4 py-6">
          <InviteLinkCard leagueId={league.id!} />
        </div>
      )}

      <PageSection title="Members List" showBorderTop>
        <div className="overflow-x-auto">
          <MembersTable />
        </div>
      </PageSection>
    </PageContainer>
  );
};

export default MembersPage;
