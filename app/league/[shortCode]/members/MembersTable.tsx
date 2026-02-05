"use client";

import React, { useEffect, useState } from "react";
import { useLeague } from "../LeagueContext";
import { MemberRow } from "@/lib/types/members_types";
import { getMembersTableDataFromMembers } from "@/lib/server_actions/member_actions";
import { useAlert } from "@/app/components/Alert/AlertContext";
import { AlertType } from "@/lib/types/alert_types";
import MemberTableRow from "./MemberTableRow";

const MembersTable = () => {
  const { addAlert } = useAlert();
  const { leagueMember, league, isCommissioner, allMembers } = useLeague();
  const userId = leagueMember.user_id;
  const [membersTableData, setMembersTableData] = useState<MemberRow[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      // Use allMembers from context to avoid duplicate database call
      if (!allMembers || allMembers.length === 0) {
        if (isMounted) {
          setMembersTableData([]);
          setIsLoading(false);
        }
        return;
      }

      try {
        const data = await getMembersTableDataFromMembers(league.id!, league, allMembers);
        if (isMounted) setMembersTableData(data);
      } catch (error) {
        addAlert({
          message: String(error),
          type: AlertType.ERROR,
          duration: 3000,
        });
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [league.id, league, allMembers, allMembers?.length, addAlert]);

  if (isLoading) {
    return <div>Loading members…</div>;
  }

  if (!membersTableData) {
    return <div>No members found.</div>;
  }

  return (
    <div>
      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>MANAGER NAME</th>
            <th></th>
            <th>TEAM NAME</th>
            {isCommissioner && <th></th>}
          </tr>
        </thead>
        <tbody>
          {membersTableData.map((member: MemberRow, index: number) => {
            return (
              <MemberTableRow 
                key={member.id ?? index} 
                member={member} 
                userId={userId} 
                isCommissioner={isCommissioner}
                canDeleteMembers={league.draft_status !== "completed"}
                leagueId={league.id!}
                shortCode={league.short_code ?? ""}
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default MembersTable;
