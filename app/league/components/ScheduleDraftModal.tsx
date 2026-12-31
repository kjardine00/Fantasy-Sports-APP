"use client";

import React, { useEffect, useState, useMemo } from "react";
import ExitButtonDefault from "@/app/components/Default/ExitButtonDefault";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import { Save } from "lucide-react";
import { getNextDraftDateTimeInWaitingRoomWindow } from "@/app/league/[shortCode]/settings/utils/dateTimeUtils";

interface ScheduleDraftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (draftSettings: {
    draftType: "snake";
    draftDate: string;
    draftTime: string;
    timePerPick: number;
  }) => void | Promise<void>;
  initialDraftType: "snake";
  initialDraftDate: string;
  initialDraftTime: string;
  initialTimePerPick: number;
}

const ScheduleDraftModal = ({
  isOpen,
  onClose,
  onSave,
  initialDraftType,
  initialDraftDate,
  initialDraftTime,
  initialTimePerPick,
}: ScheduleDraftModalProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [draftDate, setDraftDate] = useState<string>(initialDraftDate);
  const [draftTime, setDraftTime] = useState<string>(initialDraftTime);
  const [timePerPick, setTimePerPick] = useState<number>(initialTimePerPick);

  // Get today's date in YYYY-MM-DD format (local timezone)
  const todayDate = useMemo(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  }, []);

  // Minimum draft date: after Feb 6 (Feb 7 or later, or today if later)
  const minDraftDate = useMemo(() => {
    const year = new Date().getFullYear();
    const feb7 = `${year}-02-07`;
    return todayDate > feb7 ? todayDate : feb7;
  }, [todayDate]);

  // Get current time in HH:MM format
  const currentTime = useMemo(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  }, []);

  // Generate time options programmatically
  const timeOptions = useMemo(() => {
    const times = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const value = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
        const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        const period = hour < 12 ? "AM" : "PM";
        const label = `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;
        times.push({ value, label });
      }
    }
    return times;
  }, []);

  // Get available time options, filtering out past times if date is today
  const availableTimeOptions = useMemo(() => {
    if (draftDate && draftDate === todayDate) {
      return timeOptions.filter((time) => time.value >= currentTime);
    }
    return timeOptions;
  }, [draftDate, todayDate, timeOptions, currentTime]);

  // Reset draftTime if it becomes invalid when date changes
  useEffect(() => {
    if (
      draftDate &&
      draftDate === todayDate &&
      draftTime &&
      draftTime < currentTime
    ) {
      setDraftTime("");
    }
  }, [draftDate, draftTime, todayDate, currentTime]);

  // Reset form when modal opens/closes or initial values change
  useEffect(() => {
    if (isOpen) {
      const hasExistingSchedule = Boolean(initialDraftDate && initialDraftTime);
      if (hasExistingSchedule && initialDraftDate >= minDraftDate) {
        setDraftDate(initialDraftDate);
        setDraftTime(initialDraftTime);
      } else {
        const nextSlot = getNextDraftDateTimeInWaitingRoomWindow();
        const date =
          nextSlot.date >= minDraftDate ? nextSlot.date : minDraftDate;
        setDraftDate(date);
        setDraftTime(nextSlot.date >= minDraftDate ? nextSlot.time : "");
      }
      setTimePerPick(initialTimePerPick);
    }
  }, [
    isOpen,
    initialDraftDate,
    initialDraftTime,
    initialTimePerPick,
    minDraftDate,
  ]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isProcessing) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      return () => document.removeEventListener("keydown", handleEsc);
    }
  }, [isOpen, onClose, isProcessing]);

  const isDateValid = draftDate && draftDate >= minDraftDate;

  const handleSave = async () => {
    if (isProcessing) return;
    if (!isDateValid || !draftDate || !draftTime) return;

    setIsProcessing(true);
    try {
      await onSave({
        draftType: "snake",
        draftDate,
        draftTime,
        timePerPick,
      });
      onClose();
    } catch (error) {
      console.error("Error saving draft settings:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={!isProcessing ? onClose : undefined}
      />
      <div className="card w-full max-w-3xl bg-base-100 shadow-xl relative z-10">
        <ExitButtonDefault onClick={onClose} disabled={isProcessing} />
        <div className="card-body p-8">
          <h2 className="card-title text-2xl mb-6">Schedule Draft</h2>

          <div className="space-y-4">
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-medium">Draft Date</span>
              </label>
              <input
                type="date"
                value={draftDate}
                onChange={(e) => setDraftDate(e.target.value)}
                min={minDraftDate}
                className="input input-bordered w-full focus:input-primary transition-all"
                disabled={isProcessing}
                aria-describedby="draft-date-hint"
              />
              <p id="draft-date-hint" className="label text-base-content/60 text-xs mt-0.5">
                Dates before February 7 are not available.
              </p>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-medium">Draft Time</span>
              </label>
              <select
                value={draftTime}
                onChange={(e) => setDraftTime(e.target.value)}
                className="select select-bordered w-full focus:select-primary transition-all"
                disabled={isProcessing || !draftDate}
              >
                <option value="">Select Time</option>
                {availableTimeOptions.map((time) => (
                  <option key={time.value} value={time.value}>
                    {time.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-medium">Time per Pick</span>
              </label>
              <select
                value={timePerPick.toString()}
                onChange={(e) => setTimePerPick(parseInt(e.target.value))}
                className="select select-bordered w-full focus:select-primary transition-all"
                disabled={isProcessing}
              >
                <option value="60">60 seconds</option>
                <option value="90">90 seconds</option>
                <option value="120">2 minutes</option>
                <option value="300">5 minutes</option>
                <option value="600">10 minutes</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end mt-6">
            <ButtonDefault
              variant="primary"
              onClick={handleSave}
              disabled={isProcessing || !isDateValid || !draftDate || !draftTime}
              isLoading={isProcessing}
              loadingText="Saving..."
              className="min-w-24 max-w-64"
            >
              <Save className="h-5 w-5" />
              Save
            </ButtonDefault>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleDraftModal;
