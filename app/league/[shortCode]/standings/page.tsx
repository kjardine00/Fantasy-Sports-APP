import { PageContainer, PageHeader } from "@/app/components/Layout";
import React from "react";

const StandingsPage = () => {
  return (
    <PageContainer>
      <PageHeader
        title="Standings"
        breadcrumb={{
          label: "Standings",
          href: "/league/[shortCode]/standings",
        }}
      />
    </PageContainer>
  );
};

export default StandingsPage;
