"use client";

import { useEffect, useRef } from "react";
import { useDraft } from "../context/DraftContext";
import { subscribeLocalDbChange } from "@/lib/local-db/events";
import { scheduleBotAutoPick, shouldAutoPickCurrentUser } from "@/lib/local-db/auto-pick";
import { autoDraftPickAction } from "@/lib/server_actions/draft_actions";

export function useDraftChannel(
  onPickMade?: () => void,
  onPicksChanged?: () => void
) {
  const { draft, refreshMyRoster, refreshMyQueue, refreshDraft } = useDraft();
  const draftId = draft?.id;

  const onPicksChangedRef = useRef(onPicksChanged);
  const onPickMadeRef = useRef(onPickMade);

  useEffect(() => {
    onPickMadeRef.current = onPickMade;
    onPicksChangedRef.current = onPicksChanged;
  }, [onPickMade, onPicksChanged]);

  useEffect(() => {
    if (!draftId) {
      return;
    }

    const refreshAll = () => {
      refreshDraft();
      refreshMyRoster();
      refreshMyQueue();
      onPickMadeRef.current?.();
      onPicksChangedRef.current?.();
    };

    return subscribeLocalDbChange(refreshAll);
  }, [draftId, refreshMyRoster, refreshMyQueue, refreshDraft, onPicksChanged]);

  useEffect(() => {
    if (!draft?.id || draft.status !== "in_progress") return;
    if (!shouldAutoPickCurrentUser(draft.current_user_id)) return;

    scheduleBotAutoPick(draft.id, async () => {
      if (!draft.current_user_id) return;
      await autoDraftPickAction(draft.id, draft.current_user_id);
      refreshDraft();
      refreshMyRoster();
      onPickMadeRef.current?.();
      onPicksChangedRef.current?.();
    });
  }, [
    draft?.id,
    draft?.status,
    draft?.current_user_id,
    draft?.current_pick,
    refreshDraft,
    refreshMyRoster,
  ]);
}
