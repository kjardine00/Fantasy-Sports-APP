"use client";

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { getDraftByLeagueIDAction } from '@/lib/server_actions/draft_actions';
import { getMembersTableData } from '@/lib/server_actions/member_actions';
import { MemberRow } from '@/lib/types/members_types';
import { subscribeLocalDbChange } from '@/lib/local-db/events';

const DRAFT_START_POLL_INTERVAL_MS = 2000;

export interface WaitingRoomMember extends MemberRow {
  isCurrentUser: boolean;
  status: "active" | "inactive";
  draft_pick_order?: number | null;
}

interface UseWaitingRoomChannelParams {
  leagueId: string;
  league: any;
  currentUserId: string;
  managerName: string;
  teamName: string;
  leagueShortCode: string;
}

interface UseWaitingRoomChannelReturn {
  presentUserIds: Set<string>;
  presenceCount: number;
  members: WaitingRoomMember[];
  activeMembers: WaitingRoomMember[];
  inactiveMembers: WaitingRoomMember[];
  isLoading: boolean;
  error: string | null;
  sendBroadcast: (event: string, payload: any) => void;
}

export function useWaitingRoomChannel({
  leagueId,
  league,
  currentUserId,
  leagueShortCode,
}: UseWaitingRoomChannelParams): UseWaitingRoomChannelReturn {
  const router = useRouter();
  const [members, setMembers] = useState<WaitingRoomMember[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const pollDraftStatus = async () => {
      if (cancelled) return;
      const result = await getDraftByLeagueIDAction(leagueId);
      if (cancelled) return;
      if (result.data?.status === "in_progress") {
        router.push(`/league/${leagueShortCode}/draft`);
      }
    };

    const intervalId = setInterval(pollDraftStatus, DRAFT_START_POLL_INTERVAL_MS);
    pollDraftStatus();
    const unsubscribe = subscribeLocalDbChange(() => {
      void pollDraftStatus();
    });

    return () => {
      cancelled = true;
      clearInterval(intervalId);
      unsubscribe();
    };
  }, [leagueId, leagueShortCode, router]);

  useEffect(() => {
    let isMounted = true;

    const loadMembers = async () => {
      try {
        setIsLoading(true);
        const memberRows = await getMembersTableData(
          leagueId,
          league,
          currentUserId
        );

        if (!isMounted) return;

        const waitingRoomMembers: WaitingRoomMember[] = memberRows.map((member) => ({
          ...member,
          isCurrentUser: member.user_id === currentUserId,
          status: "active",
        }));

        const sorted = waitingRoomMembers.sort((a, b) => {
          if (a.isCurrentUser && !b.isCurrentUser) return -1;
          if (!a.isCurrentUser && b.isCurrentUser) return 1;
          const orderA = a.draft_pick_order ?? 999;
          const orderB = b.draft_pick_order ?? 999;
          if (orderA !== orderB) return orderA - orderB;
          return (a.user_id || "").localeCompare(b.user_id || "");
        });

        setMembers(sorted);
        setError(null);
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Failed to load members");
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    void loadMembers();
    const unsubscribe = subscribeLocalDbChange(() => {
      void loadMembers();
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [leagueId, league, currentUserId]);

  const presentUserIds = useMemo(
    () => new Set(members.map((member) => member.user_id).filter(Boolean) as string[]),
    [members]
  );

  const activeMembers = useMemo(
    () => members.filter((m) => m.status === "active"),
    [members]
  );

  const inactiveMembers = useMemo(
    () => members.filter((m) => m.status === "inactive"),
    [members]
  );

  return {
    presentUserIds,
    presenceCount: presentUserIds.size,
    members,
    activeMembers,
    inactiveMembers,
    isLoading,
    error,
    sendBroadcast: () => undefined,
  };
}
