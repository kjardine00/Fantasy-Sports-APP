import React, { useEffect } from 'react';
import { PageSection } from '@/app/components/Layout';
import SettingsTableRow from './SettingsTableRow';
import { SettingsFormState } from '@/lib/types/settings_types';
import { SelectInput, TextInput, DisplayText, SELECT_CLASSES } from './SettingsInputs';

/** Max players available to draft across the league (constrains roster size per team). */
const MAX_DRAFTABLE_PLAYERS = 140;

interface BasicSettingsProps {
    settings: SettingsFormState;
    isEditing: boolean;
    onInputChange: (field: keyof SettingsFormState, value: any) => void;
    joinedMembers?: number | null;
}

const BasicSettings = ({ settings, isEditing, onInputChange, joinedMembers } : BasicSettingsProps) => {
  // Calculate minimum number of teams based on joined members
  const minNumberOfTeams = joinedMembers ?? 0;
  // Max roster size per team: 140 total draftable / number of teams
  const numberOfTeams = settings.numberOfTeams || 1;
  const maxRosterSize = Math.floor(MAX_DRAFTABLE_PLAYERS / numberOfTeams);
  // Roster size options: 5 up to max (cap at 14 for UI; for small leagues max can be 35)
  const rosterSizeOptions = Array.from(
    { length: Math.min(14, maxRosterSize) - 5 + 1 },
    (_, i) => 5 + i
  ).map((n) => ({ value: n, label: String(n) }));

  // When number of teams increases, clamp roster size to new max so it stays valid
  useEffect(() => {
    if (settings.rosterSize > maxRosterSize) {
      onInputChange("rosterSize", maxRosterSize);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only clamp when max or current value changes
  }, [maxRosterSize, settings.rosterSize]);

  // Total starting players cannot exceed roster size
  const maxStartingPlayers = Math.min(15, settings.rosterSize);
  const startingPlayersOptions = Array.from(
    { length: maxStartingPlayers - 5 + 1 },
    (_, i) => 5 + i
  ).map((n) => ({ value: n, label: String(n) }));

  // When roster size decreases, clamp total starting players so it doesn't exceed roster size
  useEffect(() => {
    if (settings.totalStartingPlayers > maxStartingPlayers) {
      onInputChange("totalStartingPlayers", maxStartingPlayers);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only clamp when max or current value changes
  }, [maxStartingPlayers, settings.totalStartingPlayers]);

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
                        { value: 14, label: `14${14 < minNumberOfTeams ? ` (min: ${minNumberOfTeams})` : ""}`, disabled: 14 < minNumberOfTeams },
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
                tooltip={`Total players on roster (starters + bench). Max ${maxRosterSize} with ${numberOfTeams} teams (140 draftable players total).`}
                isEditing={isEditing}
                editComponent={
                  <SelectInput
                    value={Math.min(settings.rosterSize, maxRosterSize)}
                    onChange={(value) => onInputChange("rosterSize", value)}
                    options={rosterSizeOptions}
                  />
                }
                displayComponent={
                  <DisplayText value={settings.rosterSize} />
                }
              />
              <SettingsTableRow
                label="Total Starting Players"
                tooltip={`Active players scoring points each week. Cannot exceed roster size (${settings.rosterSize}).`}
                isEditing={isEditing}
                editComponent={
                  <SelectInput
                    value={Math.min(settings.totalStartingPlayers, maxStartingPlayers)}
                    onChange={(value) => onInputChange("totalStartingPlayers", value)}
                    options={startingPlayersOptions}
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