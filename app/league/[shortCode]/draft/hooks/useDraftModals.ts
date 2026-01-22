"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";

interface UseDraftModalsProps {
  shortCode: string;
  teamId?: string | null;
  disableBlocking: () => void;
}

interface UseDraftModalsReturn {
  showCompletionModal: boolean;
  showCompletionModalHandler: () => void;
  handleCompletionConfirm: () => void;
}

/**
 * Hook to manage draft-related modals.
 * 
 * Manages:
 * - Completion modal (shown when draft ends)
 * 
 * Provides:
 * - Modal state
 * - Handler to show completion modal
 * - Handler to confirm completion (navigates to team page)
 */
export function useDraftModals({
  shortCode,
  teamId,
  disableBlocking,
}: UseDraftModalsProps): UseDraftModalsReturn {
  const router = useRouter();
  const [showCompletionModal, setShowCompletionModal] = useState(false);

  const showCompletionModalHandler = useCallback(() => {
    setShowCompletionModal(true);
  }, []);

  const handleCompletionConfirm = useCallback(() => {
    disableBlocking();
    if (teamId) {
      router.push(`/league/${shortCode}/team/${teamId}`);
    }
  }, [shortCode, teamId, router, disableBlocking]);

  return {
    showCompletionModal,
    showCompletionModalHandler,
    handleCompletionConfirm,
  };
}
