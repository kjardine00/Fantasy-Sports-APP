import { PageContainer, PageHeader } from "@/app/components/Layout";
import CreateLeagueClient from "./CreateLeagueClient";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import { Plus } from "lucide-react";

const CreateLeaguePage = async () => {
  return (
    <PageContainer>
      <PageHeader
        title="Create a League"
        breadcrumb={{
          label: "Home",
          href: "/",
        }}
        actions={
          <ButtonDefault
            variant="primary"
            className="min-w-16 max-w-64"
            href="/league/join"
          >
            <Plus className="w-6 h-6" />
            Join A League
          </ButtonDefault>
        }
      />
      <div className="p-6">
        <CreateLeagueClient />
      </div>
    </PageContainer>
  );
};

export default CreateLeaguePage;
