"use client";

import { useEffect, useRef } from "react";
import { useDraft } from "../context/DraftContext";

interface DraftSoundNotificationProps {
  soundOn: boolean;
}

/**
 * Component that plays a notification sound when it becomes the user's turn to pick.
 * Monitors the draft's current_user_id and plays the sound when it matches the current user.
 */
const DraftSoundNotification = ({ soundOn }: DraftSoundNotificationProps) => {
  const { draft, currentUserId } = useDraft();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previousUserIdRef = useRef<string | null>(null);

  // Initialize audio element
  useEffect(() => {
    if (typeof window !== "undefined") {
      audioRef.current = new Audio("/assets/SFX/notification-sound.mp3");
      audioRef.current.preload = "auto";
      audioRef.current.volume = 0.1; // Set volume %
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Monitor when it becomes the user's turn
  useEffect(() => {
    if (!draft || !currentUserId || !soundOn) {
      return;
    }

    const currentTurnUserId = draft.current_user_id;
    const previousTurnUserId = previousUserIdRef.current;

    // Check if it just became the user's turn
    // We only play if:
    // 1. The current turn is the user
    // 2. The previous turn was NOT the user (or was null/undefined)
    // This prevents playing the sound multiple times for the same turn
    if (
      currentTurnUserId === currentUserId &&
      previousTurnUserId !== currentUserId &&
      audioRef.current
    ) {
      // Reset audio to beginning and play
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch((error) => {
        // Handle autoplay restrictions gracefully
        console.warn("Could not play notification sound:", error);
      });
    }

    // Update the previous user ID reference
    previousUserIdRef.current = currentTurnUserId;
  }, [draft?.current_user_id, currentUserId, soundOn]);

  // This component doesn't render anything
  return null;
};

export default DraftSoundNotification;
