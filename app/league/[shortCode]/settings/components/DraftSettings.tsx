"use client";

import React, { useState, useEffect, useRef } from 'react';
import { PageSection } from '@/app/components/Layout';
import SettingsTableRow from './SettingsTableRow';
import { SettingsFormState } from '@/lib/types/settings_types';
import { SelectInput, DisplayText, SELECT_CLASSES, INPUT_CLASSES } from './SettingsInputs';
import { 
  formatTimeDisplay, 
  getTodayDate, 
  getMinDraftDate,
  getAvailableTimeOptions,
  getCurrentTime,
  isToday,
  convertUTCToLocal,
  convertLocalToUTC,
} from '../utils/dateTimeUtils';
import ScheduleDraftModal from '@/app/league/components/ScheduleDraftModal';

interface DraftSettingsProps {
  settings: SettingsFormState;
  isEditing: boolean;
  isCommissioner: boolean;
  onInputChange: (field: keyof SettingsFormState, value: any) => void;
  onSaveDraftSettings: (draftSettings: {
    draftType: "snake";
    draftDate: string;
    draftTime: string;
    timePerPick: number;
  }) => Promise<void>;
  autoOpenScheduleModal?: boolean;
  onModalOpened?: () => void;
}

const DraftSettings = ({
  settings,
  isEditing,
  isCommissioner,
  onInputChange,
  onSaveDraftSettings,
  autoOpenScheduleModal = false,
  onModalOpened,
}: DraftSettingsProps) => {
  const [draftDateLocal, setDraftDateLocal] = useState<string>("");
  const [isDraftScheduled, setIsDraftScheduled] = useState<boolean>(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState<boolean>(false);
  const [parsedDraftTime, setParsedDraftTime] = useState<string>("");
  const hasOpenedModalRef = useRef<boolean>(false);
  
  useEffect(() => {
    if (settings.scheduledStart) {
      // Convert UTC from database to local time
      const local = convertUTCToLocal(settings.scheduledStart);
      if (local) {
        setDraftDateLocal(local.date);
        setParsedDraftTime(local.time);
        setIsDraftScheduled(true);
      } else {
        // Fallback: try parsing as-is (for backward compatibility)
        setDraftDateLocal("");
        setParsedDraftTime("");
        setIsDraftScheduled(false);
      }
    } else {
      setDraftDateLocal("");
      setParsedDraftTime("");
      setIsDraftScheduled(false);
    }
  }, [settings.scheduledStart]);

  // Auto-update time if it becomes invalid when date changes to today
  useEffect(() => {
    if (
      isEditing &&
      isDraftScheduled &&
      draftDateLocal &&
      isToday(draftDateLocal)
    ) {
      const currentTime = getCurrentTime();
      const availableTimes = getAvailableTimeOptions(draftDateLocal);
      
      // If time is set but in the past, or no time is set
      if (parsedDraftTime && parsedDraftTime < currentTime) {
        // Set to the next available time (first option in the filtered list)
        if (availableTimes.length > 0) {
          const nextAvailableTime = availableTimes[0].value;
          setParsedDraftTime(nextAvailableTime);
          // Convert local date/time to UTC for storage
          const utcString = convertLocalToUTC(draftDateLocal, nextAvailableTime);
          onInputChange("scheduledStart", utcString);
        } else {
          // No available times today, clear it
          setParsedDraftTime("");
          onInputChange("scheduledStart", "");
        }
      } else if (!parsedDraftTime && availableTimes.length > 0) {
        // No time set but we have available times - auto-select the first one
        const nextAvailableTime = availableTimes[0].value;
        setParsedDraftTime(nextAvailableTime);
        // Convert local date/time to UTC for storage
        const utcString = convertLocalToUTC(draftDateLocal, nextAvailableTime);
        onInputChange("scheduledStart", utcString);
      }
    }
  }, [draftDateLocal, isEditing, isDraftScheduled, parsedDraftTime, onInputChange]);

  // Auto-open modal when coming from draft card
  useEffect(() => {
    if (autoOpenScheduleModal && isEditing && !isScheduleModalOpen && !hasOpenedModalRef.current) {
      // Small delay to ensure the page is fully rendered and state is settled
      const timer = setTimeout(() => {
        setIsScheduleModalOpen(true);
        hasOpenedModalRef.current = true;
        // Notify parent that modal has been opened
        onModalOpened?.();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [autoOpenScheduleModal, isEditing, isScheduleModalOpen, onModalOpened]);

  // Reset the ref when autoOpenScheduleModal becomes false (so it can be triggered again if needed)
  useEffect(() => {
    if (!autoOpenScheduleModal) {
      hasOpenedModalRef.current = false;
    }
  }, [autoOpenScheduleModal]);

  const handleScheduleDraft = () => {
    setIsScheduleModalOpen(true);
  };

  const handleSaveDraftSettings = async (draftSettings: {
    draftType: "snake";
    draftDate: string;
    draftTime: string;
    timePerPick: number;
  }) => {
    try {
      await onSaveDraftSettings(draftSettings);
      
      // Update local state after successful save
      setDraftDateLocal(draftSettings.draftDate);
      setIsDraftScheduled(draftSettings.draftDate && draftSettings.draftTime ? true : false);
    } catch (error) {
      // Error handling is done in the hook, just re-throw for modal
      throw error;
    }
  };

  const timeOptions = getAvailableTimeOptions(draftDateLocal);

  const scheduleButton = !isDraftScheduled && isCommissioner && isEditing ? (
    <button
      onClick={handleScheduleDraft}
      className="btn btn-primary rounded-full shadow-lg hover:shadow-xl transition-all duration-200 gap-2"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
      Schedule Draft
    </button>
  ) : null;

  return (
    <PageSection title="Draft Settings" showBorderTop headerAction={scheduleButton}>
      <div className="overflow-x-auto">
        <table className="table table-zebra">
            <tbody>
              {/* Draft Type Row */}
              <SettingsTableRow
                label="Draft Type"
                tooltip="Draft order reverses each round (1st becomes last, then repeats)"
                isEditing={false}
                editComponent={null}
                displayComponent={
                  <span className="badge badge-md badge-outline capitalize">
                    Snake
                  </span>
                }
              />
              {/* Draft Date row */}
              <SettingsTableRow
                label="Draft Date"
                isEditing={isEditing && isDraftScheduled}
                editComponent={
                  <div className="form-control">
                    <input
                      type="date"
                      value={draftDateLocal}
                      onChange={(e) => setDraftDateLocal(e.target.value)}
                      min={getMinDraftDate()}
                      className={INPUT_CLASSES}
                      aria-describedby="settings-draft-date-hint"
                    />
                    <p id="settings-draft-date-hint" className="text-base-content/60 text-xs mt-1">
                      Dates before February 7 are not available (IRL Draft day).
                    </p>
                  </div>
                }
                displayComponent={
                  draftDateLocal ? (
                    <DisplayText value={draftDateLocal} />
                  ) : (
                    <span className="text-base-content/50 italic">Not set</span>
                  )
                }
              />
              {/* Draft Time row */}
              <SettingsTableRow
                label="Draft Time"
                isEditing={isEditing && isDraftScheduled}
                editComponent={
                  <div className="form-control">
                    <select
                      value={parsedDraftTime}
                      onChange={(e) => {
                        const selectedTime = e.target.value;
                        // Convert local date/time to UTC for storage
                        if (draftDateLocal && selectedTime) {
                          const utcString = convertLocalToUTC(draftDateLocal, selectedTime);
                          onInputChange("scheduledStart", utcString);
                        } else {
                          onInputChange("scheduledStart", "");
                        }
                      }}
                      className={SELECT_CLASSES}
                    >
                      <option value="">Select Time</option>
                      {timeOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                }
                displayComponent={
                  parsedDraftTime ? (
                    <DisplayText value={formatTimeDisplay(parsedDraftTime)} />
                  ) : (
                    <span className="text-base-content/50 italic">Not set</span>
                  )
                }
              />
              {/* Time per Pick row */}
              <SettingsTableRow
                label="Time per Pick"
                tooltip="Time limit for each pick"
                isEditing={isEditing && isDraftScheduled}
                editComponent={
                  <SelectInput
                    value={settings.timePerPick}
                    onChange={(value) => onInputChange("timePerPick", value)}
                    options={[
                      { value: 60, label: "60 seconds" },
                      { value: 90, label: "90 seconds" },
                      { value: 120, label: "2 minutes" },
                      { value: 300, label: "5 minutes" },
                      { value: 600, label: "10 minutes" },
                    ]}
                  />
                }
                displayComponent={
                  <DisplayText
                    value={
                      settings.timePerPick < 60
                        ? `${settings.timePerPick} seconds`
                        : settings.timePerPick < 3600
                          ? `${settings.timePerPick / 60} minute${settings.timePerPick / 60 > 1 ? "s" : ""}`
                          : `${settings.timePerPick / 3600} hour${settings.timePerPick / 3600 > 1 ? "s" : ""}`
                    }
                  />
                }
              />
            </tbody>
          </table>
        </div>
      <ScheduleDraftModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        onSave={handleSaveDraftSettings}
        initialDraftType="snake"
        initialDraftDate={draftDateLocal}
        initialDraftTime={parsedDraftTime}
        initialTimePerPick={settings.timePerPick}
      />
    </PageSection>
  );
};

export default DraftSettings;
