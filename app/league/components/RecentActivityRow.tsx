import {
  Pencil,
  UserRoundPlus,
  UserRoundMinus,
  CalendarCheck,
  SquareCheckBig,
  ArrowRightLeft,
  Trophy,
} from "lucide-react";
import { RecentActivityType } from "@/lib/types";

export { RecentActivityType };

const TYPE_ICONS: Record<RecentActivityType, React.ComponentType<{ className?: string }>> = {
  [RecentActivityType.LeagueCreated]: Pencil,
  [RecentActivityType.MemberJoined]: UserRoundPlus,
  [RecentActivityType.MemberRemoved]: UserRoundMinus,
  [RecentActivityType.DraftScheduled]: CalendarCheck,
  [RecentActivityType.DraftCompleted]: SquareCheckBig,
  [RecentActivityType.TradeCompleted]: ArrowRightLeft,
  [RecentActivityType.WeekCompletion]: Trophy,
};

export type RecentActivityRowProps = {
  type: RecentActivityType;
  details: string;
  /** ISO date string from DB; displayed in user's local time */
  date: string;
  /** Optional; when set, appended to details in user's local time with long formatting */
  scheduled_start_iso?: string;
};

const RecentActivityRow = ({ type, details, date, scheduled_start_iso }: RecentActivityRowProps) => {
  const localDate = new Date(date).toLocaleString(undefined, {
    dateStyle: "short",
    timeStyle: "short",
  });

  const scheduledStartFormatted = scheduled_start_iso
    ? new Date(scheduled_start_iso).toLocaleString(undefined, {
        dateStyle: "long",
        timeStyle: "short",
      })
    : null;

  const displayDetails = scheduledStartFormatted
    ? details + "|" + scheduledStartFormatted + "|"
    : details;

  const detailsContent = displayDetails.includes("|")
    ? displayDetails.split("|").map((part, i) =>
        i % 2 === 1 ? <strong key={i}>{part}</strong> : part
      )
    : displayDetails;

  const Icon = TYPE_ICONS[type];

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 border-b border-base-200 last:border-b-0">
      <Icon className="size-5 shrink-0 text-base-content/70" aria-hidden />
      <span className="text-base-content/90 flex-1 min-w-0">{detailsContent}</span>
      <span className="text-base-content/60 text-sm shrink-0">{localDate}</span>
    </div>
  );
};

export default RecentActivityRow;
