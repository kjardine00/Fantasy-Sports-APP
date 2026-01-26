/**
 * Calculate week number from a date
 * Weeks start Monday 00:00 UTC
 * Season: 6 weeks regular (1-6) + 1 floating week (7)
 * Season starts: February 8, 2026 (Monday 00:00 UTC)
 */

export function calculateWeekNumber(dateString: string): number | null {
  // Season starts February 8, 2026 (Monday 00:00 UTC)
  // Week 1 = Feb 8-14, Week 2 = Feb 15-21, etc.
  const SEASON_START_DATE = new Date("2026-02-08T00:00:00Z");
  
  const date = new Date(dateString);
  
  // Find the Monday of the week for the given date (UTC)
  const dayOfWeek = date.getUTCDay(); // 0 = Sunday, 1 = Monday, etc.
  const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Days to subtract to get to Monday
  const mondayOfWeek = new Date(date);
  mondayOfWeek.setUTCDate(date.getUTCDate() - daysToMonday);
  mondayOfWeek.setUTCHours(0, 0, 0, 0);
  
  // Season start is already a Monday, so use it directly
  const seasonStartMonday = new Date(SEASON_START_DATE);
  seasonStartMonday.setUTCHours(0, 0, 0, 0);
  
  // Calculate weeks difference
  // If mondayOfWeek is before seasonStartMonday, diffTime will be negative
  const diffTime = mondayOfWeek.getTime() - seasonStartMonday.getTime();
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  const diffWeeks = Math.floor(diffDays / 7);
  
  // Week number is 1-indexed: same week as season start = week 1
  // If the date is in the same week (diffDays = 0-6), diffWeeks = 0, so weekNumber = 1
  const weekNumber = diffWeeks + 1;
  
  // Week 1-6 are regular weeks, week 7 is floating week
  if (weekNumber < 1) {
    return null; // Before season start
  }
  if (weekNumber <= 6) {
    return weekNumber;
  }
  // Week 7+ all map to week 7 (floating week)
  return 7;
}
