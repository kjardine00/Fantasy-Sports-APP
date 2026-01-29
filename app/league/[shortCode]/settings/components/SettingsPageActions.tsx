import React from "react";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import { SquarePen, X, Check } from "lucide-react";

interface SettingsPageActionsProps {
  isEditing: boolean;
  isCommissioner: boolean;
  isEditingDisabled?: boolean;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
}

const SettingsPageActions = ({
  isEditing,
  isCommissioner,
  isEditingDisabled = false,
  onEdit,
  onSave,
  onCancel,
}: SettingsPageActionsProps) => {
  // Non-commissioners never see edit/save/cancel actions
  if (!isCommissioner) {
    return null;
  }

  // Commissioner, not editing: show Edit (unless draft active/completed)
  if (!isEditing) {
    if (isEditingDisabled) {
      return null;
    }
    return (
      <ButtonDefault
        variant="primary"
        className="min-w-16 max-w-64"
        onClick={onEdit}
      >
        <SquarePen className="h-5 w-5" />
        Edit Settings
      </ButtonDefault>
    );
  }

  // Commissioner, editing: show Cancel and Save
  return (
    <>
      <ButtonDefault
        variant="ghost"
        className="min-w-16 max-w-64"
        onClick={onCancel}
      >
        <X className="h-5 w-5" />
        Cancel
      </ButtonDefault>
      <ButtonDefault
        variant="primary"
        className="min-w-16 max-w-64"
        onClick={onSave}
      >
        <Check className="h-5 w-5" />
        Save Changes
      </ButtonDefault>
    </>
  );
};

export default SettingsPageActions;
