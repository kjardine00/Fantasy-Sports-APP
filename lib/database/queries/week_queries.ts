import { TABLES } from "@/lib/database/tables";
import { Week } from "@/lib/types";
import { Result, success, failure } from "@/lib/types";
import { tableRows } from "@/lib/local-db/query";

export async function findWeek(): Promise<Result<Week>> {
  const weeks = [...tableRows<Week>(TABLES.WEEKS)].sort(
    (a, b) => b.week_number - a.week_number
  );
  const data = weeks[0];
  if (!data) {
    return failure("No week found");
  }
  return success(data);
}
