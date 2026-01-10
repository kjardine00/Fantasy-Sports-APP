import React from 'react'

interface SettingsTableRowProps {
    label: string;
    tooltip?: string;
    isEditing: boolean;
    editComponent: React.ReactNode;
    displayComponent: React.ReactNode;
}

const SettingsTableRow = ({
    label,
    tooltip,
    isEditing,
    editComponent,
    displayComponent,
  }: SettingsTableRowProps) => {
    const labelContent = tooltip ? (
      <div className="tooltip tooltip-right" data-tip={tooltip}>
        <span>{label}</span>
      </div>
    ) : (
      label
    );

    return (
      <tr className="">
        <th className="text-base-content/80 font-normal border-r border-base-300 w-1/2">
          {labelContent}
        </th>
        <td>
          {isEditing ? editComponent : displayComponent}
        </td>
      </tr>
    );
  };
  
  export default SettingsTableRow;