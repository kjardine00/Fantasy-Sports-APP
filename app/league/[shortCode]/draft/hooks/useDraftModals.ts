"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";

interface UseDraftModalsProps {
  shortCode: string;
  leagueNumber?: number | null;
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
 * - Handler to confirm completion (navigates to schedule)
 */
export function useDraftModals({
  shortCode,
  leagueNumber,
  disableBlocking,
}: UseDraftModalsProps): UseDraftModalsReturn {
  const router = useRouter();
  const [showCompletionModal, setShowCompletionModal] = useState(false);

  const showCompletionModalHandler = useCallback(() => {
    setShowCompletionModal(true);
  }, []);

  const handleCompletionConfirm = useCallback(() => {
    disableBlocking();
    const teamId = leagueNumber?.toString() ?? '';
    router.push(`/league/${shortCode}/schedule/${teamId}`);
  }, [shortCode, leagueNumber, router, disableBlocking]);

  return {
    showCompletionModal,
    showCompletionModalHandler,
    handleCompletionConfirm,
  };
}
