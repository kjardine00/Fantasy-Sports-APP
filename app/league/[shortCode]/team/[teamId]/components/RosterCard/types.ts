import { EnrichedPlayer, EnrichedRosterPlayer } from '@/lib/types/player_types';

export type ZoneType = 'batting' | 'pitching' | 'bench';

export type Slot = { EnrichedPlayer: EnrichedRosterPlayer | null; }

export interface ZoneLimits {
    bench: null;
    batting: number;
    pitching: number;
}

export interface PlayerPosition {
    zone: ZoneType;
    slotIndex: number;
}

export interface LineupState {
    bench: EnrichedRosterPlayer[];
    batting: Slot[];
    pitching: Slot[];
    limits: ZoneLimits;
}

export type DragId = 
  | `player-${string}` // Player being dragged
  | `slot-batting-${number}` // Batting slot
  | `slot-pitching-${number}` // Pitching slot
  | `zone-bench`; // Bench zone

export interface OverTarget {
  zone?: ZoneType;
  slotIndex?: number;
  willSwap: boolean;
}