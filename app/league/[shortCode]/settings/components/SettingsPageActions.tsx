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
  if (!isEditing && isCommissioner) {
    // Don't show edit button if editing is disabled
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
