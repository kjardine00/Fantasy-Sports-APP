"use client";

import ButtonDefault from "../components/Default/ButtonDefault";
import ProposeTradeModal from "../components/ProposeTradeModal/ProposeTradeModal";
import { useState } from "react";

const TestInvitePage = () => {
  const [loading, setLoading] = useState(false);
  const [proposeTradeModalOpen, setProposeTradeModalOpen] = useState(false);

  const handleFetch = async () => {
    try {
      setLoading(true);
      console.log("Fetching team stats...");
      
      const response = await fetch("/api/stats/fetch-team-stats");
      const data = await response.json();
      
      if (data.success) {
        console.log("Team Stats:", data.data.teamStats);
        console.log("Characters:", data.data.characters);
        console.log(`Total characters: ${data.data.count}`);
      } else {
        console.error("❌ Error:", data.error);
      }
    } catch (error) {
      console.error("❌Failed to fetch:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleIngest = async () => {
    try {
      setLoading(true);
      console.log("Ingesting stats to database...");
      
      const response = await fetch("/api/stats/ingest", {
        method: "POST",
      });
      const data = await response.json();
      
      if (data.success) {
        console.log("Ingestion result:", data.data);
        console.log(`✅ Stored: ${data.data.stored}, Updated: ${data.data.updated}, Skipped: ${data.data.skipped}, Deltas: ${data.data.deltasCalculated}`);
      } else {
        console.error("❌ Error:", data.error);
      }
    } catch (error) {
      console.error("❌ Failed to ingest:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTestIngestWeek1 = async () => {
    try {
      setLoading(true);
      console.log("Testing ingestion with mock data - Week 1 (baseline)...");
      
      const response = await fetch("/api/stats/ingest-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ useTestFiles: true, team: 2, week: 1 }),
      });
      const data = await response.json();
      
      if (data.success) {
        console.log("✅ Week 1 ingestion (baseline):", data.data);
        console.log(`Stored: ${data.data.stored}, Updated: ${data.data.updated}, Skipped: ${data.data.skipped}, New Players: ${data.data.newPlayersInserted || 0}`);
        console.log("🎯 Check players and player_weekly tables!");
      } else {
        console.error("❌ Week 1 ingestion error:", data.error);
      }
    } catch (error) {
      console.error("❌ Failed to test ingest Week 1:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTestIngestWeek2 = async () => {
    try {
      setLoading(true);
      console.log("Testing ingestion with mock data - Week 2 (deltas)...");
      
      const response = await fetch("/api/stats/ingest-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ useTestFiles: true, team: 2, week: 2 }),
      });
      const data = await response.json();
      
      if (data.success) {
        console.log("✅ Week 2 ingestion (with deltas):", data.data);
        console.log(`Updated: ${data.data.updated}, Deltas calculated: ${data.data.deltasCalculated}`);
        console.log("🎯 Check player_weekly table for delta values!");
      } else {
        console.error("❌ Week 2 ingestion error:", data.error);
      }
    } catch (error) {
      console.error("❌ Failed to test ingest Week 2:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 m-4">
      <h1 className="text-2xl font-bold">Stats API Test</h1>
      
      <div className="m-4">
        <ButtonDefault onClick={handleFetch} disabled={loading} className="m-4">
          {loading ? "Loading..." : "Fetch Team Stats (Test)"}
        </ButtonDefault>
        
        <ButtonDefault onClick={handleIngest} disabled={loading} className="m-4">
          {loading ? "Loading..." : "Ingest to Database (Real API)"}
        </ButtonDefault>
        
        <ButtonDefault onClick={handleTestIngestWeek1} disabled={loading} className="m-4">
          {loading ? "Loading..." : "Test Ingestion - Week 1 (Baseline)"}
        </ButtonDefault>
        
        <ButtonDefault onClick={handleTestIngestWeek2} disabled={loading} className="m-4">
          {loading ? "Loading..." : "Test Ingestion - Week 2 (Deltas)"}
        </ButtonDefault>

        <ButtonDefault
          variant="outline-secondary"
          onClick={() => setProposeTradeModalOpen(true)}
          className="m-4"
        >
          Propose Trade (modal)
        </ButtonDefault>
      </div>

      <ProposeTradeModal
        isOpen={proposeTradeModalOpen}
        onClose={() => setProposeTradeModalOpen(false)}
        otherTeamName="Rival Squad"
        onSubmit={() => console.log("Proposal sent (placeholder)")}
      />
    </div>
  );
};

export default TestInvitePage;
