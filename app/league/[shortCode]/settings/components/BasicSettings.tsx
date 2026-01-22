import React from 'react';
import { PageSection } from '@/app/components/Layout';
import SettingsTableRow from './SettingsTableRow';
import { SettingsFormState } from '@/lib/types/settings_types';
import { SelectInput, TextInput, DisplayText, SELECT_CLASSES } from './SettingsInputs';

interface BasicSettingsProps {
    settings: SettingsFormState;
    isEditing: boolean;
    onInputChange: (field: keyof SettingsFormState, value: any) => void;
    joinedMembers?: number | null;
}

const BasicSettings = ({ settings, isEditing, onInputChange, joinedMembers } : BasicSettingsProps) => {
  // Calculate minimum number of teams based on joined members
  const minNumberOfTeams = joinedMembers ?? 0;
  return (
    <PageSection title="Basic Settings">
        <div className="overflow-x-auto">
          <table className="table table-zebra">
            <tbody>
            <SettingsTableRow
                label="League Name"
                isEditing={isEditing}
                editComponent={
                  <TextInput
                    value={settings.leagueName}
                    onChange={(value) => onInputChange("leagueName", value)}
                  />
                }
                displayComponent={
                  <DisplayText value={settings.leagueName} />
                }
              />
              <SettingsTableRow
                label="Number of Teams"
                tooltip={minNumberOfTeams > 0 ? `Cannot be less than ${minNumberOfTeams} (current joined members)` : undefined}
                isEditing={isEditing}
                editComponent={
                  <>
                    <SelectInput
                      value={settings.numberOfTeams}
                      onChange={(newValue) => {
                        // Only allow selection if it's >= minNumberOfTeams
                        if (newValue >= minNumberOfTeams) {
                          onInputChange("numberOfTeams", newValue);
                        }
                      }}
                      options={[
                        { value: 4, label: `4${4 < minNumberOfTeams ? ` (min: ${minNumberOfTeams})` : ""}`, disabled: 4 < minNumberOfTeams },
                        { value: 6, label: `6${6 < minNumberOfTeams ? ` (min: ${minNumberOfTeams})` : ""}`, disabled: 6 < minNumberOfTeams },
                        { value: 8, label: `8${8 < minNumberOfTeams ? ` (min: ${minNumberOfTeams})` : ""}`, disabled: 8 < minNumberOfTeams },
                        { value: 10, label: `10${10 < minNumberOfTeams ? ` (min: ${minNumberOfTeams})` : ""}`, disabled: 10 < minNumberOfTeams },
                        { value: 12, label: `12${12 < minNumberOfTeams ? ` (min: ${minNumberOfTeams})` : ""}`, disabled: 12 < minNumberOfTeams },
                      ]}
                      error={settings.numberOfTeams < minNumberOfTeams}
                    />
                    {minNumberOfTeams > 0 && settings.numberOfTeams < minNumberOfTeams && (
                      <label className="label">
                        <span className="label-text-alt text-error">
                          Must be at least {minNumberOfTeams} (current joined members)
                        </span>
                      </label>
                    )}
                  </>
                }
                displayComponent={
                  <DisplayText value={settings.numberOfTeams} />
                }
              />
              <SettingsTableRow
                label="Public League"
                tooltip="Visible to all users in public listings"
                isEditing={isEditing}
                editComponent={
                  <div className="form-control">
                    <label className="label cursor-not-allowed justify-start gap-3">
                      <input
                        type="checkbox"
                        checked={settings.isPublic}
                        onChange={(e) =>
                          onInputChange("isPublic", e.target.checked)
                        }
                        className="toggle toggle-primary opacity-50"
                      />
                      <span className="text-sm text-base-content/60">
                        {settings.isPublic ? "Public" : "Private"}
                      </span>
                    </label>
                  </div>
                }
                displayComponent={
                  <span className="badge badge-md badge-outline">
                    {settings.isPublic ? "Public" : "Private"}
                  </span>
                }
              />
              <SettingsTableRow
                label="Roster Size"
                tooltip="Total players on roster (starters + bench)"
                isEditing={isEditing}
                editComponent={
                  <SelectInput
                    value={settings.rosterSize}
                    onChange={(value) => onInputChange("rosterSize", value)}
                    options={[
                      { value: 5, label: "5" },
                      { value: 6, label: "6" },
                      { value: 7, label: "7" },
                      { value: 8, label: "8" },
                      { value: 9, label: "9" },
                      { value: 10, label: "10" },
                      { value: 11, label: "11" },
                      { value: 12, label: "12" },
                      { value: 13, label: "13" },
                      { value: 14, label: "14" },
                    ]}
                  />
                }
                displayComponent={
                  <DisplayText value={settings.rosterSize} />
                }
              />
              <SettingsTableRow
                label="Total Starting Players"
                tooltip="Active players scoring points each week"
                isEditing={isEditing}
                editComponent={
                  <SelectInput
                    value={settings.totalStartingPlayers}
                    onChange={(value) => onInputChange("totalStartingPlayers", value)}
                    options={[
                      { value: 5, label: "5" },
                      { value: 6, label: "6" },
                      { value: 7, label: "7" },
                      { value: 8, label: "8" },
                      { value: 9, label: "9" },
                      { value: 10, label: "10" },
                      { value: 11, label: "11" },
                      { value: 12, label: "12" },
                      { value: 13, label: "13" },
                      { value: 14, label: "14" },
                      { value: 15, label: "15" },
                    ]}
                  />
                }
                displayComponent={
                  <DisplayText value={settings.totalStartingPlayers} />
                }
              />
            </tbody>
          </table>
        </div>
      </PageSection>
  )
}

export default BasicSettings