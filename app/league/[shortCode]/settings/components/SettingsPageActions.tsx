import React from "react";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import IconDefault from "@/app/components/Default/IconDefault";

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
    return (
      <ButtonDefault
        variant="primary"
        className="min-w-16 max-w-64"
        onClick={onEdit}
        disabled={isEditingDisabled}
        title={isEditingDisabled ? "Settings cannot be edited while the draft is active or completed" : undefined}
      >
        <IconDefault name="edit" />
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
        <IconDefault name="cancel" />
        Cancel
      </ButtonDefault>
      <ButtonDefault
        variant="primary"
        className="min-w-16 max-w-64"
        onClick={onSave}
      >
        <IconDefault name="check" />
        Save Changes
      </ButtonDefault>
    </>
  );
};

export default SettingsPageActions;
