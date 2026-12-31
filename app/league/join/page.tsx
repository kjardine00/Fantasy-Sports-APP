"use client";

import { useEffect, useState } from "react";
import { PageContainer, PageHeader } from "@/app/components/Layout";
import JoinLeagueClient from "./components/JoinLeagueClient";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import { Plus } from "lucide-react";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { League } from "@/lib/types";
import { subscribeLocalDbChange } from "@/lib/local-db/events";

const JoinLeaguePage = () => {
  const [leagues, setLeagues] = useState<League[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const result = await LeagueService.getPublicLeagues();
      if (!cancelled) setLeagues(result.data ?? []);
    };
    void load();
    return subscribeLocalDbChange(() => {
      void load();
    });
  }, []);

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
            variant="info"
            className="min-w-16 max-w-64"
            href="/league/create"
          >
            <Plus className="w-6 h-6" />
            Create A League
          </ButtonDefault>
        }
      />
      <div className="p-6">
        <JoinLeagueClient initialLeagues={leagues} />
      </div>
    </PageContainer>
  );
};

export default JoinLeaguePage;
