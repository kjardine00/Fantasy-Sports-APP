"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MemberRow } from "@/lib/types/members_types";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import ConfirmationModal from "@/app/components/ConfirmationModal/ConfirmationModal";
import { deleteMemberAction } from "@/lib/server_actions/member_actions";
import { useAlert } from "@/app/components/Alert/AlertContext";
import { AlertType } from "@/lib/types/alert_types";
import { useRouter } from "next/navigation";

interface MemberRowProps {
  member: MemberRow;
  userId: string;
  isCommissioner: boolean;
  canDeleteMembers: boolean;
  leagueId: string;
  shortCode: string;
}

const MemberTableRow = ({ member, userId, isCommissioner, canDeleteMembers, leagueId, shortCode }: MemberRowProps) => {
  const { addAlert } = useAlert();
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const isCurrentUser = member.user_id === userId;
  const isEmptySlot = member.status === "empty";
  const memberIsCommissioner = member.role === "commissioner";
  const teamHref = member.id && !isEmptySlot ? `/league/${shortCode}/team/${member.id}` : null;
  
  const isLeaveFlow = isCurrentUser && !memberIsCommissioner;
  const showDeleteButton = isCommissioner && canDeleteMembers && !isCurrentUser && !memberIsCommissioner;
  const showLeaveButton = isLeaveFlow && canDeleteMembers;

  const handleDeleteClick = () => {
    if (!member.user_id) {
      addAlert({
        message: "Cannot delete member: user ID not found",
        type: AlertType.ERROR,
        duration: 3000,
      });
      return;
    }
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!member.user_id) {
      setIsModalOpen(false);
      return;
    }

    setIsDeleting(true);
    try {
      const result = await deleteMemberAction(member.user_id, leagueId);
      if (result.success) {
        addAlert({
          message: isLeaveFlow
            ? "You have left the league"
            : `${member.manager_name} has been removed from the league`,
          type: AlertType.SUCCESS,
          duration: 3000,
        });
        setIsModalOpen(false);
        router.refresh();
      } else {
        addAlert({
          message: result.error || "Failed to delete member",
          type: AlertType.ERROR,
          duration: 3000,
        });
        setIsModalOpen(false);
      }
    } catch (error) {
      addAlert({
        message: error instanceof Error ? error.message : "Failed to delete member",
        type: AlertType.ERROR,
        duration: 3000,
      });
      setIsModalOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };
  
  return (
    <tr className={
      isCurrentUser 
        ? "bg-base-200 font-bold border-b-2 border-base-300" 
        : isEmptySlot 
          ? "bg-base-100 opacity-60" 
          : ""
    }>
      <td>{member.league_number}</td>
      <td>
        {teamHref ? (
          <Link href={teamHref} className="link link-hover font-medium">
            {member.manager_name}
          </Link>
        ) : (
          member.manager_name
        )}
      </td>
      <td>
        {teamHref ? (
          <Link href={teamHref} className="inline-block">
            {member.team_icon ? (
              <img 
                src={member.team_icon} 
                alt={`${member.team_name} icon`}
                className="w-8 h-8 object-contain hover:opacity-80 transition-opacity"
              />
            ) : (
              <span className="w-8 h-8 block"></span>
            )}
          </Link>
        ) : member.team_icon ? (
          <img 
            src={member.team_icon} 
            alt={`${member.team_name} icon`}
            className="w-8 h-8 object-contain"
          />
        ) : (
          <span className="w-8 h-8 block"></span>
        )}
      </td>
      <td>
        {teamHref ? (
          <Link href={teamHref} className="link link-hover font-medium">
            {member.team_name}
          </Link>
        ) : (
          member.team_name
        )}
      </td>
      <td>
        {isEmptySlot ? (
          ""
        ) : memberIsCommissioner ? (
          <span className="badge badge-md badge-outline">Commissioner</span>
        ) : showLeaveButton ? (
          <>
            <ButtonDefault
              variant="secondary"
              size="sm"
              onClick={handleDeleteClick}
              disabled={isDeleting}
            >
              Leave League
            </ButtonDefault>
            <ConfirmationModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              onConfirm={handleConfirmDelete}
              title="Leave League"
              description="Are you sure you want to leave the league?"
              confirmText="Leave League"
              cancelText="Cancel"
              variant="warning"
              isLoading={isDeleting}
              showIcon={true}
            />
          </>
        ) : showDeleteButton ? (
          <>
            <ButtonDefault
              variant="secondary"
              size="sm"
              onClick={handleDeleteClick}
              disabled={isDeleting}
            >
              Delete
            </ButtonDefault>
            <ConfirmationModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              onConfirm={handleConfirmDelete}
              title="Remove Manager"
              description={`Are you sure you want to remove ${member.manager_name} from the league?`}
              confirmText="Remove"
              cancelText="Cancel"
              variant="warning"
              isLoading={isDeleting}
              showIcon={true}
            />
          </>
        ) : (
          ""
        )}
      </td>
    </tr>
  );
};

export default MemberTableRow;
