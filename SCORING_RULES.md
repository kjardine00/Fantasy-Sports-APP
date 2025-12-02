# Fantasy Sports Scoring Rules

This document outlines the point values for each statistic that counts towards a player's fantasy points.

## Batting Stats

| Stat | Points |
|------|--------|
| RBI | 1 |
| Walks | 1 |
| Doubles | 2 |
| Singles | 1 |
| Triples | 3 |
| Homeruns | 4 |
| Hit By Pitch | 1 |
| Strikeouts | -1 |

## Pitching Stats

| Stat | Points |
|------|--------|
| Wins | 4 |
| Strikeouts | 2 |
| Batters Faced | 1/3 (0.333...) |
| Runs Allowed | -1 |


## Extra Points
Big Plays | 5 | 
Chemistry Bonus | x1.5 or x2 |

## Notes

- These scoring rules are currently defined in commented code in `app/players/components/PlayerRow.tsx`
- Negative points are deducted from a player's total
- Batters Faced awards fractional points (1/3 point per batter faced)

