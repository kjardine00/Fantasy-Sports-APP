"use client";

import { useEffect, useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/database/client';
import { getMembersTableData } from '@/lib/server_actions/member_actions';
import { MemberRow } from '@/lib/types/members_types';

interface PresenceState {
  userId: string;
  managerName: string;
  teamName: string;
  joinedAt: string;
}

export interface WaitingRoomMember extends MemberRow {
  isCurrentUser: boolean;
  status: "active" | "inactive";
}

interface UseWaitingRoomChannelParams {
  leagueId: string;
  league: any; // League type from context
  currentUserId: string;
  managerName: string;
  teamName: string;
  leagueShortCode: string;
}

interface UseWaitingRoomChannelReturn {
  // Presence data
  presentUserIds: Set<string>;
  presenceCount: number;
  
  // Member data
  members: WaitingRoomMember[];
  activeMembers: WaitingRoomMember[];
  inactiveMembers: WaitingRoomMember[];
  isLoading: boolean;
  error: string | null;
  
  // Functions
  sendBroadcast: (event: string, payload: any) => void;
}

export function useWaitingRoomChannel({
  leagueId,
  league,
  currentUserId,
  managerName,
  teamName,
  leagueShortCode,
}: UseWaitingRoomChannelParams): UseWaitingRoomChannelReturn {
  const router = useRouter();
  
  // Store sendBroadcast function in a ref so it can be accessed
  const sendBroadcastRef = useRef<((event: string, payload: any) => void) | null>(null);
  
  // Presence state - initialize with current user (they're always present)
  const [presentUserIds, setPresentUserIds] = useState<Set<string>>(
    new Set([currentUserId])
  );
  
  // Member state
  const [members, setMembers] = useState<WaitingRoomMember[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Convert Set to sorted array for stable dependency comparison
  // Create a string key from the Set contents so React detects content changes
  const presentUserIdsKey = useMemo(
    () => Array.from(presentUserIds).sort().join(','),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [presentUserIds.size, Array.from(presentUserIds).sort().join(',')]
  );
  
  const presentUserIdsArray = useMemo(
    () => Array.from(presentUserIds).sort(),
    [presentUserIdsKey]
  );

  // ONE channel for everything
  useEffect(() => {
    console.log("[useWaitingRoomChannel] Effect running", {
      leagueId,
      currentUserId,
      managerName,
      teamName,
      leagueShortCode,
      timestamp: new Date().toISOString(),
    });

    const supabase = createClient();
    const channelName = `waiting-room-${leagueId}`;
    console.log("[useWaitingRoomChannel] Creating Supabase client and channel", {
      channelName,
      leagueId,
    });
    const channel = supabase.channel(channelName);

    // ==========================================
    // SET UP ALL LISTENERS ON THE SAME CHANNEL
    // ==========================================
    
    // 1. Presence sync - fires when you first connect
    // This is the authoritative source - read the full state from here
    channel.on('presence', { event: 'sync' }, () => {
      console.log("[useWaitingRoomChannel] 🔄 Presence sync event received", {
        channelName,
        timestamp: new Date().toISOString(),
      });
      const state = channel.presenceState<PresenceState>();
      console.log("[useWaitingRoomChannel] Current presence state", {
        state,
        stateKeys: Object.keys(state),
      });
      
      const presentIds = new Set<string>();
      
      // Always include current user (they're always present)
      presentIds.add(currentUserId);
      console.log("[useWaitingRoomChannel] Added current user to presence", {
        currentUserId,
      });
      
      // Extract userId from each presence entry's state
      // State structure: { [key]: [{ userId, managerName, ... }] }
      Object.values(state).forEach((presences) => {
        presences.forEach((presence) => {
          if (presence.userId) {
            presentIds.add(presence.userId);
            console.log("[useWaitingRoomChannel] Added user from presence state", {
              userId: presence.userId,
              managerName: presence.managerName,
            });
          }
        });
      });
      
      console.log("[useWaitingRoomChannel] Final present user IDs from sync", {
        presentIds: Array.from(presentIds),
        count: presentIds.size,
      });
      
      // Set state directly from sync - this is the source of truth
      setPresentUserIds(presentIds);
    });

    // 2. Presence join - fires when someone joins
    // IMPORTANT: Supabase sends join events for ALL existing users when you subscribe!
    // This is the PRIMARY way we discover who's already in the room
    channel.on('presence', { event: 'join' }, ({ key, newPresences }) => {
      console.log("[useWaitingRoomChannel] 👋 Presence join event received", {
        channelName,
        key,
        newPresences,
        newPresencesCount: newPresences?.length || 0,
        timestamp: new Date().toISOString(),
      });
      
      setPresentUserIds((prev) => {
        const updated = new Set(prev);
        console.log("[useWaitingRoomChannel] Previous present user IDs", {
          prev: Array.from(prev),
          prevCount: prev.size,
        });
        
        // newPresences is an array of presence entries
        // Each entry has a presences array containing the actual data
        newPresences.forEach((presence) => {
          // The presence data might be directly in the object or in presences array
          const presenceData = (presence.presences?.[0] || presence) as PresenceState | undefined;
          if (presenceData?.userId) {
            updated.add(presenceData.userId);
            console.log("[useWaitingRoomChannel] Added user from join event", {
              userId: presenceData.userId,
              managerName: presenceData.managerName,
              teamName: presenceData.teamName,
            });
          } else {
            console.warn("[useWaitingRoomChannel] Join event missing userId", {
              presence,
              presenceData,
            });
          }
        });
        
        console.log("[useWaitingRoomChannel] Updated present user IDs after join", {
          updated: Array.from(updated),
          updatedCount: updated.size,
        });
        
        return updated;
      });
    });

    // 3. Presence leave - fires when someone leaves
    channel.on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
      console.log("[useWaitingRoomChannel] 👋 Presence leave event received", {
        channelName,
        key,
        leftPresences,
        leftPresencesCount: leftPresences?.length || 0,
        timestamp: new Date().toISOString(),
      });
      
      setPresentUserIds((prev) => {
        const updated = new Set(prev);
        console.log("[useWaitingRoomChannel] Previous present user IDs before leave", {
          prev: Array.from(prev),
          prevCount: prev.size,
        });
        
        leftPresences.forEach((presence) => {
          const presenceData = presence.presences?.[0] as PresenceState | undefined;
          if (presenceData?.userId) {
            updated.delete(presenceData.userId);
            console.log("[useWaitingRoomChannel] Removed user from leave event", {
              userId: presenceData.userId,
              managerName: presenceData.managerName,
            });
          } else {
            console.warn("[useWaitingRoomChannel] Leave event missing userId", {
              presence,
              presenceData,
            });
          }
        });
        
        console.log("[useWaitingRoomChannel] Updated present user IDs after leave", {
          updated: Array.from(updated),
          updatedCount: updated.size,
        });
        
        return updated;
      });
    });

    // 4. Broadcast listener - fires when draft starts
    channel.on('broadcast', { event: 'draft-started' }, (payload) => {
      console.log("[useWaitingRoomChannel] 🔔 draft-started broadcast received", {
        channelName,
        payload,
        leagueShortCode,
        timestamp: new Date().toISOString(),
      });
      console.log("[useWaitingRoomChannel] Routing to draft page", {
        path: `/league/${leagueShortCode}/draft`,
      });
      // Route to draft page when broadcast is received
      try {
        router.push(`/league/${leagueShortCode}/draft`);
        console.log("[useWaitingRoomChannel] ✅ Router push completed");
      } catch (error) {
        console.error("[useWaitingRoomChannel] ❌ Error routing to draft page", error);
      }
    });

    // ==========================================
    // SUBSCRIBE (CONNECT TO CHANNEL)
    // ==========================================
    channel.subscribe(async (status, err?: any) => {
      console.log("[useWaitingRoomChannel] Subscription status changed", {
        channelName,
        status,
        error: err,
        timestamp: new Date().toISOString(),
      });
      
      if (status === 'SUBSCRIBED') {
        console.log("[useWaitingRoomChannel] ✅ Successfully subscribed to channel", {
          channelName,
        });
        // Announce yourself as present
        const presenceData = {
          userId: currentUserId,
          managerName,
          teamName,
          joinedAt: new Date().toISOString(),
        };
        console.log("[useWaitingRoomChannel] Tracking presence", {
          presenceData,
        });
        try {
          await channel.track(presenceData);
          console.log("[useWaitingRoomChannel] ✅ Presence tracked successfully");
        } catch (error) {
          console.error("[useWaitingRoomChannel] ❌ Error tracking presence", error);
        }
      } else if (status === 'CHANNEL_ERROR') {
        console.error("[useWaitingRoomChannel] ⚠️ Channel subscription error", {
          status,
          error: err,
          channelName,
        });
      } else if (status === 'TIMED_OUT') {
        console.warn("[useWaitingRoomChannel] ⏱️ Channel subscription timed out", {
          status,
          channelName,
        });
      } else if (status === 'CLOSED') {
        console.log("[useWaitingRoomChannel] 🔒 Channel closed", {
          channelName,
        });
      } else {
        console.log("[useWaitingRoomChannel] Subscription status:", status);
      }
    });

    // ==========================================
    // SEND BROADCAST FUNCTION
    // ==========================================
    // This will be called from useDraftStart
    const sendBroadcast = (event: string, payload: any) => {
      console.log("[useWaitingRoomChannel] 📤 Sending broadcast", {
        channelName,
        event,
        payload,
        timestamp: new Date().toISOString(),
      });
      try {
        channel.send({
          type: 'broadcast',
          event,
          payload,
        });
        console.log("[useWaitingRoomChannel] ✅ Broadcast sent successfully", {
          event,
        });
      } catch (err) {
        console.error("[useWaitingRoomChannel] ❌ Failed to send broadcast", {
          event,
          payload,
          error: err,
        });
      }
    };

    // Store sendBroadcast in ref so it can be accessed
    sendBroadcastRef.current = sendBroadcast;

    // ==========================================
    // CLEANUP
    // ==========================================
    return () => {
      console.log("[useWaitingRoomChannel] 🧹 Cleanup: removing channel", {
        channelName,
        leagueId,
        timestamp: new Date().toISOString(),
      });
      try {
        console.log("[useWaitingRoomChannel] Untracking presence");
        channel.untrack();
        console.log("[useWaitingRoomChannel] ✅ Presence untracked");
        supabase.removeChannel(channel);
        console.log("[useWaitingRoomChannel] ✅ Channel removed");
        sendBroadcastRef.current = null;
        console.log("[useWaitingRoomChannel] ✅ sendBroadcast ref cleared");
      } catch (error) {
        console.error("[useWaitingRoomChannel] ❌ Error during cleanup", error);
      }
    };
  }, [leagueId, currentUserId, managerName, teamName, leagueShortCode, router]);

  // ==========================================
  // LOAD MEMBERS DATA
  // ==========================================
  useEffect(() => {
    console.log("[useWaitingRoomChannel] Loading members data", {
      leagueId,
      currentUserId,
      timestamp: new Date().toISOString(),
    });
    
    let isMounted = true;

    (async () => {
      try {
        setIsLoading(true);
        console.log("[useWaitingRoomChannel] Calling getMembersTableData", {
          leagueId,
        });
        const memberRows = await getMembersTableData(
          leagueId,
          league,
          currentUserId
        );
        console.log("[useWaitingRoomChannel] Members data loaded", {
          memberCount: memberRows.length,
          memberRows,
        });

        if (!isMounted) {
          console.log("[useWaitingRoomChannel] Component unmounted, skipping member processing");
          return;
        }

        // Transform members with presence data
        console.log("[useWaitingRoomChannel] Transforming members with presence data", {
          presentUserIds: Array.from(presentUserIds),
          presentUserIdsCount: presentUserIds.size,
        });
        
        const waitingRoomMembers: WaitingRoomMember[] = memberRows.map(
          (member) => {
            const isCurrentUser = member.user_id === currentUserId;
            // Current user is always present, others check presence
            const isPresent = isCurrentUser 
              ? true 
              : (member.user_id ? presentUserIds.has(member.user_id) : false);
            const status: "active" | "inactive" = isPresent
              ? "active"
              : "inactive";

            console.log("[useWaitingRoomChannel] Member transformed", {
              userId: member.user_id,
              isCurrentUser,
              isPresent,
              status,
            });

            return {
              ...member,
              isCurrentUser,
              status,
            };
          }
        );

        // Sort: current user first, then active, then inactive
        const sorted = waitingRoomMembers.sort((a, b) => {
          // Current user always first
          if (a.isCurrentUser && !b.isCurrentUser) return -1;
          if (!a.isCurrentUser && b.isCurrentUser) return 1;

          // If both or neither are current user, sort by status
          const statusOrder = { active: 0, inactive: 1 };
          const statusDiff = statusOrder[a.status] - statusOrder[b.status];
          if (statusDiff !== 0) return statusDiff;

          // If same status, sort by league number
          return (a.league_number || 0) - (b.league_number || 0);
        });

        console.log("[useWaitingRoomChannel] Members sorted and ready", {
          totalMembers: sorted.length,
          activeCount: sorted.filter(m => m.status === "active").length,
          inactiveCount: sorted.filter(m => m.status === "inactive").length,
        });

        setMembers(sorted);
        setError(null);
        console.log("[useWaitingRoomChannel] ✅ Members state updated successfully");
      } catch (err) {
        console.error("[useWaitingRoomChannel] ❌ Error loading waiting room members", {
          error: err,
          leagueId,
        });
        if (isMounted) {
          const errorMessage = err instanceof Error ? err.message : "Failed to load members";
          setError(errorMessage);
          console.log("[useWaitingRoomChannel] Error state set", {
            errorMessage,
          });
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
          console.log("[useWaitingRoomChannel] Loading state set to false");
        }
      }
    })();

    return () => {
      console.log("[useWaitingRoomChannel] 🧹 Members loading cleanup", {
        leagueId,
      });
      isMounted = false;
    };
  }, [leagueId, league, currentUserId]);

  // Update member status when presence changes
  useEffect(() => {
    console.log("[useWaitingRoomChannel] Presence change detected, updating member status", {
      presentUserIdsKey,
      presentUserIds: Array.from(presentUserIds),
      membersCount: members.length,
      timestamp: new Date().toISOString(),
    });
    
    if (members.length === 0) {
      // Don't update if members haven't loaded yet
      console.log("[useWaitingRoomChannel] Skipping member status update - no members loaded yet");
      return;
    }
    
    setMembers((prevMembers) => {
      console.log("[useWaitingRoomChannel] Updating member statuses", {
        prevMembersCount: prevMembers.length,
      });
      
      const updated = prevMembers.map((member) => {
        const isCurrentUser = member.user_id === currentUserId;
        const isPresent = isCurrentUser
          ? true
          : (member.user_id ? presentUserIds.has(member.user_id) : false);
        const newStatus: "active" | "inactive" = isPresent ? "active" : "inactive";
        
        if (member.status !== newStatus) {
          console.log("[useWaitingRoomChannel] Member status changed", {
            userId: member.user_id,
            oldStatus: member.status,
            newStatus,
            isCurrentUser,
            isPresent,
          });
        }
        
        return {
          ...member,
          status: newStatus,
        };
      });
      
      console.log("[useWaitingRoomChannel] ✅ Member statuses updated", {
        updatedCount: updated.length,
        activeCount: updated.filter(m => m.status === "active").length,
        inactiveCount: updated.filter(m => m.status === "inactive").length,
      });
      
      return updated;
    });
  }, [presentUserIdsKey, currentUserId, members.length]); // Use the key to detect changes

  // Separate members by status
  const activeMembers = useMemo(
    () => members.filter((m) => m.status === "active"),
    [members]
  );

  const inactiveMembers = useMemo(
    () => members.filter((m) => m.status === "inactive"),
    [members]
  );

  // sendBroadcast function - wraps the ref function
  const sendBroadcast = (event: string, payload: any) => {
    console.log("[useWaitingRoomChannel] sendBroadcast called", {
      event,
      payload,
      hasRef: !!sendBroadcastRef.current,
    });
    if (sendBroadcastRef.current) {
      sendBroadcastRef.current(event, payload);
    } else {
      console.warn("[useWaitingRoomChannel] ⚠️ sendBroadcast called but ref is null", {
        event,
        payload,
      });
    }
  };

  return {
    presentUserIds,
    presenceCount: presentUserIds.size,
    members,
    activeMembers,
    inactiveMembers,
    isLoading,
    error,
    sendBroadcast,
  };
}
